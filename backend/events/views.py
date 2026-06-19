from django.utils import timezone
from rest_framework import viewsets, generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Count, Q

from .models import Event, Registration, UserRole
from .serializers import (
    UserSerializer, UserProfileUpdateSerializer, 
    EventSerializer, EventDetailSerializer, RegistrationSerializer
)
from .permissions import IsOrganizerOrAdmin, IsOrganizerOwnerOrAdmin, IsAdmin

User = get_user_model()

# --- Custom JWT Auth View ---
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['role'] = user.role
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'role': self.user.role,
            'bio': self.user.bio,
            'profile_picture_url': self.user.profile_picture_url
        }
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


# --- User views ---
class UserRegistrationView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = (permissions.AllowAny,)


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileUpdateSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user


# --- Event views ---
class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'location']
    ordering_fields = ['date', 'title', 'created_at']
    ordering = ['date']

    def get_serializer_class(self):
        if self.action in ['retrieve']:
            return EventDetailSerializer
        return EventSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        elif self.action in ['create']:
            return [IsOrganizerOrAdmin()]
        else: # update, partial_update, destroy
            return [IsOrganizerOwnerOrAdmin()]

    def get_queryset(self):
        queryset = Event.objects.all()
        
        # Filter by category
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category=category)
            
        # Filter by organizer (for organizers who want to view only their own events)
        organizer_id = self.request.query_params.get('organizer', None)
        if organizer_id:
            queryset = queryset.filter(organizer_id=organizer_id)

        # Filter by date ranges: 'upcoming', 'past', or all
        time_filter = self.request.query_params.get('time', None)
        today = timezone.now().date()
        if time_filter == 'upcoming':
            queryset = queryset.filter(date__gte=today, status='PUBLISHED')
        elif time_filter == 'past':
            queryset = queryset.filter(date__lt=today)
            
        # Exclude drafts for unauthenticated or Attendee users
        user = self.request.user
        if not user.is_authenticated or user.role == UserRole.ATTENDEE:
            queryset = queryset.filter(status='PUBLISHED')
        elif user.role == UserRole.ORGANIZER:
            # Organizers can see all published events, plus their own draft/cancelled events
            queryset = queryset.filter(Q(status='PUBLISHED') | Q(organizer=user))

        return queryset

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)


# --- Registration views ---
class RegistrationViewSet(viewsets.ModelViewSet):
    serializer_class = RegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == UserRole.ADMIN:
            return Registration.objects.all()
        elif user.role == UserRole.ORGANIZER:
            # Organizers see registrations for events they organize
            return Registration.objects.filter(event__organizer=user)
        else:
            # Attendees see their own registrations
            return Registration.objects.filter(attendee=user)

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


# --- Ticket verification ---
class TicketVerificationView(APIView):
    permission_classes = [IsOrganizerOrAdmin]

    def post(self, request):
        ticket_code = request.data.get('ticket_code')
        if not ticket_code:
            return Response(
                {"error": "ticket_code is required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            registration = Registration.objects.select_related('event', 'attendee').get(ticket_code=ticket_code)
        except (Registration.DoesNotExist, ValueError):
            return Response(
                {"error": "Invalid ticket code / Registration not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )

        # Access check: Must be the event organizer or an admin
        if request.user.role != UserRole.ADMIN and registration.event.organizer != request.user:
            return Response(
                {"error": "You do not have permission to verify tickets for this event"}, 
                status=status.HTTP_430_FORBIDDEN
            )

        if registration.checked_in:
            return Response({
                "status": "already_verified",
                "message": "This ticket has already been checked-in!",
                "attendee_name": registration.attendee.username,
                "event_title": registration.event.title,
                "checked_in_at": registration.checked_in_at
            }, status=status.HTTP_200_OK)

        # Perform check-in
        registration.checked_in = True
        registration.checked_in_at = timezone.now()
        registration.save()

        return Response({
            "status": "success",
            "message": f"Successfully checked-in {registration.attendee.username} for {registration.event.title}!",
            "attendee_name": registration.attendee.username,
            "event_title": registration.event.title,
            "checked_in_at": registration.checked_in_at
        }, status=status.HTTP_200_OK)


# --- Dashboard Stats views ---
class DashboardStatsView(APIView):
    permission_classes = [IsOrganizerOrAdmin]

    def get(self, request):
        user = request.user
        
        if user.role == UserRole.ADMIN:
            # Admin dashboard statistics
            total_users = User.objects.count()
            total_organizers = User.objects.filter(role=UserRole.ORGANIZER).count()
            total_attendees = User.objects.filter(role=UserRole.ATTENDEE).count()
            total_events = Event.objects.count()
            total_tickets = Registration.objects.count()
            checked_in_tickets = Registration.objects.filter(checked_in=True).count()
            
            # Events by category
            category_stats = Event.objects.values('category').annotate(count=Count('id'))
            
            return Response({
                "role": "ADMIN",
                "stats": {
                    "total_users": total_users,
                    "total_organizers": total_organizers,
                    "total_attendees": total_attendees,
                    "total_events": total_events,
                    "total_tickets": total_tickets,
                    "checked_in_tickets": checked_in_tickets,
                    "check_in_rate": (checked_in_tickets / total_tickets * 100) if total_tickets > 0 else 0
                },
                "categories": category_stats
            })
            
        elif user.role == UserRole.ORGANIZER:
            # Organizer dashboard statistics
            organized_events = Event.objects.filter(organizer=user)
            total_events = organized_events.count()
            registrations = Registration.objects.filter(event__organizer=user)
            total_tickets = registrations.count()
            checked_in_tickets = registrations.filter(checked_in=True).count()
            
            # Detailed event breakdown
            event_breakdown = organized_events.annotate(
                reg_count=Count('registrations'),
                checkin_count=Count('registrations', filter=Q(registrations__checked_in=True))
            ).values('id', 'title', 'capacity', 'reg_count', 'checkin_count', 'date', 'status')

            return Response({
                "role": "ORGANIZER",
                "stats": {
                    "total_events": total_events,
                    "total_tickets": total_tickets,
                    "checked_in_tickets": checked_in_tickets,
                    "check_in_rate": (checked_in_tickets / total_tickets * 100) if total_tickets > 0 else 0,
                    "average_registrations": (total_tickets / total_events) if total_events > 0 else 0
                },
                "events_breakdown": event_breakdown
            })
            
        return Response({"error": "Invalid Role"}, status=status.HTTP_400_BAD_REQUEST)


class AdminUserListView(generics.ListAPIView):
    """
    Admin endpoint to list and search users.
    """
    queryset = User.objects.all().order_by('username')
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]

    def get_queryset(self):
        queryset = User.objects.all().order_by('username')
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(Q(username__icontains=search) | Q(email__icontains=search))
        return queryset


class AdminUserDetailView(generics.UpdateAPIView):
    """
    Admin endpoint to update user roles.
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]

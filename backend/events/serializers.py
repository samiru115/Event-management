from django.utils import timezone
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Event, Registration, UserRole

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'role', 'bio', 'profile_picture_url')
        read_only_fields = ('id',)

    def validate_role(self, value):
        # Prevent registration as admin via public API
        if value == UserRole.ADMIN:
            raise serializers.ValidationError("Cannot register as an Administrator. Please register as Organizer or Attendee.")
        return value

    def create(self, validated_data):
        # Handle password hashing
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

class UserProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'bio', 'profile_picture_url', 'role')
        read_only_fields = ('id', 'username', 'role')  # Keep username and role immutable for safety on profile page

class EventSerializer(serializers.ModelSerializer):
    organizer_name = serializers.CharField(source='organizer.username', read_only=True)
    registered_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Event
        fields = (
            'id', 'title', 'description', 'date', 'time', 'location', 
            'capacity', 'registered_count', 'banner_url', 'organizer', 
            'organizer_name', 'category', 'status', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'organizer', 'registered_count', 'created_at', 'updated_at')

    def validate_date(self, value):
        if value < timezone.now().date():
            raise serializers.ValidationError("The event date must be in the future.")
        return value

    def validate_capacity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Capacity must be greater than zero.")
        return value

class EventDetailSerializer(EventSerializer):
    # Serializer for detailed view, which can expose organizer details more fully
    organizer = UserSerializer(read_only=True)

class RegistrationSerializer(serializers.ModelSerializer):
    attendee_name = serializers.CharField(source='attendee.username', read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    event_date = serializers.DateField(source='event.date', read_only=True)
    event_time = serializers.TimeField(source='event.time', read_only=True)
    event_location = serializers.CharField(source='event.location', read_only=True)
    event_banner = serializers.URLField(source='event.banner_url', read_only=True)

    class Meta:
        model = Registration
        fields = (
            'id', 'event', 'event_title', 'event_date', 'event_time', 'event_location', 'event_banner',
            'attendee', 'attendee_name', 'registered_at', 'ticket_code', 
            'checked_in', 'checked_in_at'
        )
        read_only_fields = (
            'id', 'attendee', 'registered_at', 'ticket_code', 
            'checked_in', 'checked_in_at'
        )

    def validate(self, data):
        event = data.get('event')
        request = self.context.get('request')
        user = request.user

        # 1. Check if user is already registered
        if Registration.objects.filter(event=event, attendee=user).exists():
            raise serializers.ValidationError("You are already registered for this event.")

        # 2. Check capacity
        if event.capacity > 0 and event.registered_count >= event.capacity:
            raise serializers.ValidationError("This event has reached its maximum capacity.")

        # 3. Check status
        if event.status != 'PUBLISHED':
            raise serializers.ValidationError("You can only register for published events.")

        return data

    def create(self, validated_data):
        validated_data['attendee'] = self.context['request'].user
        return super().create(validated_data)

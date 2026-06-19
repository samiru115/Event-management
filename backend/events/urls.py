from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView,
    UserRegistrationView,
    UserProfileView,
    EventViewSet,
    RegistrationViewSet,
    TicketVerificationView,
    DashboardStatsView,
    AdminUserListView,
    AdminUserDetailView
)

router = DefaultRouter()
router.register(r'events', EventViewSet, basename='event')
router.register(r'registrations', RegistrationViewSet, basename='registration')

urlpatterns = [
    # Auth Endpoints
    path('auth/register/', UserRegistrationView.as_view(), name='register'),
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/profile/', UserProfileView.as_view(), name='profile'),
    
    # Ticket Validation
    path('tickets/verify/', TicketVerificationView.as_view(), name='ticket_verify'),
    
    # Dashboard stats
    path('dashboards/stats/', DashboardStatsView.as_view(), name='dashboard_stats'),
    
    # Admin User management
    path('admin/users/', AdminUserListView.as_view(), name='admin_users'),
    path('admin/users/<int:pk>/', AdminUserDetailView.as_view(), name='admin_user_detail'),
    
    # Router endpoints (events, registrations)
    path('', include(router.urls)),
]

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Event, Registration

class CustomUserAdmin(UserAdmin):
    model = User
    list_display = ('username', 'email', 'role', 'is_staff', 'is_active')
    list_filter = ('role', 'is_staff', 'is_active')
    fieldsets = UserAdmin.fieldsets + (
        (None, {'fields': ('role', 'bio', 'profile_picture_url')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {'fields': ('role', 'bio', 'profile_picture_url')}),
    )

class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'organizer', 'date', 'time', 'location', 'capacity', 'status')
    list_filter = ('status', 'category', 'date')
    search_fields = ('title', 'description', 'location', 'organizer__username')
    raw_id_fields = ('organizer',)

class RegistrationAdmin(admin.ModelAdmin):
    list_display = ('attendee', 'event', 'ticket_code', 'checked_in', 'checked_in_at', 'registered_at')
    list_filter = ('checked_in', 'registered_at')
    search_fields = ('attendee__username', 'event__title', 'ticket_code')
    raw_id_fields = ('attendee', 'event')

admin.site.register(User, CustomUserAdmin)
admin.site.register(Event, EventAdmin)
admin.site.register(Registration, RegistrationAdmin)

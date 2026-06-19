from rest_framework import permissions

class IsAdmin(permissions.BasePermission):
    """
    Allows access only to users with the ADMIN role.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'ADMIN'

class IsOrganizer(permissions.BasePermission):
    """
    Allows access only to users with the ORGANIZER role.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'ORGANIZER'

class IsAttendee(permissions.BasePermission):
    """
    Allows access only to users with the ATTENDEE role.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'ATTENDEE'

class IsOrganizerOrAdmin(permissions.BasePermission):
    """
    Allows access to both ORGANIZER and ADMIN users.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role in ['ORGANIZER', 'ADMIN']

class IsOrganizerOwnerOrAdmin(permissions.BasePermission):
    """
    Object-level permission to only allow organizers who own the event or admins to edit/delete it.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        # Admins have full access
        if request.user.role == 'ADMIN':
            return True
        # Organizers can only modify their own events
        if request.user.role == 'ORGANIZER':
            # Check if object is event itself, or registration related to their event
            if hasattr(obj, 'organizer'):
                return obj.organizer == request.user
            if hasattr(obj, 'event'):
                return obj.event.organizer == request.user
        return False

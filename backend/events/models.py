import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser

class UserRole(models.TextChoices):
    ADMIN = 'ADMIN', 'Admin'
    ORGANIZER = 'ORGANIZER', 'Organizer'
    ATTENDEE = 'ATTENDEE', 'Attendee'

class User(AbstractUser):
    role = models.CharField(
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.ATTENDEE
    )
    bio = models.TextField(blank=True, max_length=500)
    profile_picture_url = models.URLField(blank=True, max_length=500)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

class EventStatus(models.TextChoices):
    DRAFT = 'DRAFT', 'Draft'
    PUBLISHED = 'PUBLISHED', 'Published'
    CANCELLED = 'CANCELLED', 'Cancelled'

class EventCategory(models.TextChoices):
    CONFERENCE = 'CONFERENCE', 'Conference'
    WORKSHOP = 'WORKSHOP', 'Workshop'
    CONCERT = 'CONCERT', 'Concert'
    MEETUP = 'MEETUP', 'Meetup'
    SPORTS = 'SPORTS', 'Sports'
    OTHER = 'OTHER', 'Other'

class Event(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    date = models.DateField()
    time = models.TimeField()
    location = models.CharField(max_length=255)  # Can be a physical address or "Online"
    capacity = models.PositiveIntegerField()
    banner_url = models.URLField(max_length=500, blank=True)
    organizer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='organized_events'
    )
    category = models.CharField(
        max_length=50,
        choices=EventCategory.choices,
        default=EventCategory.OTHER
    )
    status = models.CharField(
        max_length=20,
        choices=EventStatus.choices,
        default=EventStatus.PUBLISHED
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def registered_count(self):
        return self.registrations.count()

    def __str__(self):
        return self.title

class Registration(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    attendee = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    registered_at = models.DateTimeField(auto_now_add=True)
    ticket_code = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False
    )
    checked_in = models.BooleanField(default=False)
    checked_in_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('event', 'attendee')
        ordering = ['-registered_at']

    def __str__(self):
        return f"{self.attendee.username} -> {self.event.title} ({self.ticket_code})"

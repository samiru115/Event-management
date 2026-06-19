import os
import sys
import django
from datetime import date, time, timedelta

# Set up Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'event_platform.settings')
django.setup()

from django.contrib.auth import get_user_model
from events.models import Event, Registration, EventCategory, EventStatus, UserRole

User = get_user_model()

def seed():
    print("Starting database seeding...")
    
    # 1. Clear existing data
    Registration.objects.all().delete()
    Event.objects.all().delete()
    # Delete non-superusers/default users
    User.objects.filter(is_superuser=False).delete()
    User.objects.filter(username='admin').delete()
    
    # 2. Create Users
    print("Creating demo users...")
    admin = User.objects.create_superuser(
        username='admin',
        email='admin@eventmanage.com',
        password='adminpassword123',
        role=UserRole.ADMIN,
        bio='Platform Administrator'
    )
    
    org1 = User.objects.create_user(
        username='organizer1',
        email='organizer1@events.com',
        password='organizerpassword123',
        role=UserRole.ORGANIZER,
        bio='Tech Event Specialist and Conference Host.',
        profile_picture_url='https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
    )
    
    org2 = User.objects.create_user(
        username='organizer2',
        email='organizer2@events.com',
        password='organizerpassword123',
        role=UserRole.ORGANIZER,
        bio='Creative arts organizer and community manager.',
        profile_picture_url='https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
    )
    
    att1 = User.objects.create_user(
        username='attendee1',
        email='attendee1@gmail.com',
        password='attendeepassword123',
        role=UserRole.ATTENDEE,
        bio='Tech enthusiast interested in Web3 and AI.',
        profile_picture_url='https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80'
    )
    
    att2 = User.objects.create_user(
        username='attendee2',
        email='attendee2@gmail.com',
        password='attendeepassword123',
        role=UserRole.ATTENDEE,
        bio='Designer and music lover.',
        profile_picture_url='https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80'
    )
    
    print("Users created:")
    print(" - Admin: admin / adminpassword123")
    print(" - Organizer 1: organizer1 / organizerpassword123")
    print(" - Organizer 2: organizer2 / organizerpassword123")
    print(" - Attendee 1: attendee1 / attendeepassword123")
    print(" - Attendee 2: attendee2 / attendeepassword123")
    
    # 3. Create Events
    print("Creating demo events...")
    today = date.today()
    
    e1 = Event.objects.create(
        title='Global Tech Conference 2026',
        description='Join global leaders in technology, AI, and cloud development to discuss the future of computing. Features keynote talks, live panels, and networking sessions.',
        date=today + timedelta(days=30),
        time=time(9, 0),
        location='San Francisco Convention Center',
        capacity=150,
        banner_url='https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
        organizer=org1,
        category=EventCategory.CONFERENCE,
        status=EventStatus.PUBLISHED
    )
    
    e2 = Event.objects.create(
        title='UI/UX Design for AI Startups',
        description='An interactive hands-on workshop guiding designers and developers on crafting human-centric interfaces for generative AI products.',
        date=today + timedelta(days=15),
        time=time(14, 0),
        location='Silicon Hub Coworking Space & Online',
        capacity=45,
        banner_url='https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
        organizer=org2,
        category=EventCategory.WORKSHOP,
        status=EventStatus.PUBLISHED
    )
    
    e3 = Event.objects.create(
        title='Summer Indie Music Festival',
        description='Enjoy a night of live performances by local indie artists and acoustic bands. Open bar and food truck spaces available.',
        date=today + timedelta(days=45),
        time=time(18, 30),
        location='Centennial Outdoor Park, Stage A',
        capacity=500,
        banner_url='https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=800&q=80',
        organizer=org1,
        category=EventCategory.CONCERT,
        status=EventStatus.PUBLISHED
    )
    
    e4 = Event.objects.create(
        title='[Draft] Local Developer Meetup',
        description='This is a draft event for planning local networking. Not visible to attendees yet.',
        date=today + timedelta(days=60),
        time=time(19, 0),
        location='Dev Brew Cafe',
        capacity=20,
        banner_url='https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
        organizer=org2,
        category=EventCategory.MEETUP,
        status=EventStatus.DRAFT
    )
    
    print("Events created.")
    
    # 4. Create Registrations
    print("Creating demo registrations...")
    # Attendee 1 and 2 register for Tech Conference
    Registration.objects.create(
        event=e1,
        attendee=att1
    )
    Registration.objects.create(
        event=e1,
        attendee=att2
    )
    # Attendee 1 registers for Workshop
    Registration.objects.create(
        event=e2,
        attendee=att1
    )
    
    print("Registrations created.")
    print("Database seeding completed successfully!")

if __name__ == '__main__':
    seed()

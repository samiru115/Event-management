# Eventify - Modern Full-Stack Event Management Platform

Eventify is a production-ready, feature-rich Event Management Platform designed to facilitate seamless event discovery, role-based scheduling, registrations, and ticket checking. Built with **Django REST Framework** (Backend) and **React + Vite** (Frontend), this platform serves as an excellent showcase for full-stack engineering skills.

---

## 🚀 Key Features

* **Role-Based Authentication & Access Control:** Three discrete roles (**Admin**, **Organizer**, **Attendee**) with route guards on the frontend and custom permission classes on the backend.
* **Event Discovery & Filters:** Real-time search, category filters (Conferences, Workshops, Concerts, etc.), and status sorting (Upcoming vs Past) on the landing page.
* **Ticket Registration System:** Capacity checks, double-booking prevention, and automated ticket generation.
* **QR Ticket Checking & Verification:** Client-side rendering of ticket QR codes and a gate check-in panel for organizers to scan/verify ticket UUIDs in real-time.
* **Dashboard Analytics:** Visual statistics showing attendance turnouts, total sales velocity, and category charts for organizers and admins.
* **Responsive SaaS Design:** Premium glassmorphism layout, Outfit typography, smooth micro-interactions, and mobile responsiveness.

---

## 🛠️ Tech Stack

* **Backend:** Python 3, Django, Django REST Framework, SimpleJWT (JSON Web Tokens), CORS Headers, WhiteNoise (static assets), SQLite (Local) / PostgreSQL (Production).
* **Frontend:** React, Vite, React Router, Axios, Lucide Icons, Client-side QR SVG Renderer, Canvas-Confetti.
* **Deployment:** Pre-configured for Render (using blueprints) and PostgreSQL.

---

## 📂 Project Structure

```
eventmanage/
├── backend/                  # Django project root
│   ├── event_platform/       # Project configurations (settings, urls)
│   ├── events/               # App directory (models, views, serializers)
│   ├── requirements.txt      # Python dependencies
│   ├── seed_data.py          # Database seeding script
│   └── build.sh              # Render build script
├── frontend/                 # React frontend root
│   ├── src/
│   │   ├── components/       # Reusable components (Navbar, EventCard, etc.)
│   │   ├── context/          # AuthContext management
│   │   ├── pages/            # View pages (Landing, Dashboards, Details)
│   │   └── utils/            # Axios API config with interceptors
│   ├── index.html
│   └── package.json
├── render.yaml               # Render Blueprint deployment configuration
└── README.md                 # Project documentation
```

---

## ⚙️ Local Development Setup

### 1. Prerequisite Checks
Make sure you have **Python 3** and **Node.js** installed on your system.

### 2. Backend Configuration
1. Open a terminal and navigate to the project directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # Windows
   python -m venv venv
   .\venv\Scripts\activate
   
   # Linux/macOS
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Perform database migrations:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```
5. **Seed the database** with initial demo accounts and events:
   ```bash
   python seed_data.py
   ```
6. Start the backend development server:
   ```bash
   python manage.py runserver
   ```
   The API will be available at `http://127.0.0.1:8000/api/`.

### 3. Frontend Configuration
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node.js packages:
   ```bash
   npm install
   ```
3. Copy environment variables (adjust if your backend is running on a different port):
   ```bash
   cp .env.example .env
   ```
4. Start the frontend Vite dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

---

## 🔑 Seeding Demo Credentials

The database seeder generates the following accounts for immediate testing:

| Username | Password | Role | Bio/Description |
| :--- | :--- | :--- | :--- |
| **`admin`** | `adminpassword123` | **Admin** | Full platform management & metrics |
| **`organizer1`** | `organizerpassword123` | **Organizer** | Host tech conferences, check stats, verify ticket entries |
| **`organizer2`** | `organizerpassword123` | **Organizer** | Manage workshops & check-in gates |
| **`attendee1`** | `attendeepassword123` | **Attendee** | Discover events, register, display ticket QR codes |
| **`attendee2`** | `attendeepassword123` | **Attendee** | Browse events, download entry tickets |

---

## 📡 API Endpoints Documentation

All routes are prefixed with `/api/`.

### Authentication
* `POST /auth/register/` - Create a new Attendee or Organizer profile.
* `POST /auth/login/` - Login and receive JWT access/refresh tokens.
* `POST /auth/refresh/` - Refresh expired JWT access tokens.
* `GET/PUT /auth/profile/` - Retrieve or update the logged-in user profile details (bio, profile picture).

### Events
* `GET /events/` - List published events (supports pagination, search queries `?search=`, category filters `?category=`, and date filters `?time=upcoming` or `?time=past`).
* `POST /events/` - Create a new event (Organizers/Admins only).
* `GET /events/<id>/` - Retrieve details of a specific event (loads organizer bios).
* `PUT/PATCH /events/<id>/` - Edit event parameters (Only creator or admin).
* `DELETE /events/<id>/` - Cancel/Delete event (Only creator or admin).

### Registrations & Tickets
* `GET /registrations/` - Lists registrations (Attendees see only their tickets; Organizers see registrations for their events; Admins see all).
* `POST /registrations/` - Register for a published event (validates event date and capacity).
* `POST /tickets/verify/` - Verify a ticket via its UUID. Checks-in attendee and logs verification timestamp (Organizers/Admins only).

### Analytics & Dashboards
* `GET /dashboards/stats/` - Returns statistics based on role (Admin receives platform-wide metrics; Organizer receives organized event check-in ratios and event breakdowns).

---

## ☁️ Deployment Instructions (Render)

This project contains a `render.yaml` configuration that automatically connects all three services on Render.

1. Create a new repository on GitHub and push the codebase.
2. Log in to your [Render Dashboard](https://dashboard.render.com).
3. Click **New** -> **Blueprint**.
4. Connect your GitHub repository.
5. Render will automatically parse `render.yaml` and provision:
   * **PostgreSQL Database** (`eventmanage-db`)
   * **Django API Web Service** (`eventmanage-api`)
   * **Static Site Frontend** (`eventmanage-web`)
6. Once the API builds, copy its live URL and edit the `VITE_API_URL` environment variable inside your frontend static service configuration on Render to link the frontend to the live production server.

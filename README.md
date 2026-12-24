<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg?v=2">
    <img alt="TravelWorld: Traveling opens the door to creating memories." src="docs/brand/banner-light.svg?v=2" width="100%">
  </picture>
</p>

<h1 align="center">TravelWorld</h1>

<p align="center">Traveling opens the door to creating memories: a travel planning and booking website for tour operators and travellers</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-TypeScript-20232A?logo=react&logoColor=61DAFB" alt="React and TypeScript">
  <img src="https://img.shields.io/badge/Vite-build-646CFF?logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Laravel-PHP%208.4-FF2D20?logo=laravel&logoColor=white" alt="Laravel on PHP 8.4">
  <img src="https://img.shields.io/badge/JWT-auth-000000?logo=jsonwebtokens&logoColor=white" alt="JWT auth">
  <img src="https://img.shields.io/badge/MySQL%20%2F%20PostgreSQL-database-4479A1?logo=mysql&logoColor=white" alt="MySQL or PostgreSQL">
  <img src="https://img.shields.io/badge/Docker-one%20image-2496ED?logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/app-live%20on%20Render-46E3B7?logo=render&logoColor=black" alt="Live on Render">
</p>

<p align="center">Destinations, tour guides and bookings for travellers; packages, customers and payments for operators.</p>

| | |
|---|---|
| **Live app** | <https://travelworld-t1e2.onrender.com> (free hosting: the first visit can take a minute) |
| **Design** | [Figma mock-up](https://www.figma.com/design/xkR6GmohzjaGd7t03VspWV/TravelWorld---Travel-Planning---Booking-Website--Community-?node-id=0-1&p=f&t=pFyUrGXS6u0PdFlR-0) |
| **Repository** | <https://github.com/Turjo101365/Travel-World> |

<p align="center">
  <img src="docs/screens/overview.webp?v=2" width="1200" alt="TravelWorld home page: &quot;Travel deeper with people who call it home&quot;">
</p>

## Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Request lifecycle](#request-lifecycle)
- [Roles](#roles)
- [Quick start](#quick-start)
- [Deploy](#deploy)
- [Configuration](#configuration)
- [Limitations](#limitations)
- [Security and privacy](#security-and-privacy)
- [Credits](#credits)
- [Team](#team)

## Overview

Small travel agencies run packages, guides and bookings across chats and spreadsheets. TravelWorld gives travellers one place to discover destinations, read about tour guides and book trips, and gives operators an admin panel for customers, bookings and payments.

Two rules hold everywhere: **every private route needs a JWT** (and admin routes an admin or super-admin role), and **the React site and the Laravel API ship as one image**, so the site calls the API on the same domain.

### Key features

- **Destinations:** listings and detail pages by slug.
- **Tour guides:** guide list and profiles.
- **Accounts:** register, log in, profile with photo, change password, password reset by email code.
- **Payments:** a payment page and payment history for signed-in users.
- **Admin dashboard:** users, bookings and payments for the super admin; tour sessions and attendance for staff.
- **Contact:** a contact form saved through the API.

### Endpoints

All routes are under `/api`.

| Method and path | Purpose |
|---|---|
| `POST /register`, `/login`, `/forgot-password`, `/reset-password` | Accounts and password reset |
| `GET /destinations`, `/destinations/{slug}` | Destinations |
| `GET /tour-guides`, `/tour-guides/{id}` | Tour guides |
| `POST /contact-messages` | Contact form |
| `GET /me`, `PUT /profile`, `POST /profile/photo`, `/logout`, `/refresh`, `/change-password` | Signed-in profile and session (JWT) |
| `GET/POST /payments` | Payments (JWT) |
| `GET /session`, `POST /attendance`; `POST/PUT /session`, `POST /sessions` | Tour sessions and attendance (JWT; create / update need admin) |
| `GET /admin/users`, `/admin/bookings`, `/admin/payments` | Super-admin dashboard |

## Screenshots

Every page, one picture each, captured on 13 December 2026. Public pages come from the live site; the signed-in pages (account, checkout, admin) come from a local run of the same deployed code with a demo account and a test-card payment, so no real person or payment is shown.

<table>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/home.webp?v=2" alt="Home"><br><sub><b>Home</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/tour-guides.webp?v=2" alt="Destinations"><br><sub><b>Destinations</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/tour-guides-list.webp?v=2" alt="Tours and tour guides"><br><sub><b>Tour places and guides</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/destination.webp?v=2" alt="Destination page"><br><sub><b>Destination page</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/guide.webp?v=2" alt="Tour guide profile"><br><sub><b>Tour guide profile</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/about.webp?v=2" alt="Our story"><br><sub><b>Our story</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/contact.webp?v=2" alt="Contact"><br><sub><b>Contact</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/login.webp?v=2" alt="Log in"><br><sub><b>Log in</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/signup.webp?v=2" alt="Create account"><br><sub><b>Create account</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/forgot-password.webp?v=2" alt="Forgot password"><br><sub><b>Forgot password</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/profile.webp?v=2" alt="My account"><br><sub><b>My account</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/payment.webp?v=2" alt="Secure checkout"><br><sub><b>Secure checkout</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/admin.webp?v=2" alt="Super-admin dashboard"><br><sub><b>Super-admin dashboard</b></sub></td><td></td></tr>
</table>

## Architecture

```mermaid
flowchart LR
    T["Traveller"] --> C["React + TypeScript client"]
    O["Operator / admin"] --> C
    C -- "same-domain /api, JWT" --> L["Laravel API<br/>auth:api · check.admin · super.admin"]
    L --> DB[("MySQL locally<br/>PostgreSQL on Render")]
    L --> M["SMTP<br/>reset codes"]
```

| File | Responsibility |
|---|---|
| `server/routes/api.php` | Public, signed-in, admin and super-admin route groups |
| `server/app/Http/Controllers/` | Auth, password reset, destinations, tour guides, payments, sessions, contact, admin dashboard |
| `server/app/Models/` | User, TourDestination, TourGuide, Payment, Session, Attendance, ContactMessage |
| `server/database/`, `database/migrations/` | Migrations and seeders |
| `client/src/views/` | Home, destination and guide details, tour guides, about, contact, auth pages, profile, payments, admin dashboard |
| `client/src/ProtectedRoute.tsx`, `AdminRoute.tsx` | Route guards |
| `client/src/api.ts` | API client |
| `Dockerfile`, `docker/start.sh` | Builds the client, then serves it with the Laravel API on Apache |

## Request lifecycle

A traveller signing in and opening the admin-protected dashboard:

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant A as Laravel API
    participant D as Database
    U->>C: email and password
    C->>A: POST /api/login
    A->>D: check the user
    A-->>C: JWT
    C->>A: GET /api/me (Bearer JWT)
    A-->>C: profile and role
    C->>A: GET /api/admin/bookings
    A->>A: auth:api, then super.admin
    A-->>C: bookings (or 403 for other roles)
```

## Roles

| Capability | Visitor | Signed-in user | Admin | Super admin |
|---|---|---|---|---|
| Destinations, guides, contact | ✓ | ✓ | ✓ | ✓ |
| Profile, payments, sessions | — | ✓ | ✓ | ✓ |
| Create / update sessions | — | — | ✓ | ✓ |
| Users, bookings, payments dashboard | — | — | — | ✓ |

## Quick start

```bash
# backend (PHP 8.4, Composer, MySQL)
cd server && composer install && cp .env.example .env && php artisan key:generate
php artisan migrate --seed && php artisan serve --port=8080

# frontend
cd client && npm install && npm run dev       # http://localhost:5173, API at VITE_BACKEND_ENDPOINT
```

## Deploy

| Part | Service | Notes |
|---|---|---|
| App | Render web service `travelworld` (Docker, Singapore, free) | One image: Node 20 builds the client, PHP 8.4 + Apache serves it with the API; health check `/api/destinations` |
| Database | PostgreSQL (`DATABASE_URL`) | `DB_SCHEMA=travelworld` keeps the tables in their own schema |
| Client only (optional) | Vercel | `client/vercel.json` |

Render generates `JWT_SECRET` and the super-admin password; set `APP_KEY` and `DATABASE_URL` in the dashboard.

## Docker Hub

GitHub Actions (`.github/workflows/docker-publish.yml`) builds the same `Dockerfile` that Render uses on every push and pushes `<dockerhub-user>/travel-world` to Docker Hub from `main` and from `v*` tags.

```bash
docker run -p 10000:10000 -e APP_KEY=base64:... -e JWT_SECRET=... -e DB_CONNECTION=pgsql -e DATABASE_URL=postgres://... <dockerhub-user>/travel-world
```

Settings are passed at run time; `.env` files are kept out of the image.

## Configuration

Settings come from `server/.env` and `client/.env`; see the `.env.example` files.

| Var | Default | Meaning |
|---|---|---|
| `APP_URL`, `FRONTEND_URL` | `http://127.0.0.1:8080`, `http://localhost:5173` | API and site URLs |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | MySQL on 3307, `TravelDb` | Database (PostgreSQL on Render) |
| `JWT_SECRET` | — | Signs tokens (`tymon/jwt-auth`) |
| `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`, `SUPER_ADMIN_NAME` | `admin@travelworld.com`, no password | Super admin account; nobody can sign in to it until a password is set |
| `MAIL_*` | Gmail SMTP | Password-reset codes |
| `VITE_BACKEND_ENDPOINT` (client) | `http://127.0.0.1:8080` | API URL; empty in the Docker image (same domain) |

## Limitations

- Payments are recorded through the API; no real payment gateway is connected.
- The test suite only has Laravel's example tests.

## Security and privacy

- JWT on every private route; admin and super-admin middleware on management routes.
- Password reset uses emailed codes; passwords are hashed by Laravel.
- Keep `APP_KEY`, `JWT_SECRET`, database and mail credentials in environment variables.

## Credits

- Design: the team's Figma mock-up (linked above).
- Open-source packages: React, Vite, TypeScript, framer-motion; Laravel, tymon/jwt-auth.
- License: none yet; all rights reserved by the authors until one is added.

## Team

| Name | Role | GitHub |
|---|---|---|
| Tanmoy Chowdhury Turjo | Team lead | [@Turjo101365](https://github.com/Turjo101365) |
| Feroz Alam | Front-end developer | [@feroz49](https://github.com/feroz49) |
| Nazmus Jahan Roxy | Back-end developer | — |

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>

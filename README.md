<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg">
  <img alt="TravelWorld: Traveling opens the door to creating memories." src="docs/brand/banner-light.svg" width="100%">
</picture>

**A travel planning and booking website for tour operators and travellers.** Visitors discover destinations and tour packages, hire tour guides and book trips; operators manage packages, customers, bookings and payments from an admin panel.

![React: Vite](https://img.shields.io/badge/React-Vite-1F1214?logo=react) ![Laravel: PHP](https://img.shields.io/badge/Laravel-PHP-1F1214?logo=laravel) ![MySQL: database](https://img.shields.io/badge/MySQL-database-1F1214?logo=mysql) ![Docker: Render](https://img.shields.io/badge/Docker-Render-1F1214?logo=docker)

|  |  |
| --- | --- |
| **Live app** | <https://travel-world-6tqm.onrender.com> (free hosting: the first visit can take a minute) |
| **Design** | [Figma mock-up](https://www.figma.com/design/xkR6GmohzjaGd7t03VspWV/TravelWorld---Travel-Planning---Booking-Website--Community-?node-id=0-1&p=f&t=pFyUrGXS6u0PdFlR-0) |
| **Repository** | https://github.com/Turjo101365/travel-world |

<p align="center">
  <img src="docs/screens/overview.webp" width="1200" alt="TravelWorld home page: &quot;Traveling opens the door to creating memories&quot;">
</p>

**Contents:** [In 30 seconds](#in-30-seconds) · [How it works](#how-it-works) · [What's inside](#whats-inside) · [Tech stack](#tech-stack) · [Quick start](#quick-start) · [Limitations](#limitations) · [Team](#team)

## In 30 seconds

- **The problem.** Small travel agencies run packages, guides and bookings across chats and spreadsheets.
- **What we built.** A React front end and a Laravel back end with tour packages, guides, bookings, reviews and an admin panel.
- **How it is built.** Laravel REST API on MySQL; the React client is built and served together with it in one Docker image on Render.
- **Where it stands.** Live. Phase 1 (tours, booking, authentication) is done; password reset, guide hiring and payments are on the roadmap.

## How it works

```mermaid
flowchart LR
  U["Traveller<br/>browse · book · review"] --> C["React client<br/>(Vite)"]
  A["Operator<br/>admin panel"] --> C
  C --> S["Laravel API<br/>auth · tours · bookings"]
  S --> DB[("MySQL")]
```

## What's inside

| For | What they get |
| --- | --- |
| Travellers | Tour package listings with search and filters, booking, registration and login, reviews and ratings, wishlist, booking history |
| Operators | Tour package CRUD, customer and booking management, booking approval, payment tracking and reports |
| Everyone | Responsive design, tour-guide pages, about and contact pages |

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, TypeScript, framer-motion |
| Backend | Laravel (PHP 8.4) |
| Database | MySQL |
| Hosting | Docker image on Render (`render.yaml`) |

## Quick start

```bash
# backend
cd server && composer install && cp .env.example .env && php artisan key:generate
php artisan migrate --seed && php artisan serve --port=8080
# frontend
cd client && npm install && npm run dev
```

## Limitations

- Online payment, password reset and guide hiring are planned, not finished.

## Team

| Name | Role | GitHub |
| --- | --- | --- |
| Tanmoy Chowdhury Turjo | Team lead | [@Turjo101365](https://github.com/Turjo101365) |
| Feroz Alam | Front-end developer | [@feroz49](https://github.com/feroz49) |
| Nazmus Jahan Roxy | Back-end developer | — |

## Licence

No licence file has been added yet; all rights reserved by the authors until one is.

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>

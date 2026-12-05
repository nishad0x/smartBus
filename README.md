<div align="center">

<img src="frontend/src/assets/smartbus-logo.png" alt="smartBus Logo" width="88" />

# smartBus `@HimachalPradesh`

**Real-Time Public Transport Tracking & Transit Intelligence Platform**  
*A Government of Himachal Pradesh Initiative — Built for Tier-2 Cities & Small-Town Corridors*

[![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline_First-0B1F4D?style=flat-square)](https://vite-plugin-pwa.netlify.app/)

</div>

---

## Overview

**smartBus** is a lightweight, mobile-first public transit tracking platform engineered for small cities, district headquarters, and intercity corridors. Unlike heavy metropolitan transit apps, smartBus runs smoothly on entry-level smartphones, tolerates 2G/3G or intermittent connectivity through offline-first PWA caching, and lets commuters check live buses and bus-stand departures with zero login friction.

---

## Core Capabilities

### Commuter Experience (Public — No Sign-In Required)
- **Live Route & Bus Tracking (`/track`)**: Real-time vertical transit timeline with deterministic stop-by-stop ETAs, live vehicle speed, GPS freshness indicator, and an optional lazy-loaded Leaflet map (`RouteMapView`).
- **Bus Stand Departure Board**: Select any bus stand—or tap **Nearby Stop** via GPS—to view all upcoming buses approaching that stop with ETAs, fares, and crowd levels.
- **Multi-Bus & Return-Trip Switching**: Switch between active buses on the same corridor and toggle **Outbound / Return** trip directions.
- **Seat Availability & Fares**: Live crowd badges (`Seats Available`, `Filling Fast`, `Crowded`) and route fare ranges (`₹10 – ₹130`).
- **Pinned Favorites & Stop Alerts**: Star (`★`) daily routes or stops for 1-tap home-screen access and set browser/PWA arrival alerts before your stop.
- **Timetables & WhatsApp Sharing (`/timetable`)**: Filterable daily departure schedules linked directly to live tracking, plus 1-tap trip sharing via WhatsApp or the Web Share API.
- **Multilingual & Low-Data Ready**: Instant switching between **English**, **हिन्दी (Hindi)**, and **ਪੰਜਾਬੀ (Punjabi)**, paired with automatic/manual **Data Saver** mode and `localStorage` route caching.

### Driver & Operations Console
- **Driver Console (`/operator`)**: Mobile-friendly live GPS broadcasting (`navigator.geolocation.watchPosition`), route and direction selection, live crowd/occupancy updates, stop announcements, and delay reporting.
- **Admin Control Panel (`/admin`)**: Full CRUD management for transit routes, geo-coordinated stops, and role-based user/operator accounts (`commuter`, `operator`, `admin`).

---

## Architecture & Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 7, React Router 7, Tailwind CSS 4, Lucide Icons, i18next (`en`, `hi`, `pa`), Leaflet / React-Leaflet (code-split), `vite-plugin-pwa` |
| **Backend** | Node.js, Express 5, Socket.IO 4, Mongoose 9 (MongoDB), Zod, `bcrypt`, `jsonwebtoken` (`httpOnly` cookies) |
| **Offline & Resilience** | Workbox service worker precaching, `localStorage` route/stop cache, `navigator.connection` network detection, fallback mock data layer |

---

## Project Structure

```text
smartBus/
├── backend/
│   ├── src/
│   │   ├── controllers/        # GPS ingestion & ETA calculation
│   │   ├── middleware/         # JWT cookie auth & role guards
│   │   ├── models/             # User, Route, Stop, BusLatest, BusLog
│   │   ├── routes/             # auth, bus, gps, routes, admin endpoints
│   │   ├── scripts/            # DB seed & maintenance utilities
│   │   ├── utils/              # Haversine math & mock socket stream
│   │   ├── db.js               # MongoDB connection setup
│   │   └── index.js            # Express + Socket.IO entrypoint
│   ├── seed.js                 # Base seed script
│   ├── seedRoutes.js           # Routes, stops, and live fleet seed
│   └── package.json
├── frontend/
│   ├── public/                 # Favicon & PWA icons (192x192, 512x512)
│   ├── src/
│   │   ├── assets/             # Brand logo assets
│   │   ├── components/         # GovHeader, MobileBottomNav, SidebarNavigation, RouteMapView, SmartBusLogo
│   │   ├── contexts/           # AuthContext (session + role state)
│   │   ├── hooks/              # useTheme, useNetworkStatus, useDebounce
│   │   ├── locales/            # en.json, hi.json, pa.json
│   │   ├── pages/              # CommuterSearch, LocationTable, Timetable, Welcome, Login, Register, OperatorDemo, AdminDashboard
│   │   ├── styles/             # gov.css design tokens
│   │   ├── utils/              # Offline/demo fallback routes & stops
│   │   ├── api.js              # API client
│   │   └── App.jsx             # Router & role-guarded layout
│   ├── vite.config.js
│   └── package.json
├── screenshots/                # UI & database reference captures
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ LTS recommended) and **npm**
- **MongoDB** connection URI (for full backend persistence; frontend also runs standalone with offline fallback data)

### 1. Clone the Repository

```bash
git clone https://github.com/NishadSharma/smartBus.git
cd smartBus
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with the required configuration:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/smartbus
JWT_SECRET=your_secure_jwt_secret
CLIENT_ORIGIN=http://localhost:5173
```

*(Optional)* Seed sample routes, stops, and fleet records:

```bash
node seedRoutes.js
```

Start the backend server:

```bash
npm run dev
```

The API and Socket.IO server will start on `http://localhost:3000`.

### 3. Frontend Setup

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

> **Production Build**: Run `npm run build` inside `frontend/` to generate the optimized bundle and PWA service worker in `frontend/dist/`.

---

## API Overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Backend health check |
| `POST` | `/api/auth/send-otp` | Public | Request mobile OTP (demo OTP: `123456`) |
| `POST` | `/api/auth/verify-otp` | Public | Verify OTP and issue `httpOnly` cookie |
| `POST` | `/api/auth/register` | Public | Register a new commuter account |
| `POST` | `/api/auth/login` | Public | Sign in with username/email/mobile + password |
| `GET` | `/api/auth/me` | Authenticated | Fetch active session user |
| `GET` | `/api/routes` | Authenticated | List active transit routes |
| `GET` | `/api/routes/:routeId/stops` | Authenticated | List ordered stops for a route |
| `GET` | `/api/buses/live` | Authenticated | Fetch live bus positions |
| `GET` | `/api/bus/:busId/latest` | Authenticated | Fetch latest telemetry for a vehicle |
| `GET` | `/api/bus/:busId/eta` | Authenticated | Calculate upcoming stop ETAs |
| `POST` | `/api/gps/update` | Operator / Admin | Push live GPS & status telemetry |
| `CRUD` | `/api/admin/routes`, `/stops`, `/users` | Admin | Manage routes, stops, and user accounts |

---

## Previews

| Live Dashboard | ETA & Stop Timeline |
|---|---|
| ![Dashboard](screenshots/dashboard.png) | ![ETA Prediction](screenshots/etaPrediction.png) |

| Welcome Screen | Bus Schedules |
|---|---|
| ![Welcome](screenshots/welcomePage.png) | ![Timetable](screenshots/busSchedules.png) |

| Driver Console | Admin Panel |
|---|---|
| ![Driver Panel](screenshots/driverPanel.png) | ![Admin Panel](screenshots/adminPanel.png) |

---

## Research & Intellectual Property

- **Research Paper**: Prepared and submitted *(under review)*
- **Patent**: Filed and approved at the university level

---

## Links & Author

- **Design System**: [Figma Prototype](https://www.figma.com/design/HBes82ZYORR1es0prPHoLd/punbus-website-design?node-id=0-1&t=Xs8OiWMqBlkxNjxR-1)
- **Issues**: [GitHub Issue Tracker](https://github.com/NishadSharma/smartBus/issues)

**Nishad Sharma**  
School of Computer Science & Engineering  
Lovely Professional University, Phagwara, Punjab, India

---

## Disclaimer

This platform was developed as a capstone engineering project. When no live GPS stream or backend connection is active, simulated/cached route telemetry is displayed for demonstration and offline testing purposes.

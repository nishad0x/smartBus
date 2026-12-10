<div align="center">

<img src="frontend/src/assets/smartbus-logo.png" alt="smartBus DevBhoomi Himachal Logo" width="88" />

# smartBus `@HimachalPradesh`

**Real-Time Public Transport Tracking & Transit Intelligence Platform**  
*A Government of Himachal Pradesh Initiative — Starting with HRTC, Built to Scale Across North India*

[![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline_First-0064E0?style=flat-square)](https://vite-plugin-pwa.netlify.app/)

</div>

---

## Overview

**smartBus** is an ultra-lightweight, mobile-first public transport tracking platform built as an initiative of the **Government of Himachal Pradesh** for HRTC hill & intercity services, local town shuttles, and North Region highway corridors (Chandigarh, Punjab, Haryana, Delhi).

Designed specifically for **low-connectivity mountain valleys and Tier-2 towns**, smartBus eliminates heavy map-tile downloads and external webfont requests in favor of an instant **Where is my Train–style vertical route timeline**, offline-cached bus stand directories, and zero-login commuter tracking.

---

## Core Capabilities

### Commuter Experience (Public — No Sign-In Required)
- **Welcome & HRTC Showcase (`/welcome`)**: Minimal hero highlighting HRTC fleets, Himalayan backdrop, dual-CTA actions, commuter guarantees, and an interactive low-connectivity FAQ.
- **Where-is-my-Bus Live Timeline (`/track`)**:
  - 3-column *Where is my Train*–inspired layout showing **Scheduled Time & Cumulative KM**, a continuous **live cobalt track spine**, and **Bus Stand Status & ETAs**—including an active **in-transit segment indicator** between stops.
  - Zero map-tile overhead for instant rendering on 2G/3G networks, plus a manual refresh trigger and sticky mobile ETA bar.
- **Smart `From → To` Trip Finder**: Search directly by route, bus ID, or bus stand, or switch to **From → To** mode to find connecting corridors, stop counts, and estimated trip duration.
- **Bus Stand Departure Board**: Select any bus stand—or tap **Nearby Stop** via GPS—to view all incoming buses, ETAs, crowd levels, fares, and 1-tap **Stand Enquiry** dial links.
- **Multi-Bus & Return-Trip Switching**: Switch between multiple live buses on the same route and toggle **Outbound / Return** directions.
- **Seat Availability, Fares & Stop Alerts**: Live crowd badges (`Seats Available`, `Filling Fast`, `Crowded`), fare ranges, pinned favorites (`★`), 2-stop-prior arrival notifications, and 1-tap **WhatsApp** trip sharing.
- **Timetables & HRTC Booking (`/timetable`)**: Filterable daily departures (`All Days`, `Weekdays`, `Weekends`) across Himachal (`HRTC-SML-CHD`, `HRTC-SML-DEL`, `HRTC-MND-CHD`, `HRTC-DRM-CHD`, `CITY-SML-1`) and North Region corridors (`PTL-CHD`, `CHD-LDH`, `AMB-KNL`), linked directly to live tracking and official HRTC online booking.
- **HRTC Services, Helplines & Passes Hub (`/services`)**:
  - 1-tap official HRTC helplines (**`1100`** within HP, **`1800-180-8185`** toll-free outside HP, and **`helplinehrtc@gmail.com`**).
  - Offline-searchable directory of **24 HRTC bus stand & advance booking enquiry numbers** (ISBT Tutikandi Shimla, Chandigarh Sec-43, Delhi Kashmiri Gate, Solan, Mandi, Kullu, Manali, Dharamshala, etc.).
  - Direct links and scheme details for **HIMBUS PLUS**, **HimBus Smart Pass**, **HRTC NCMC**, and **HP e-Samadhan**.
  - Official **Child Fare Criteria**, **HRTC Fleet Guide** (`Ordinary 2×3`, `City/JNNURM Mini`, `Deluxe & AC`, `Volvo/Isuzu`), and an interactive **Ticket Cancellation & Refund Estimator** for e-tickets and counter tickets.
- **Multilingual & Low-Data Ready**: Instant switching between **English**, **हिन्दी (Hindi)**, and **ਪੰਜਾਬੀ (Punjabi)**, automatic/manual **Data Saver** mode, and `localStorage` route/stop caching.

### Driver & Operations Console
- **Driver Console (`/operator`)**: Mobile-friendly live GPS broadcasting (`navigator.geolocation.watchPosition`), route and trip direction selection, live seat-availability updates, stop announcements, and delay reporting.
- **Admin Control Panel (`/admin`)**: Full CRUD management for transit routes, geo-coordinated stops, and role-based user/operator accounts (`commuter`, `operator`, `admin`).

---

## Architecture & Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 7, React Router 7, Tailwind CSS 4, Lucide Icons, i18next (`en`, `hi`, `pa`), `vite-plugin-pwa` |
| **Backend** | Node.js, Express 5, Socket.IO 4, Mongoose 9 (MongoDB), Zod, `bcrypt`, `jsonwebtoken` (`httpOnly` cookies) |
| **Low-Connectivity Optimization** | Zero external webfont or map-tile requests, inline SVG emblems, Workbox precaching (12 assets, `~687 KiB` total), `localStorage` route/stop cache, `navigator.connection` network awareness |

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
│   ├── public/                 # DevBhoomi Himachal favicon & PWA icons (192x192, 512x512)
│   ├── src/
│   │   ├── assets/             # smartbus-logo.png & hrtc-welcome.jpg
│   │   ├── components/         # GovHeader, MobileBottomNav, SidebarNavigation, HimalayanBackdrop, SmartBusLogo
│   │   ├── contexts/           # AuthContext (session + role state)
│   │   ├── data/               # hrtcOfficial.js (helplines, stands, passes, rules) & notices.js
│   │   ├── hooks/              # useTheme, useNetworkStatus, useDebounce
│   │   ├── locales/            # en.json, hi.json, pa.json
│   │   ├── pages/              # Welcome, CommuterSearch, LocationTable, Timetable, HrtcServices, Login, Register, OperatorDemo, AdminDashboard
│   │   ├── styles/             # gov.css design tokens
│   │   ├── utils/              # Offline/demo Himachal & North Region fallback data
│   │   ├── api.js              # API client
│   │   └── App.jsx             # Router & layout
│   ├── vite.config.js          # Vite + Workbox offline PWA manifest (@HimachalPradesh)
│   └── package.json
├── screenshots/                # Desktop, mobile & database reference captures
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

### Commuter Platform & HRTC Services

| Welcome Showcase (`/welcome`) | Live Search & Corridors (`/track`) |
|---|---|
| ![Welcome](screenshots/welcomePage.png) | ![Dashboard](screenshots/dashboard.png) |

| *Where is my Bus* Live Timeline (`/track`) | Daily Timetables (`/timetable`) |
|---|---|
| ![ETA Prediction](screenshots/etaPrediction.png) | ![Timetable](screenshots/busSchedules.png) |

| HRTC Helplines, Stands & Passes (`/services`) | Mobile Timeline & Sticky ETA (`390px`) |
|---|---|
| ![HRTC Services](screenshots/hrtcServices.png) | <p align="center"><img src="screenshots/mobileTrack.png" alt="Mobile Live Bus Timeline" width="240" /></p> |

### Operations, Authentication & Low-Connectivity Controls

| Driver Dispatch Console (`/operator`) | Transit Control Panel (`/admin`) |
|---|---|
| ![Driver Panel](screenshots/driverPanel.png) | ![Admin Panel](screenshots/adminPanel.png) |

| OTP & Staff Sign In (`/login`) | Account Drawer, Data Saver & Languages |
|---|---|
| ![Login](screenshots/loginPage.png) | ![Navigation Drawer](screenshots/accountInfo.png) |

---

## Research & Intellectual Property

- **Research Paper**: Prepared and submitted *(under review)*
- **Patent**: Filed and approved at the university level

---

## Links & Author

- **Design System**: [Figma Prototype](https://www.figma.com/design/HBes82ZYORR1es0prPHoLd/punbus-website-design?node-id=0-1&t=Xs8OiWMqBlkxNjxR-1)
- **Official HRTC Portal Reference**: [hrtchp.com/hrtc_info](https://www.hrtchp.com/hrtc_info/)
- **Issues**: [GitHub Issue Tracker](https://github.com/NishadSharma/smartBus/issues)

**Nishad Sharma**  
School of Computer Science & Engineering  
Lovely Professional University, Phagwara, Punjab, India

---

## Disclaimer

This platform was developed as a capstone engineering project modeled as a Government of Himachal Pradesh public transit initiative. When no live GPS stream or backend connection is active, simulated/cached route telemetry is displayed for demonstration and offline testing purposes. Official HRTC helplines, stand enquiry numbers, fare/cancellation rules, and pass links are referenced from `hrtchp.com/hrtc_info/`.

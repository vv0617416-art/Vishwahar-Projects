# StayLux — Vacation Rental Frontend

React + Vite + Tailwind CSS frontend for the StayLux vacation rental platform.

## Tech Stack
- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router v6** for routing
- **Axios** for API calls
- **React Datepicker** for date selection
- **React Hot Toast** for notifications
- **Lucide React** for icons

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment file:
   ```bash
   cp .env.example .env
   ```
   Update `VITE_API_URL` to point to your backend (default: `http://localhost:8000`)

3. Start dev server:
   ```bash
   npm run dev
   ```
   Opens at http://localhost:5173

## Pages & Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Home / Landing page |
| `/properties` | Public | Property search & listing |
| `/properties/:id` | Public | Property detail + booking widget |
| `/login` | Public | Login page |
| `/register` | Public | Register as guest or host |
| `/book/:id` | Guest only | Booking confirmation + payment |
| `/review/:bookingId` | Guest only | Submit review for completed stay |
| `/dashboard/host` | Host only | Host dashboard with stats & properties |
| `/dashboard/guest` | Guest only | Guest dashboard with booking history |
| `/host/property/new` | Host only | Create new property listing |
| `/host/property/edit/:id` | Host only | Edit existing property |

## Architecture

```
src/
├── components/       # Reusable UI components
│   ├── Navbar.jsx
│   └── PropertyCard.jsx
├── context/
│   └── AuthContext.jsx   # JWT auth state management
├── pages/            # Route-level page components
│   ├── HomePage.jsx
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── PropertiesPage.jsx
│   ├── PropertyDetailPage.jsx
│   ├── BookingPage.jsx
│   ├── HostDashboard.jsx
│   ├── GuestDashboard.jsx
│   ├── CreatePropertyPage.jsx
│   ├── EditPropertyPage.jsx
│   └── ReviewPage.jsx
├── services/
│   └── api.js        # All Axios API calls, auth interceptors
├── App.jsx           # Routes definition
├── main.jsx          # Entry point
└── index.css         # Tailwind + global styles
```

## Features Implemented

- ✅ JWT authentication (guest & host roles)
- ✅ Property search by location
- ✅ Filters: price range, guests, availability dates
- ✅ Pagination
- ✅ Booking flow with date picker
- ✅ Price calculation (nights × rate + taxes)
- ✅ Stripe payment integration
- ✅ Booking confirmation screen
- ✅ Host dashboard (stats: revenue, bookings, properties)
- ✅ Guest dashboard (upcoming trips, booking history)
- ✅ Create / Edit / Delete properties (host)
- ✅ Review & star rating system (completed stays only)
- ✅ Role-based route protection
- ✅ Toast notifications
- ✅ Responsive design (mobile + desktop)

## Backend API Endpoints Used

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login & get JWT |
| GET | `/properties/` | Search & filter properties |
| GET | `/properties/:id` | Get single property |
| POST | `/properties/` | Create property (host) |
| PUT | `/properties/:id` | Update property (host) |
| DELETE | `/properties/:id` | Delete property (host) |
| POST | `/bookings/create` | Create booking (guest) |
| GET | `/reviews/property/:id` | Get property reviews |
| POST | `/reviews/` | Submit review (guest) |
| GET | `/dashboard/host` | Host stats |
| GET | `/dashboard/guest` | Guest stats & booking history |

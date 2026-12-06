# Restaurant Frontend (React + Vite + Tailwind)

## Setup
```bash
npm install
cp .env.example .env     # set VITE_API_URL to your FastAPI URL
npm run dev              # http://localhost:5173
npm run build
```
Backend must run on `http://127.0.0.1:8000` with CORS allowing `http://localhost:5173`.
Stripe success/cancel URLs in the backend point to `/payment-success` and `/payment-cancelled` (included).

## Routes
Public: `/login /register /menu /menu/:id`
Customer: `/cart /checkout /orders /orders/:id /reservations /reservations/create`
Admin: `/admin/dashboard /admin/menu /admin/orders /admin/reservations /admin/tables`

Payment is never marked paid by the frontend; the order status changes only after the Stripe webhook.
See `BACKEND_ADMIN_ENDPOINTS.md` for 2 optional backend endpoints.

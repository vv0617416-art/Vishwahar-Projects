# FlexCore — Studio Ops Console

React (Vite) + Tailwind CSS + Axios frontend for the Fitness & Wellness
Studio SaaS FastAPI backend.

## Setup

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` and expects the FastAPI backend at
`http://127.0.0.1:8000` (CORS on the backend already allows this origin).
Change the API URL in `.env` (`VITE_API_URL`) if your backend runs elsewhere.

## Roles

The console adapts navigation and permissions to the logged-in user's role:

- **super_admin** — full access across every studio.
- **studio_admin** — manages their own studio: trainers, members, plans,
  memberships, classes, attendance, workouts, payments.
- **trainer** — views assigned classes, marks attendance, creates and
  uploads workout plans for members.
- **member** — browses and books classes, views their own bookings,
  attendance, workout plans and payments, pays for memberships.

## Linking a profile after registration

`POST /auth/register` creates a login (a `User` row) but not a `Trainer` or
`Member` profile — those are separate records a studio admin creates and
links by `user_id`. After someone registers with the Trainer or Member
role, the app shows their **User ID** on screen; hand that ID to the
studio admin so they can add the Trainer/Member profile from the
**Trainers** / **Members** pages.

## Stripe payments

The **Payments** page runs a real Stripe Elements card checkout:

1. `POST /payments/create` opens a Stripe PaymentIntent server-side and
   now also returns `client_secret` (added to `PaymentCreateResponse` in
   the backend — see `backend-updated.zip`).
2. The frontend shows a Stripe `CardElement` and calls
   `stripe.confirmCardPayment(client_secret, ...)` using the publishable
   key in `.env` (`VITE_STRIPE_PUBLISHABLE_KEY`).
3. Once Stripe confirms the card, the backend's `/payments/webhook`
   receives `payment_intent.succeeded` and flips the row to `Paid` —
   same flow as the rest of the project, just with a real card form in
   front of it now.

In test mode use card `4242 4242 4242 4242`, any future expiry, any CVC.

**Backend change required:** apply the updated `app/schemas/payment.py`
and `app/routes/payments.py` from `backend-updated.zip` — `create_payment`
now returns `client_secret` alongside the existing fields.

## Structure

```
src/
  api/axios.js          Axios instance with JWT interceptor + 401 handling
  context/AuthContext    login/register/logout, current user
  context/ToastContext   global success/error toasts
  components/            Layout, Sidebar, Topbar, Modal, Badge, etc.
  pages/                 one page per backend module
```

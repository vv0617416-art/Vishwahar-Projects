# Freelancer Marketplace — Frontend

React (Vite) + Tailwind CSS + Axios frontend for the Freelancer Marketplace & Project
Collaboration SaaS backend (FastAPI). Built to match the API routes found in the
uploaded `backend.zip`.

## Setup

```bash
npm install
cp .env.example .env      # already pre-filled with your Stripe publishable key
npm run dev
```

Runs on `http://localhost:5173`. Make sure the FastAPI backend is running on
`http://127.0.0.1:8000` (CORS in `main.py` already allows this origin).

## What's implemented (mapped to your existing backend routes)

- **Auth** — register/login, JWT stored in localStorage, axios interceptor attaches
  the token + auto-logout on 401, role-based protected routes (`/client/*`,
  `/freelancer/*`, `/admin/*`).
- **Client** — dashboard (`/client/dashboard`), post/edit/close projects, upload
  project attachments, view & accept/reject proposals, create contract from an
  accepted proposal, create milestones, fund a milestone via Stripe (`CardElement`
  + `confirmCardPayment`), approve/reject a submitted deliverable, payment history +
  refund, leave a review after project completion, real-time chat.
- **Freelancer** — dashboard, create/update profile + upload profile photo, add
  skills, portfolio CRUD + image upload, browse/search/sort/paginate open projects,
  submit proposals, upload + submit deliverables against a funded milestone,
  real-time chat.
- **Admin** — platform analytics, user list with suspend/activate, all projects,
  all contracts, all transactions.
- **Chat** — connects to `ws://<host>/ws/projects/{project_id}?token=...`, shows
  message history, live messages, typing indicator, read receipts, online/offline.
- **Payments** — Stripe Elements card form; the backend's PaymentIntent + webhook
  remain the source of truth for payment/milestone status (frontend never sets
  payment status directly, per your backend's rule).

## ⚠️ Backend gaps you should know about

Your current backend has **no list/GET endpoints** for a few resources:
`GET /contracts`, `GET /milestones` (by contract), `GET /deliverables` (by
milestone), and no "my proposals" endpoint for a freelancer. Because of this:

- The frontend keeps a small **local cache** (`src/utils/workspace.js`,
  localStorage) of contract/milestone IDs right after you create them, so the
  page you're on stays usable. It is *not* synced across devices/sessions.
- To **approve/reject a deliverable**, the client currently has to type in the
  **Deliverable ID** manually (the freelancer sees this ID on-screen after
  submitting, and your backend also emails it in the "Deliverable Submitted"
  notification).
- Freelancers submit work against a **Milestone ID** they receive by email
  ("Milestone Funded") or from the client via chat, since there's no endpoint
  for a freelancer to list their own contracts/milestones.

If you want a fully self-contained UI (no manual ID copy-pasting), add these to
the backend and the frontend calls can be swapped in easily:
`GET /contracts?project_id=`, `GET /milestones?contract_id=`,
`GET /deliverables?milestone_id=`, `GET /proposals/mine`.

## Stripe test card

`4242 4242 4242 4242`, any future expiry, any CVC, any ZIP.

# Smart Warehouse & Inventory Management SaaS

Multi-tenant warehouse and inventory management system.
**Backend:** FastAPI (Python) + SQLAlchemy + Alembic
**Frontend:** React 19 (Vite) + Tailwind CSS v4

This single README covers running **both** the backend API and the frontend console.

---

## 1. Project structure

```
smart-warehouse-saas/
├── backend/          FastAPI REST API
│   ├── app/
│   │   ├── main.py         App entrypoint, CORS, routers
│   │   ├── core/            Config, security (JWT), dependencies
│   │   ├── db/               DB session + base
│   │   ├── models/          SQLAlchemy models
│   │   ├── schemas/         Pydantic request/response schemas
│   │   ├── routes/          API endpoints (one file per resource)
│   │   ├── services/        Auth, barcode, email, payment logic
│   │   └── utils/            Enums, barcode/QR generator
│   ├── alembic/              DB migrations
│   ├── static/                Generated barcode/QR images
│   ├── requirements.txt
│   └── .env.example
└── frontend/          React (Vite) admin console
    ├── src/
    │   ├── pages/            One screen per resource (Dashboard, Products…)
    │   ├── components/       Layout, ProtectedRoute, SecureImage, ui/
    │   ├── context/           AuthContext (login/logout/session)
    │   ├── hooks/             useResource (generic list/create/update/delete)
    │   ├── services/         Axios API client
    │   └── utils/              Formatting, nav config
    └── package.json
```

---

## 2. Prerequisites

- Python 3.11+
- Node.js 18+
- A database:  MySQL (backend supports both via `DATABASE_URL`)


---

## 3. Backend setup (`/backend`)

```bash
cd backend
python -m venv venv
source venv\Scripts\activate

pip install -r requirements.txt


```

### 3.1 Environment variables (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | e.g. `DATABASE_URL=mysql+pymysql://root:@localhost/smart_warehouse_db` |
| `SECRET_KEY` | Long random string, used to sign JWTs |
| `ALGORITHM` | Default `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Default `60` |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_...`) |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (`pk_test_...`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM` | Used to send Purchase Order / Low Stock / Payment / Transfer notification emails |

### 3.2 Run migrations

```bash
alembic upgrade head
```

### 3.3 Start the API

```bash
uvicorn app.main:app --reload
```

- API runs at: `http://127.0.0.1:8000`
- Interactive docs (Swagger): `http://127.0.0.1:8000/docs`
- Health check: `GET /health`

### 3.4 Main API routes

| Prefix | Purpose |
|---|---|
| `/auth` | Register, login, current user |
| `/organizations` | Tenant/organization CRUD |
| `/warehouses` | Warehouse CRUD |
| `/users` | Employee management |
| `/suppliers` | Supplier CRUD |
| `/products` | Product CRUD + barcode/QR generation & download |
| `/purchase-orders` | Purchase order lifecycle (draft → sent → confirmed → delivered) |
| `/sales-orders` | Sales order lifecycle (pending → processing → completed) |
| `/stock-transfers` | Inter-warehouse stock transfer requests |
| `/payments` | Stripe PaymentIntent creation + success/failure resolution |
| `/dashboard` | KPI summary for the dashboard |

Full schema/request-response details are in `/docs` once the server is running.

### 3.5 User roles (`UserRole` enum)

- `organization_admin` — full access
- `warehouse_manager` — warehouse-scoped access (products, stock transfers, purchase orders)
- `sales_executive` — sales orders, payments, dashboard
- `supplier` — confirms shipments on purchase orders assigned to them

---

## 4. Frontend setup (`/frontend`)

```bash
cd frontend
npm install
cp .env.example .env      # set VITE_API_BASE_URL, see below
npm run dev
```

- App runs at: `http://localhost:5173`
- By default it talks to the backend at `http://127.0.0.1:8000`

### 4.1 Environment variables (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the running FastAPI backend |

> Backend CORS is already pre-configured for `http://localhost:5173` in `backend/app/main.py`. If you change the frontend port, update `allow_origins` there too.

### 4.2 Stack

- React 19 + Vite 8
- React Router v7 (protected + role-gated routes)
- Tailwind CSS v4
- React Hook Form (all forms)
- Axios (with JWT auth interceptor + 401 auto-logout)
- Recharts (dashboard charts)

### 4.3 Pages & role access

| Page | Route | Org Admin | Warehouse Mgr | Sales Exec | Supplier |
|---|---|:---:|:---:|:---:|:---:|
| Dashboard | `/dashboard` | ✅ | – | ✅ | – |
| Organizations | `/organizations` | ✅ | – | – | – |
| Warehouses | `/warehouses` | ✅ | ✅ (own) | – | – |
| Employees | `/employees` | ✅ | – | – | – |
| Suppliers | `/suppliers` | ✅ | – | – | – |
| Products | `/products` | ✅ | ✅ | – | – |
| Purchase Orders | `/purchase-orders` | ✅ | ✅ | – | ✅ (confirm) |
| Sales Orders | `/sales-orders` | ✅ | – | ✅ | – |
| Stock Transfers | `/stock-transfers` | ✅ | ✅ | – | – |
| Payments | `/payments` | ✅ | – | ✅ | – |

### 4.4 Build for production

```bash
npm run build
```

Outputs static files to `frontend/dist/`.

---

## 5. Running everything together (quick start)

```bash
# Terminal 1 — backend
cd backend
source venv/bin/activate
uvicorn app.main:app --reload

# Terminal 2 — frontend
cd frontend
npm run dev
```

Then open `http://localhost:5173`, register an organization admin account, and log in.

---

## 6. Notable implementation details

- **Auth**: JWT stored in `localStorage` on the frontend, verified by the backend on every request; a `401` clears the session and redirects to `/login`.
- **Barcodes / QR codes**: served behind auth on the backend, so the frontend loads them as authenticated blobs (`SecureImage` component) rather than plain `<img src>` tags.
- **Payments**: `POST /payments` creates a Stripe PaymentIntent and returns a `client_secret`; resolve it via `/payments/{id}/success` or `/payments/{id}/failed`.
- **Emails**: Purchase Order, Low Stock, Payment, and Stock Transfer events trigger notification emails via the configured SMTP account.

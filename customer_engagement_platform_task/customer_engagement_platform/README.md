# Customer Engagement Platform (CRM Microservices)

A role-based CRM built with FastAPI microservices and a React + Vite frontend.

## Features implemented

- JWT registration, login, logout/token revocation, and current-user endpoint.
- Roles: Admin, Sales Manager, Sales Representative.
- Admin user management: update role, activate/deactivate accounts, and assign representatives to active managers.
- Team members endpoint: Admin sees all active sales representatives; a manager sees only assigned representatives.
- Owner-based access control for customers, deals, and activities: Admin sees all records, Sales Manager sees their own and assigned representatives' records, and Sales Representative sees only their own records.
- Paginated and filtered customer/deal/activity lists.
- API Gateway forwards requests to each service, including user-management and team routes.
- Dashboard analytics and role-aware User Management / Team Members / Analytics frontend pages.
- Toast feedback, refresh actions, and session restoration after browser refresh.

## Services and ports

| Service | Port | Run command from the project root |
| --- | ---: | --- |
| Auth | 8001 | `uvicorn app.main:app --reload --port 8001` from `auth_service` |
| Customers | 8002 | `uvicorn app.main:app --reload --port 8002` from `customer_service` |
| Sales / Deals | 8003 | `uvicorn app.main:app --reload --port 8003` from `sales_service` |
| Activities | 8004 | `uvicorn app.main:app --reload --port 8004` from `activity_service` |
| Notifications | 8005 | `uvicorn app.main:app --reload --port 8005` from `notification_service` |
| Analytics | 8006 | `uvicorn app.main:app --reload --port 8006` from `analytics_service` |
| API Gateway | 8007 | `uvicorn app.main:app --reload --port 8007` from `api_gateway` |
| Frontend | 5173 | `npm run dev` from `frontend` |

Each backend service should be started in its own terminal, from that service's directory. Open the frontend at `http://localhost:5173`; API Gateway Swagger is at `http://127.0.0.1:8007/docs` and Auth Service Swagger is at `http://127.0.0.1:8001/docs`.

## Setup

1. Install Python 3.11+ and Node.js/npm.
2. Create a local environment file by copying `.env.example` to `.env`.
3. Edit `.env` with a long random `SECRET_KEY` and the correct local MySQL usernames/passwords/database names. The four service databases must exist before starting the services.
4. Install backend packages: `pip install -r requirements.txt`.
5. In `frontend`, run `npm install` and then `npm run dev`.
6. Start all backend services and the frontend using the commands above.
7. Sign in using an existing Admin account. New self-registered users receive the Sales Representative role by default; only Admin can promote users or assign representatives to managers.

## Manager visibility integration

The customer, sales, and activity services call the Auth Service's `/team/members` endpoint with the caller's bearer token to determine the current manager's assigned representative IDs. Keep `AUTH_SERVICE_URL` correct and the Auth Service running. If team membership cannot be verified, the business service returns `503` rather than silently exposing an incorrect data scope.

## Security and data notes

- Never commit `.env`, database dumps, access tokens, or password hashes.
- The ZIP delivery intentionally excludes local secrets, virtual environments, Python cache files, Node dependencies, and database backup artifacts. Keep your existing local `.env` and database files in your own project folder.
- Role changes may require the user to sign in again so a newly issued JWT contains the updated role.

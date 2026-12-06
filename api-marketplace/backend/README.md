API Marketplace & Developer Platform
Project Overview
The API Marketplace & Developer Platform is a full-stack SaaS
application built with FastAPI, MySQL, SQLAlchemy, Alembic, JWT, Redis,
Stripe, SMTP, React, Vite, Tailwind CSS, React Router, Axios and
Recharts.
The platform supports three roles:
- Platform Admin
- API Provider
- Developer
Main Workflow
Admin
  -> Users / Organizations / API Review
  -> Approve API
  -> Platform Analytics / Revenue / Audit Logs

Provider
  -> Organization
  -> API
  -> API Version
  -> Endpoints
  -> Pricing Plans
  -> Submit
  -> Admin Approval
  -> Publish

Developer
  -> Marketplace
  -> Subscription
  -> Stripe Payment
  -> API Key
  -> API Console
  -> API Gateway
  -> Usage / Analytics
Technology Stack
Backend
- Python
- FastAPI
- SQLAlchemy
- MySQL
- PyMySQL
- Alembic
- Pydantic
- JWT
- Password hashing
- Redis
- Stripe
- SMTP
- Uvicorn
Frontend
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
Backend Structure
backend/
├── app/
│   ├── main.py
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   └── deps.py
│   ├── db/
│   │   ├── database.py
│   │   └── base.py
│   ├── models/
│   │   ├── user.py
│   │   ├── organization.py
│   │   ├── api.py
│   │   ├── api_version.py
│   │   ├── api_endpoint.py
│   │   ├── api_plan.py
│   │   ├── subscription.py
│   │   ├── api_key.py
│   │   ├── api_request_log.py
│   │   ├── usage_summary.py
│   │   ├── webhook.py
│   │   ├── webhook_delivery.py
│   │   └── audit_log.py
│   ├── schemas/
│   ├── routes/
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── organizations.py
│   │   ├── apis.py
│   │   ├── api_versions.py
│   │   ├── api_endpoints.py
│   │   ├── api_plans.py
│   │   ├── subscriptions.py
│   │   ├── api_keys.py
│   │   ├── gateway.py
│   │   ├── webhooks.py
│   │   ├── analytics.py
│   │   ├── admin.py
│   │   └── payments.py
│   └── services/
│       ├── auth_service.py
│       ├── api_service.py
│       ├── subscription_service.py
│       ├── api_key_service.py
│       ├── gateway_service.py
│       ├── rate_limit_service.py
│       ├── usage_service.py
│       ├── stripe_service.py
│       ├── webhook_service.py
│       ├── email_service.py
│       └── analytics_service.py
├── alembic/
├── .env
├── .env.example
├── alembic.ini
└── requirements.txt
Frontend Structure
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── Loading.jsx
│   ├── layouts/
│   │   └── DashboardLayout.jsx
│   ├── pages/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── organizations/
│   │   ├── apis/
│   │   ├── versions/
│   │   ├── endpoints/
│   │   ├── plans/
│   │   ├── subscriptions/
│   │   ├── api-keys/
│   │   ├── gateway/
│   │   ├── analytics/
│   │   ├── payments/
│   │   ├── webhooks/
│   │   ├── admin/
│   │   └── developer/
│   ├── services/
│   │   ├── api.js
│   │   └── auth.js
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── utils/
│   │   └── auth.js
│   ├── App.jsx
│   └── index.css
├── package.json
└── vite.config.js
User Roles
Platform Admin
- Manage users
- Create users
- Manage organizations
- Review APIs
- Approve APIs
- View approved APIs
- View published APIs
- View subscriptions
- View revenue
- View platform analytics
- View audit logs
API Provider
- Create organization
- Create APIs
- Create API versions
- Create endpoints
- Create pricing plans
- Submit APIs
- Publish approved APIs
- View developers
- View API usage
- View analytics
- Manage webhooks
Developer
- Browse published APIs
- View API documentation
- Create subscriptions
- Complete payments
- Generate API keys
- Regenerate API keys
- Revoke API keys
- Test APIs through API Console
- View usage analytics
- View billing
Authentication
JWT authentication is implemented.
Register
  -> Login
  -> JWT Access Token
  -> Authorization: Bearer <token>
  -> Current User
  -> Role Based Access
Roles:
platform_admin
api_provider
developer
Database
MySQL is used as the local database.
Main models:
User
Organization
API
APIVersion
APIEndpoint
APIPlan
Subscription
APIKey
APIRequestLog
UsageSummary
Webhook
WebhookDelivery
AuditLog
API Publishing Workflow
DRAFT
  ↓
SUBMITTED
  ↓
ADMIN_REVIEW
  ↓
APPROVED
  ↓
PUBLISHED
Rejection returns an API from ADMIN_REVIEW to DRAFT.
Only approved APIs can be published.
API Versioning
Providers can create multiple versions.
API
 ├── v1
 ├── v2
 └── v3
Version states used in the project include:
ACTIVE
DEPRECATED
RETIRED
API Endpoints
Endpoints belong to API versions and contain:
method
path
description
authentication_required
Example:
GET /get
API Plans
Each plan contains:
name
price
requests_per_month
requests_per_minute
is_active
Example development plans were tested with Basic, Premium and Starter
pricing.
Subscriptions
Subscriptions connect:
Developer
API
Plan
Stripe Subscription
Subscription states include:
PENDING
ACTIVE
CANCELLED
Stripe
Stripe is integrated for subscription payments.
The implemented flow includes:
Developer
 -> Select Plan
 -> Create Subscription
 -> Stripe Customer
 -> Payment Method
 -> Stripe Product / Price
 -> Stripe Subscription
 -> Local Subscription Update
Stripe test payments and webhook processing were tested during
development.
API Keys
API keys are protected by hashing.
The database stores:
key_hash
key_prefix
rather than the complete key.
Developers can:
- Generate
- Regenerate
- Revoke
- Set expiration
- View key status
Revoked and expired keys cannot access the gateway.
API Gateway
Gateway format:
/api-gateway/{api_slug}/{path}
Example:
/api-gateway/test-weather-api/get
Gateway flow:
X-API-Key
  ↓
Validate API Key
  ↓
Validate Subscription
  ↓
Validate API
  ↓
Validate API Version
  ↓
Redis Rate Limit
  ↓
Forward Request
  ↓
Record Usage
  ↓
Webhook
  ↓
Return Response
Redis Rate Limiting
Redis is used for server-side request rate limiting.
The configured requests_per_minute value of the subscribed plan is
enforced.
When the limit is exceeded:
429 Too Many Requests
Rate-limit headers are returned, including:
X-RateLimit-Limit
X-RateLimit-Remaining
X-RateLimit-Reset
Retry-After
Usage Tracking
Gateway requests are recorded with:
api_id
api_version_id
developer_id
endpoint_id
api_key_id
method
status_code
response_time_ms
request_timestamp
The data is used by developer, provider and admin analytics.
Analytics
Developer
- Total Requests
- Successful Requests
- Failed Requests
- Error Rate
- Average Response Time
- Daily Requests
- Requests by API
- Monthly Usage
Provider
- Total APIs
- Published APIs
- Active Developers
- Total Requests
- API Revenue
- Top Endpoints
- Error Rate
Admin
- Total APIs
- Total Requests
- Successful Requests
- Failed Requests
- Error Rate
- API Usage
- Developer Usage
- Daily Statistics
Recharts is used for frontend analytics charts.
Webhooks
Provider webhooks contain:
api_id
event_type
target_url
secret
is_active
Webhook deliveries track:
event_id
status
response_code
attempt_count
delivered_at
HMAC SHA-256 signatures are used.
Headers include:
X-Webhook-Signature
X-Webhook-Event-ID
Webhook retry and duplicate-event protection are implemented.
Email Notifications
SMTP email support is implemented for notifications such as:
- API approved
- API rejected
- Subscription activated
- Payment failed
- Subscription cancelled
- API key generated
- Rate limit exceeded
Complete API keys are not included in notification emails.
Audit Logs
Admin can view audit logs from:
/admin/audit-logs
Login activity is recorded in the audit log.
Frontend Routes
Admin
/admin
/admin/users
/admin/subscriptions
/admin/revenue
/admin/apis/review
/admin/apis/approved
/admin/apis/published
/admin/analytics
/admin/audit-logs
Provider
/provider
/provider/apis
/provider/developers
/provider/usage
/provider/analytics
/provider/webhooks
/apis/create
/apis/:apiId
/apis/:apiId/versions
/apis/:apiId/plans
/api-versions/:versionId/endpoints
Developer
/developer
/developer/marketplace
/developer/documentation
/developer/documentation/view
/developer/subscriptions
/developer/api-keys
/developer/analytics
/developer/payments
/developer/api-console
Organizations
/organizations
/organizations/create
/organizations/:organizationId/edit
Swagger
After starting the backend:
http://127.0.0.1:8000/docs
OpenAPI:
http://127.0.0.1:8000/openapi.json
Swagger is used to test the implemented backend APIs.
Backend Setup
cd backend
python -m venv venv
.env\Scripts\Activate.ps1
pip install -r requirements.txt
Create the MySQL database:
CREATE DATABASE api_marketplace;
Create:
backend/.env
Example:
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/api_marketplace

JWT_SECRET=your_super_secret_key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

REDIS_URL=redis://localhost:6379/0

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

SMTP_HOST=
SMTP_PORT=587
SMTP_USERNAME=
SMTP_PASSWORD=
Run migrations:
alembic upgrade head
Start backend:
uvicorn app.main:app --reload
Frontend Setup
cd frontend
npm install
npm run dev
Frontend:
http://localhost:5173
Backend:
http://127.0.0.1:8000
Required Services
MySQL
Redis
Stripe test environment
Environment Security
Never commit:
.env
JWT secret
Database password
Stripe secret key
Stripe webhook secret
API keys
Webhook secrets
SMTP password
Use .env.example as the configuration template.
Development Test API
A test API used during development:
Name: Test Weather API
Slug: test-weather-api
Category: Weather
Base URL: https://httpbin.org
Endpoint: GET /get
The API was successfully tested through the gateway.
Development Credentials
Development users used during testing include:
Platform Admin:
admin@gmail.com

API Provider:
provider@example.com

Developer:
developer@example.com
Development passwords should be configured locally and must not be used
in production.
Testing Performed
Major workflows tested during development include:
- Registration
- Login
- JWT authentication
- Role authorization
- User creation
- Organization creation
- API creation
- API version creation
- Endpoint creation
- Plan creation
- API submission
- Admin approval
- API publishing
- API key generation
- API key regeneration
- API key revocation
- Subscription management
- Stripe payment flow
- API gateway request
- Redis rate limiting
- Usage logging
- Analytics
- Webhook delivery
- Webhook retry
- Webhook signature handling
- Audit log viewing
Complete Project Flow
                 API MARKETPLACE
                       |
        +--------------+--------------+
        |                             |
     PROVIDER                         ADMIN
        |                             |
 Create Organization             Manage Users
        |                       Manage Organizations
 Create API                     Review APIs
        |                       Approve / Reject
 Create Version                 Revenue
        |                       Analytics
 Create Endpoints               Audit Logs
        |
 Create Plans
        |
 Submit API
        |
 Admin Approval
        |
 Publish API
        |
        +-------------> DEVELOPER
                          |
                    API Marketplace
                          |
                     Subscription
                          |
                       Payment
                          |
                       API Key
                          |
                      API Console
                          |
                       Gateway
                          |
                +---------+---------+
                |                   |
             Redis              External API
           Rate Limit                |
                |                   |
                +--------+----------+
                         |
                   Usage Logging
                         |
                    Analytics
Project Status
The project currently contains the implemented backend and frontend
integration for:
Authentication
RBAC
Users
Organizations
APIs
API Versions
API Endpoints
API Plans
API Publishing Workflow
Subscriptions
Stripe Payments
API Keys
API Gateway
Redis Rate Limiting
Usage Tracking
Analytics
Webhooks
Email Notifications
Audit Logs
Admin Dashboard
Provider Dashboard
Developer Dashboard
React Frontend
Swagger Documentation
MySQL Database
Alembic Migrations
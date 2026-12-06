# Expense & Reimbursement Management System

A full-stack Expense & Reimbursement Management System built with FastAPI, SQLAlchemy, MySQL, JWT Authentication, Stripe and React.

## Tech Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- MySQL
- Alembic
- Pydantic
- JWT Authentication
- Stripe
- Pytest

### Frontend
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- React Toastify

## User Roles

- Employee
- Manager
- Admin

## Expense Workflow

DRAFT
→ SUBMITTED
→ APPROVED / REJECTED
→ REIMBURSEMENT_PENDING
→ PAID

## Main Features

### Authentication
- User Registration
- User Login
- JWT Authentication
- Get Current User

### Categories
- Create Category
- Get Categories

### Expenses
- Create Expense
- Get Expenses
- Get Single Expense
- Update Expense
- Delete Expense
- Submit Expense
- Pagination
- Status Filter
- Category Filter
- Search

### Approvals
- Manager/Admin Approval
- Manager/Admin Rejection
- Rejection Reason

### Payments
- Stripe Checkout Session
- Stripe Webhook
- Payment Status
- Reimbursement Status

### Dashboard
- Total Expenses
- Total Amount
- Pending Expenses
- Approved Expenses
- Rejected Expenses
- Paid Expenses

## API Documentation

Start the server:

```bash
uvicorn app.main:app --reload

Swagger UI:
http://127.0.0.1:8000/docs

OpenAPI:
http://127.0.0.1:8000/openapi.json

Environment Variables
Create a .env file:
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/expense_reimbursement_db

SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=
SMTP_PASSWORD=
FROM_EMAIL=

Database Migration
Create migration:
alembic revision --autogenerate -m "create expense management tables"

Run migration:
alembic upgrade head

Run Backend
Activate virtual environment:
.\venv\Scripts\Activate.ps1

Start FastAPI:
uvicorn app.main:app --reload

Stripe Webhook Testing
Start Stripe CLI:
stripe listen --forward-to localhost:8000/payments/webhook

Trigger a test event:
stripe trigger checkout.session.completed

For actual Checkout testing, use Stripe test mode.
Test card:
4242 4242 4242 4242

Testing
Run all tests:
pytest

Current test result:
8 passed

Project Structure
backend/
├── app/
│   ├── core/
│   ├── models/
│   ├── schemas/
│   ├── routers/
│   ├── services/
│   └── utils/
├── alembic/
├── tests/
├── .env
├── .env.example
├── alembic.ini
├── requirements.txt
└── README.md


Frontend
Overview
The frontend is a React-based user interface for the Expense &
Reimbursement Management System. It allows employees to create and
submit expenses, upload receipts, track reimbursement status, and allows
managers/admins to review expenses, approve or reject requests, process
reimbursements, and view reports.
Technology Stack
- React
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Toastify
- JavaScript
Project Structure
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Expenses.jsx
│   │   ├── CreateExpense.jsx
│   │   ├── ExpenseDetails.jsx
│   │   ├── PaymentSuccess.jsx
│   │   └── Reports.jsx
│   ├── services/
│   │   └── api.js
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
└── index.html
Features
Employee
- Register and login
- View dashboard statistics
- Create expense reimbursement requests
- Upload receipt images/files
- Submit expenses for approval
- View expense history
- Track expense status
- View reimbursement status
Manager/Admin
- Login
- View submitted expenses
- Review expense details
- Approve expenses
- Reject expenses with a mandatory rejection reason
- Process approved reimbursements through Stripe
- View dashboard statistics
- View expense reports
Expense Workflow
DRAFT
  ↓
SUBMITTED
  ↓
APPROVED / REJECTED
  ↓
REIMBURSEMENT_PENDING
  ↓
PAID
Employees can edit expenses only while they are in DRAFT status.
Authentication
JWT-based authentication is used for secure API communication.
After login, the access token is stored in browser local storage and
automatically added to API requests through the Axios interceptor.
API Configuration
The frontend communicates with the FastAPI backend running at:
http://127.0.0.1:8000
The API configuration is available in:
src/services/api.js
Running the Frontend
1. Install dependencies
npm install
2. Start the development server
npm run dev
3. Open the application
http://localhost:5173
Main Pages
  Page              Purpose
  Login             User authentication
  Register          New user registration
  Dashboard         Expense statistics
  Expenses          Expense history and list
  Create Expense    Create a new expense
  Expense Details   View, submit, approve/reject and reimburse
  Payment Success   Payment completion page
  Reports           Expense summary and reports for managers/admins
Payment
Stripe Checkout is used for reimbursement payments.
After an approved expense is sent for reimbursement, the user is
redirected to Stripe Checkout. After successful payment, the backend
webhook updates the expense status to PAID.
Notifications
React Toastify is used to display success and error messages such as:
- Login successful
- Expense created successfully
- Receipt uploaded successfully
- Expense submitted successfully
- Expense approved successfully
- Expense rejected successfully
- Payment successful
User Roles
Employee
Employees can:
- Create expenses
- Upload receipts
- Submit expenses
- Track their expenses
- Track reimbursement status
Manager
Managers can:
- View employee expenses
- Approve expenses
- Reject expenses
- Process reimbursements
- View reports
- View dashboard statistics
Admin
Admins have the same expense management capabilities as managers,
including reports and dashboard statistics.
Development
The frontend is designed to work with the FastAPI backend of the Expense
& Reimbursement Management System.
Backend default URL:
http://127.0.0.1:8000
Frontend default URL:
http://localhost:5173
Project Status
The frontend implementation includes authentication, expense management,
receipt upload, approval/rejection workflow, Stripe reimbursement flow,
dashboard statistics, and expense reports.
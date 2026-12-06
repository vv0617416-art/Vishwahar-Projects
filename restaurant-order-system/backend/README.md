# Restaurant Order & Table Reservation System

A full-stack restaurant management system that allows customers to browse menu items, manage their cart, place food orders, make table reservations, and complete payments through Stripe.

Admins can manage menu items, restaurant tables, orders, reservations, and view business analytics.

---

## 🚀 Features

### Authentication & Authorization

- Customer registration and login
- Admin login
- JWT-based authentication
- Password hashing using bcrypt
- Role-based authorization
- Protected API endpoints
- Current user profile API

### Menu Management

- Create food categories
- Create menu items
- Update menu items
- Delete menu items
- View menu items
- Search menu items
- Filter by category
- Filter by price range
- Filter by availability
- Pagination
- Cloudinary image upload

### Cart Management

- Add menu items to cart
- Update item quantity
- Remove cart items
- View cart
- Calculate cart subtotal
- Calculate total cart amount
- Prevent unavailable items from being added

### Order Management

- Create order from cart
- Automatically calculate order total
- View customer orders
- View individual order
- Cancel order
- Admin order status management

### Order Status Flow

```text
ORDER_PLACED
      ↓
CONFIRMED
      ↓
PREPARING
      ↓
READY
      ↓
COMPLETED

Orders can also be cancelled when allowed.
Table Reservation
- Admin can create restaurant tables
- View available tables
- Customers can reserve tables
- Guest capacity validation
- Past date/time validation
- Duplicate reservation prevention
- Reservation cancellation
- View customer reservations
Stripe Payment
- Stripe Checkout integration
- Create Stripe Checkout Session
- Payment status tracking
- Stripe webhook integration
- Payment Intent tracking
- Payment marked as PAID only after webhook confirmation
- Prevent payment for cancelled orders
Email Notifications
Email notifications are sent for:
- Order confirmation
- Table reservation confirmation
SMTP is used for sending emails.
Analytics
Admin dashboard provides:
- Total orders
- Total revenue from paid payments
- Orders grouped by status
- Top-selling menu item
- Total reservations
Automated Testing
Pytest tests cover:
- User registration
- User login
- Invalid login
- Menu listing
- Menu search
- Pagination
- Cart operations
- Cart validation
- Order APIs
- Reservation APIs
- Reservation validation
- Analytics
- Payment validation
Current test result:
16 passed

🛠️ Technology Stack
Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- MySQL
- Alembic
- JWT
- Passlib / Bcrypt
- Pytest
Payment
- Stripe Checkout
- Stripe Webhooks
Email
- SMTP
Image Storage
- Cloudinary
Frontend
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- React Toastify
📁 Project Structure
restaurant-order-system/
│
├── backend/
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   │
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py
│   │   │   ├── database.py
│   │   │   └── security.py
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── menu.py
│   │   │   ├── cart.py
│   │   │   ├── order.py
│   │   │   ├── reservation.py
│   │   │   └── payment.py
│   │   │
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── menu.py
│   │   │   ├── cart.py
│   │   │   ├── order.py
│   │   │   ├── reservation.py
│   │   │   └── payment.py
│   │   │
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── menu.py
│   │   │   ├── cart.py
│   │   │   ├── orders.py
│   │   │   ├── reservations.py
│   │   │   ├── payments.py
│   │   │   ├── analytics.py
│   │   │   └── email_test.py
│   │   │
│   │   └── services/
│   │       ├── __init__.py
│   │       ├── email_service.py
│   │       ├── stripe_service.py
│   │       └── cloudinary_service.py
│   │
│   ├── tests/
│   │   └── test_all.py
│   │
│   ├── alembic/
│   │
│   ├── .env
│   ├── .env.example
│   ├── requirements.txt
│   └── README.md
│
└── frontend/

⚙️ Backend Installation
1. Clone the project
git clone <your-repository-url>
cd restaurant-order-system/backend

2. Create virtual environment
Windows:
python -m venv venv

Activate:
venv\Scripts\activate

3. Install dependencies
pip install -r requirements.txt

🗄️ Database Setup
Create a MySQL database:
CREATE DATABASE restaurant_db;

Configure the database connection in .env:
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/restaurant_db

If your MySQL password contains special characters such as @, URL-encode the password.
🔐 Environment Variables
Create a .env file:
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/restaurant_db

SECRET_KEY=restaurant_secret_key_2026

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

SMTP_HOST=
SMTP_USERNAME=
SMTP_PASSWORD=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

Never commit the .env file to GitHub.
🗃️ Database Migration
Run Alembic migrations:
alembic upgrade head

To create a new migration:
alembic revision --autogenerate -m "migration message"

Then:
alembic upgrade head

▶️ Run Backend
Start the FastAPI server:
uvicorn app.main:app --reload

Backend:
http://127.0.0.1:8000

Swagger documentation:
http://127.0.0.1:8000/docs

ReDoc:
http://127.0.0.1:8000/redoc

💳 Stripe Webhook
For local Stripe webhook testing:
stripe listen --forward-to localhost:8000/payments/webhook

Copy the generated webhook signing secret into:
STRIPE_WEBHOOK_SECRET=your_webhook_secret

The application processes Stripe webhook events to update payment status.
☁️ Cloudinary
Add your Cloudinary credentials to .env:
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

Menu images can then be uploaded through the menu image upload API.
📧 SMTP Email
Configure SMTP:
SMTP_HOST=
SMTP_USERNAME=
SMTP_PASSWORD=

The system sends confirmation emails for:
- Orders
- Reservations
🧪 Run Tests
Run all automated tests:
pytest -v tests/test_all.py

Expected result:
16 passed

🔑 Authentication
After login, the API returns a JWT access token.
Use the token in Swagger:
Authorize

Enter:
Bearer YOUR_ACCESS_TOKEN

Protected endpoints require authentication.
Admin-only endpoints require an account with:
role = ADMIN

📌 Main API Endpoints
Authentication
POST   /auth/register
POST   /auth/login
GET    /auth/me

Menu
POST   /menu/categories
GET    /menu
POST   /menu
GET    /menu/{menu_item_id}
PUT    /menu/{menu_item_id}
DELETE /menu/{menu_item_id}
POST   /menu/{menu_item_id}/image

Cart
GET    /cart
POST   /cart/items
PUT    /cart/items/{item_id}
DELETE /cart/items/{item_id}
DELETE /cart

Orders
POST   /orders
GET    /orders
GET    /orders/{order_id}
PUT    /orders/{order_id}/status
POST   /orders/{order_id}/cancel

Reservations
POST   /reservations/tables
GET    /reservations/tables
POST   /reservations
GET    /reservations
GET    /reservations/{reservation_id}
POST   /reservations/{reservation_id}/cancel

Payments
POST   /payments/create-checkout-session
POST   /payments/webhook

Analytics
GET    /analytics/dashboard

🔄 Order Workflow
Customer
   │
   ▼
Browse Menu
   │
   ▼
Add Items to Cart
   │
   ▼
Create Order
   │
   ▼
ORDER_PLACED
   │
   ▼
Stripe Checkout
   │
   ▼
Stripe Webhook
   │
   ▼
Payment = PAID
   │
   ▼
Admin Confirms Order
   │
   ▼
PREPARING
   │
   ▼
READY
   │
   ▼
COMPLETED

🪑 Reservation Workflow
Customer
   │
   ▼
View Tables
   │
   ▼
Select Table
   │
   ▼
Select Date & Time
   │
   ▼
Check Capacity & Availability
   │
   ▼
Create Reservation
   │
   ▼
CONFIRMED

🔒 Security
The application uses:
- JWT authentication
- Password hashing with bcrypt
- Role-based authorization
- Protected API routes
- Stripe webhook signature verification
- Environment variables for secrets
- Input validation using Pydantic
📊 Database Relationships
User
 │
 ├── Cart
 │     └── CartItem
 │            └── MenuItem
 │
 ├── Orders
 │     └── OrderItem
 │            └── MenuItem
 │
 └── Reservations
        └── RestaurantTable

Order
 │
 └── Payment

🧪 Testing Result
The backend currently passes all implemented automated tests:
=============================
16 passed, 1 warning
=============================

The warning is a dependency deprecation warning and does not indicate a failed test.
📌 Future Frontend
The frontend is planned using:
React
Vite
Tailwind CSS
React Router
Axios
React Toastify

Frontend will consume the FastAPI REST APIs.
👨‍💻 Development
Backend
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload

Tests
pytest -v tests/test_all.py
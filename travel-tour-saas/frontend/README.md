# Travel & Tour Operations SaaS

A full-stack multi-tenant Travel & Tour Operations SaaS platform built using FastAPI, React, MySQL, SQLAlchemy, Alembic, JWT authentication, Stripe payments, SMTP email, Cloudinary storage, Google Maps API and PDF generation.

The platform helps travel agencies manage organizations, users, customers, destinations, tour packages, itineraries, bookings, payments, vendors, booking services, travel documents and reviews from a single application.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [User Roles](#user-roles)
- [Project Structure](#project-structure)
- [Database Models](#database-models)
- [Backend Setup](#backend-setup)
- [MySQL Database Setup](#mysql-database-setup)
- [Environment Configuration](#environment-configuration)
- [Alembic Migration](#alembic-migration)
- [Run Backend](#run-backend)
- [API Documentation](#api-documentation)
- [Frontend Setup](#frontend-setup)
- [Run Frontend](#run-frontend)
- [Stripe Payment Integration](#stripe-payment-integration)
- [Stripe Webhook](#stripe-webhook)
- [Email Integration](#email-integration)
- [Cloudinary Integration](#cloudinary-integration)
- [Google Maps Integration](#google-maps-integration)
- [PDF Generation](#pdf-generation)
- [Booking Workflow](#booking-workflow)
- [Payment Workflow](#payment-workflow)
- [Cancellation and Refund](#cancellation-and-refund)
- [Review Management](#review-management)
- [Admin Analytics](#admin-analytics)
- [Security](#security)
- [Testing](#testing)
- [Complete Application Flow](#complete-application-flow)
- [Git Commands](#git-commands)
- [Environment Security](#environment-security)
- [Author](#author)

---

# Project Overview

The Travel & Tour Operations SaaS platform is designed for travel agencies to manage their complete travel operations.

The application provides role-based access for:

- Super Admin
- Agency Admin
- Travel Agent
- Customer
- Vendor

The platform supports organization-level data isolation and secure access to resources.

The complete workflow includes:

```text
Organization
      |
      v
Users
      |
      v
Customers
      |
      v
Destinations
      |
      v
Tour Packages
      |
      v
Itineraries
      |
      v
Bookings
      |
      v
Payments
      |
      v
Vendors / Booking Services
      |
      v
Travel Documents
      |
      v
Reviews
Key Features
Authentication
User registration
User login
JWT authentication
Password hashing
Role-based authorization
Protected routes
Organization-level authorization
Organization Management

Super Admin can:

Create organizations
View organizations
Manage organizations
Create Agency Admin users
User Management

The system supports:

Super Admin
Agency Admin
Travel Agent
Customer
Vendor

Agency Admin can manage users within their organization.

Customer Management

Agency Admin and Travel Agent can manage customers.

Customer information includes:

User
Organization
Phone
Country
Date of Birth
Destination Management

Destinations can be managed with:

Name
Country
Latitude
Longitude
Description

Operations:

Create destination
View destinations
Update destination
Delete destination
Tour Package Management

Tour packages include:

Title
Description
Destination
Price
Duration
Maximum capacity
Status

Operations:

Create tour
View tours
Update tour
Delete tour

Tour statuses include:

Draft
Published
Itinerary Management

The itinerary module supports:

Tour Days
Itinerary Activities
Activity location
Start time
End time
Activity description

Example:

Day 1
 |
 ├── Airport Pickup
 ├── Hotel Check-in
 └── City Tour

Day 2
 |
 ├── Breakfast
 ├── Sightseeing
 └── Dinner
Booking Management

The booking system supports:

Create booking
View bookings
Booking capacity validation
Concurrent booking protection
Total amount calculation
Paid amount calculation
Remaining balance calculation
Booking status management
Booking cancellation

Booking statuses:

Pending
Confirmed
Completed
Cancelled
Payment Management

Stripe is used for online payment processing.

Supported payment types:

Advance
Balance
Refund

Payment features:

Create PaymentIntent
Advance payment
Balance payment
Payment status tracking
Stripe PaymentIntent ID
Stripe webhook verification
Payment confirmation
Refund processing
Payment history
Remaining balance calculation

Payment statuses:

Pending
Paid
Refunded
Vendor Management

Agency Admin can manage vendors.

Vendor information:

Company Name
Contact Name
Email
Phone
Vendor Type
Booking Services

Booking services connect bookings with vendors.

Service information:

Booking
Vendor
Service Type
Service Date
Cost

Service statuses:

Pending
Confirmed
Completed
Cancelled

Vendors can view their assigned booking services and update service status.

Travel Documents

The platform supports travel document upload and management.

Examples:

Passport
Visa
Ticket
Other Travel Documents

Customers can view their own uploaded documents.

Agency Admin can upload documents for bookings.

PDF Documents

The system supports generating:

Booking Confirmation
Itinerary
Invoice
Voucher

These documents can be opened from the frontend.

Customer Reviews

Customers can submit reviews for completed tours.

Review information:

Customer
Tour Package
Rating
Comment
Created At

Business rules:

Only completed tours can be reviewed.
Duplicate reviews are prevented.
Customers can view their reviews.
Technology Stack
Backend
Python
FastAPI
SQLAlchemy
MySQL
PyMySQL
Alembic
Pydantic
JWT
Passlib
bcrypt
Stripe
SMTP
Cloudinary
ReportLab
HTTPX
Frontend
React
Vite
Tailwind CSS
React Router
Axios
React Hook Form
Stripe.js
React Stripe.js
Database
MySQL
External Services
Stripe
SMTP / Gmail
Cloudinary
Google Maps API
User Roles
1. Super Admin

Super Admin manages the overall SaaS platform.

Capabilities:

Organization management
Agency Admin creation
User management
Platform analytics
2. Agency Admin

Agency Admin manages the travel organization.

Capabilities:

User management
Customer management
Destination management
Tour management
Itinerary management
Booking management
Vendor management
Booking Service management
Document management
Review management
3. Travel Agent

Travel Agent can:

Manage customers
Browse tour packages
Create customer bookings
Manage booking status
Work with booking services
Recommend tour packages
4. Customer

Customer can:

Browse published tours
Create bookings
View bookings
Make payments
View payment history
View travel documents
View itinerary
Generate booking documents
Cancel eligible bookings
Submit reviews for completed tours
5. Vendor

Vendor can:

View assigned booking services
Confirm service availability
Update service status
Access assigned services
Project Structure
travel-tour-saas/
│
├── backend/
│   │
│   ├── app/
│   │   ├── main.py
│   │   │
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   └── deps.py
│   │   │
│   │   ├── db/
│   │   │   └── database.py
│   │   │
│   │   ├── models/
│   │   │   ├── organization.py
│   │   │   ├── user.py
│   │   │   ├── customer.py
│   │   │   ├── destination.py
│   │   │   ├── tour_package.py
│   │   │   ├── tour_day.py
│   │   │   ├── itinerary_activity.py
│   │   │   ├── booking.py
│   │   │   ├── payment.py
│   │   │   ├── vendor.py
│   │   │   ├── booking_service.py
│   │   │   ├── travel_document.py
│   │   │   └── review.py
│   │   │
│   │   ├── schemas/
│   │   │   ├── auth.py
│   │   │   ├── user.py
│   │   │   ├── organization.py
│   │   │   ├── customer.py
│   │   │   ├── destination.py
│   │   │   ├── tour_package.py
│   │   │   ├── itinerary.py
│   │   │   ├── booking.py
│   │   │   ├── payment.py
│   │   │   ├── vendor.py
│   │   │   ├── booking_service.py
│   │   │   ├── travel_document.py
│   │   │   └── review.py
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── organizations.py
│   │   │   ├── users.py
│   │   │   ├── customers.py
│   │   │   ├── destinations.py
│   │   │   ├── tours.py
│   │   │   ├── itineraries.py
│   │   │   ├── bookings.py
│   │   │   ├── payments.py
│   │   │   ├── vendors.py
│   │   │   ├── booking_services.py
│   │   │   ├── documents.py
│   │   │   ├── reviews.py
│   │   │   └── admin.py
│   │   │
│   │   └── services/
│   │       ├── email_service.py
│   │       ├── map_service.py
│   │       ├── pdf_service.py
│   │       └── storage_service.py
│   │
│   ├── alembic/
│   │   └── versions/
│   │
│   ├── tests/
│   │
│   ├── .env
│   ├── .env.example
│   ├── alembic.ini
│   ├── requirements.txt
│   └── README.md
│
├── frontend/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── superadmin/
│   │   │   ├── agency/
│   │   │   ├── agent/
│   │   │   ├── customer/
│   │   │   └── vendor/
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── ER-Diagram/
│
├── Architecture-Diagram/
│
└── README.md
Database Models

The application contains the following main models:

Organization
User
Customer
Destination
TourPackage
TourDay
ItineraryActivity
Booking
Payment
Vendor
BookingService
TravelDocument
Review

Main relationships:

Organization
    |
    ├── Users
    ├── Customers
    ├── Tours
    ├── Vendors
    └── Bookings

Destination
    |
    └── TourPackage
            |
            ├── TourDay
            │     |
            │     └── ItineraryActivity
            │
            └── Booking
                    |
                    ├── Payment
                    ├── BookingService
                    └── TravelDocument

TourPackage
    |
    └── Review
Backend Setup
Step 1: Clone Repository
git clone https://github.com/vv0617416-art/travel-tour-saas.git

Enter project:

cd travel-tour-saas
Step 2: Go to Backend
cd backend
Step 3: Create Virtual Environment
python -m venv venv

Activate on Windows PowerShell:

venv\Scripts\activate
Step 4: Install Dependencies
pip install -r requirements.txt
MySQL Database Setup

Create the database in MySQL:

CREATE DATABASE travel_tour_management;

Database connection:

mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/travel_tour_management
Environment Configuration

Create:

backend/.env

Example:

DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/travel_tour_management

SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=yourgmail@gmail.com
SMTP_PASSWORD=your_app_password
MAIL_FROM=yourgmail@gmail.com

GOOGLE_MAPS_API_KEY=your_google_maps_api_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

Use:

backend/.env.example

as the configuration reference.

Alembic Migration

Alembic is used for database migrations.

Run existing migrations:

alembic upgrade head

Create a new migration:

alembic revision --autogenerate -m "migration message"

Apply migration:

alembic upgrade head
Run Backend

From the backend folder:

uvicorn app.main:app --reload

Backend URL:

http://127.0.0.1:8000
API Documentation

FastAPI provides automatic API documentation.

Swagger UI
http://127.0.0.1:8000/docs
ReDoc
http://127.0.0.1:8000/redoc
API Modules

The backend provides the following main API modules:

/auth
/users
/customers
/organizations
/destinations
/tours
/itineraries
/bookings
/payments
/vendors
/booking-services
/documents
/reviews
/admin
Frontend Setup

Open another terminal.

Go to frontend:

cd travel-tour-saas/frontend

Install dependencies:

npm install
Frontend Environment

Create:

frontend/.env

Add the Stripe publishable key:

VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key

Only frontend-safe values should be placed here.

Never put Stripe secret keys in the frontend.

Run Frontend
npm run dev

Frontend URL:

http://localhost:5173
Frontend Pages
Super Admin
Dashboard
Organizations
Users
Agency Admin
Dashboard
Users
Customers
Destinations
Tours
Itineraries
Bookings
Vendors
Booking Services
Documents
Reviews
Travel Agent
Dashboard
Customers
Tours
Bookings
Booking Services
Customer
Dashboard
Tours
Bookings
Payments
Documents
Reviews
Vendor
Dashboard
Booking Services
Stripe Payment Integration

Stripe is integrated for advance, balance and refund payment processing.

The backend creates a Stripe PaymentIntent.

The frontend uses Stripe Payment Element to complete the payment.

Stripe Configuration

Backend:

STRIPE_SECRET_KEY=sk_test_your_secret_key

Frontend:

VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
Stripe Payment Flow
Customer
    |
    v
Select Booking
    |
    v
Enter Payment Amount
    |
    v
POST /payments/create
    |
    v
FastAPI Backend
    |
    v
Create Payment Database Record
    |
    v
Create Stripe PaymentIntent
    |
    v
Return client_secret
    |
    v
Stripe Payment Element
    |
    v
Customer Completes Payment
    |
    v
Stripe
    |
    v
Webhook
    |
    v
FastAPI /payments/webhook
    |
    v
Verify Webhook Signature
    |
    v
Update Payment Status
    |
    v
Payment = Paid
Stripe Webhook

The application uses Stripe Webhooks to confirm payment status securely.

The webhook endpoint is:

POST /payments/webhook

The webhook verifies the Stripe signature before processing the event.

Local Stripe Webhook Testing

Make sure the backend is running:

uvicorn app.main:app --reload

Open another terminal.

Login to Stripe CLI:

stripe login

Start webhook forwarding:

stripe listen --forward-to http://127.0.0.1:8000/payments/webhook

Stripe CLI will display a webhook signing secret:

whsec_XXXXXXXXXXXXXXXX

Add that value to:

STRIPE_WEBHOOK_SECRET=whsec_XXXXXXXXXXXXXXXX

Restart the backend after changing .env.

Webhook Testing Flow
Terminal 1
----------------------------
uvicorn app.main:app --reload


Terminal 2
----------------------------
stripe listen --forward-to http://127.0.0.1:8000/payments/webhook


Browser
----------------------------
Customer Login
      |
      v
Payments
      |
      v
Create Payment
      |
      v
Complete Stripe Payment
      |
      v
Stripe sends webhook
      |
      v
Backend receives webhook
      |
      v
Signature verification
      |
      v
Database payment status
      |
      v
Paid
Email Integration

SMTP is used for email communication.

The email service supports travel-related notifications such as:

Booking confirmation
Payment notification
Trip reminder
Cancellation notification
Itinerary notification
Balance reminder

SMTP configuration:

SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=yourgmail@gmail.com
SMTP_PASSWORD=your_app_password
MAIL_FROM=yourgmail@gmail.com

For Gmail, an App Password should be used instead of the normal account password.

Cloudinary Integration

Cloudinary is used for file storage.

Configuration:

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

Travel documents can be uploaded through the backend and stored using the configured storage service.

Google Maps Integration

Google Maps API configuration:

GOOGLE_MAPS_API_KEY=your_google_maps_api_key

The map service is used for destination location-related functionality.

PDF Generation

PDF generation is handled by the backend using ReportLab.

Supported documents:

Booking Confirmation
Itinerary
Invoice
Voucher

Example workflow:

Customer Booking
      |
      v
Booking Information
      |
      v
PDF Service
      |
      v
Generate PDF
      |
      v
Open / View PDF
Booking Workflow

The complete booking workflow is:

Customer / Travel Agent
        |
        v
Browse Published Tours
        |
        v
Select Tour
        |
        v
Create Booking
        |
        v
Check Tour Capacity
        |
        v
Create Booking
        |
        v
Calculate Total Amount
        |
        v
Make Advance Payment
        |
        v
Payment Confirmation
        |
        v
Booking Confirmed
Booking Validation

The backend validates:

Tour existence
Tour status
Available capacity
Booking quantity
Organization access
Customer ownership
Concurrent bookings
Payment information
Payment Workflow
Booking
   |
   v
Total Amount
   |
   v
Advance Payment
   |
   v
Remaining Balance
   |
   v
Balance Payment
   |
   v
Fully Paid

The system calculates:

Remaining Amount = Total Amount - Paid Amount
Cancellation and Refund

Eligible bookings can be cancelled.

Cancellation flow:

Booking
   |
   v
Cancellation Request
   |
   v
Validate Booking
   |
   v
Check Payment
   |
   v
Process Refund
   |
   v
Payment Status = Refunded
   |
   v
Booking Status = Cancelled
   |
   v
Restore Available Capacity
Booking Status Management

Allowed booking statuses:

Pending
Confirmed
Completed
Cancelled

Travel Agent can manage booking status according to authorization rules.

Review Management

Customer review flow:

Customer
    |
    v
Completed Booking
    |
    v
Submit Review
    |
    v
Rating + Comment
    |
    v
Review Stored

Review validation:

Booking must belong to the customer.
Tour must be completed.
Duplicate review is prevented.
Admin Analytics

The application provides administrative analytics.

Booking Statistics

Displays booking count by status.

Example:

Pending
Confirmed
Completed
Cancelled
Tour Statistics

Displays tour count by status.

Example:

Published
Draft
Payment Statistics

Displays payment amount by status.

Example:

Pending
Paid
Refunded
Security

The application implements:

JWT authentication
Password hashing
Role-based authorization
Protected API endpoints
Organization isolation
Customer ownership validation
Booking ownership validation
Document ownership validation
Stripe webhook signature verification
Environment-based secret management
Organization Isolation

The application follows organization-level data isolation.

Agency users can access data belonging to their own organization according to their role and permissions.

This prevents unauthorized access between different organizations.

Customer Access

Customers can access only their own authorized resources.

Examples:

Own Bookings
Own Payments
Own Documents
Own Reviews
Vendor Access

Vendors can access only their assigned booking services according to their role.

Testing

The backend can be tested using:

Swagger UI
Pytest
Stripe Test Mode
MySQL

Swagger:

http://127.0.0.1:8000/docs

Frontend:

http://localhost:5173
Complete Application Testing Flow

Use the following order for end-to-end testing:

1. Super Admin Login
        |
2. Create Organization
        |
3. Create Agency Admin
        |
4. Agency Admin Login
        |
5. Create Users
        |
6. Create Customer
        |
7. Create Destination
        |
8. Create Tour
        |
9. Create Tour Day
        |
10. Create Itinerary Activity
        |
11. Create Vendor
        |
12. Create Booking
        |
13. Create Booking Service
        |
14. Upload Travel Document
        |
15. Customer Login
        |
16. View Tour
        |
17. View Booking
        |
18. Create Stripe Payment
        |
19. Complete Stripe Payment
        |
20. Stripe Webhook Confirmation
        |
21. Payment Status = Paid
        |
22. Generate Booking Documents
        |
23. Complete Booking
        |
24. Submit Review
Backend Commands

Activate virtual environment:

venv\Scripts\activate

Run backend:

uvicorn app.main:app --reload

Create migration:

alembic revision --autogenerate -m "migration message"

Apply migration:

alembic upgrade head

Run tests:

pytest
Frontend Commands

Install dependencies:

npm install

Run development server:

npm run dev

Build application:

npm run build

Preview production build:

npm run preview
Git Commands

Initialize repository:

git init

Check status:

git status

Add files:

git add .

Commit changes:

git commit -m "Initial Travel and Tour SaaS project"

Add remote:

git remote add origin https://github.com/vv0617416-art/travel-tour-saas.git

Push:

git push -u origin main

For future changes:

git add .
git commit -m "Update project"
git push
GitHub Repository

Repository:

https://github.com/vv0617416-art/travel-tour-saas
Environment Security

The following files must not be committed:

backend/.env
frontend/.env

The .gitignore file is configured to exclude sensitive and local development files.

Use:

backend/.env.example

as the backend environment template.

Sensitive Values

Never expose the following values publicly:

DATABASE_PASSWORD
SECRET_KEY
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
SMTP_PASSWORD
CLOUDINARY_API_SECRET

Stripe secret keys must remain on the backend.

The frontend should use only:

VITE_STRIPE_PUBLISHABLE_KEY
Architecture
                       ┌──────────────────────┐
                       │     React + Vite      │
                       │    Tailwind CSS       │
                       └──────────┬───────────┘
                                  |
                                Axios
                                  |
                                  v
                       ┌──────────────────────┐
                       │       FastAPI        │
                       │      REST APIs       │
                       └──────────┬───────────┘
                                  |
                    ┌─────────────┼─────────────┐
                    |             |             |
                    v             v             v
              ┌──────────┐  ┌──────────┐  ┌────────────┐
              │SQLAlchemy│  │   JWT    │  │  Services  │
              │   ORM    │  │   Auth   │  │            │
              └────┬─────┘  └──────────┘  └─────┬──────┘
                   |                             |
                   v                    ┌────────┼─────────┐
              ┌──────────┐              |        |         |
              │  MySQL   │           Stripe    SMTP   Cloudinary
              └──────────┘
Database Architecture
SQLAlchemy Models
       |
       v
Alembic Migration
       |
       v
MySQL Database
External Integration Architecture
                 Travel Tour SaaS
                        |
        ┌───────────────┼────────────────┐
        |               |                |
        v               v                v
     Stripe           SMTP          Cloudinary
        |
        v
    Webhooks
        |
        v
     FastAPI
Main Application Modules
Authentication
Organization Management
User Management
Customer Management
Destination Management
Tour Package Management
Itinerary Management
Booking Management
Payment Management
Vendor Management
Booking Service Management
Travel Document Management
PDF Generation
Review Management
Admin Analytics
Project Objective

The main objective of this project is to provide a centralized Travel & Tour Operations SaaS platform where travel agencies can manage their complete business workflow.

The platform manages:

Organizations
Users
Customers
Destinations
Tour Packages
Itineraries
Bookings
Payments
Vendors
Booking Services
Travel Documents
Reviews

The system combines travel booking, payment processing, document management, vendor services and customer review functionality into a single full-stack SaaS application.

License

This project was developed as a Travel & Tour Operations SaaS application project.

Author

Travel & Tour Operations SaaS

Built with:

Python
FastAPI
React
MySQL
SQLAlchemy
Alembic
JWT
Stripe
SMTP
Cloudinary
Google Maps API
ReportLab
Tailwind CSS
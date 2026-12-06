# Insurance Policy & Claims Management SaaS

A full-stack Insurance Policy & Claims Management SaaS application built using FastAPI, MySQL, SQLAlchemy and React.

The system supports multiple user roles such as Super Admin, Company Admin, Agent, Customer and Surveyor.

---

## 1. Project Overview

This application helps insurance companies manage:

- Insurance companies
- Users
- Customers
- Agents
- Surveyors
- Insurance policy plans
- Customer policies
- Insurance claims
- Claim evidence
- Survey assignments
- Survey reports
- Claim review
- Settlements

The application follows role-based access control so that each user can access only the features assigned to their role.

---

# 2. Technology Stack

## Backend

- Python
- FastAPI
- SQLAlchemy
- MySQL
- Pydantic
- JWT Authentication
- Uvicorn
- Cloudinary

## Frontend

- React
- Vite
- JavaScript
- React Router
- Axios
- Lucide React
- CSS

---

# 3. User Roles

The application contains the following roles:

### Super Admin

Super Admin manages insurance companies.

Responsibilities:

- View insurance companies
- Create insurance companies
- Manage SaaS companies

---

### Company Admin

Company Admin manages the insurance company.

Responsibilities:

- View customers
- Manage users
- Manage policy plans
- View claims
- Assign claims to surveyors
- Review survey reports
- Manage settlements
- View company-level information

---

### Agent

Agent handles customers and insurance policy sales.

Responsibilities:

- View assigned customers
- View policy plans
- Sell insurance policies
- Manage renewals
- View customer claims

---

### Customer

Customer can purchase insurance policies and submit claims.

Responsibilities:

- View dashboard
- View purchased policies
- Purchase policy
- Submit insurance claim
- View submitted claims
- Upload/view identity documents

---

### Surveyor

Surveyor handles assigned insurance claims.

Responsibilities:

- View assigned claims
- View claim evidence
- Investigate claims
- Submit survey report
- Give recommendation
- View submitted reports

---

# 4. Application Workflow

The main insurance workflow is:

Customer
    |
    v
Purchase Policy
    |
    v
Submit Claim
    |
    v
Company Admin
    |
    v
Assign Surveyor
    |
    v
Surveyor
    |
    v
Review Claim Evidence
    |
    v
Submit Survey Report
    |
    v
Company Admin
    |
    v
Review Claim
    |
    v
Approve / Reject
    |
    v
Settlement
    |
    v
Claim Completed

---

# 5. Claim Workflow

## Step 1 - Customer Purchases Policy

Customer logs into the application.

Customer can view available policy plans and purchase a policy.

Example:

- Health Insurance
- Vehicle Insurance
- Life Insurance

---

## Step 2 - Customer Submits Claim

Customer opens:

My Claims

Customer selects a policy and enters:

- Policy ID
- Claim Reason
- Claim Amount

Example:

Claim Reason:

Hospitalization due to accidental injury

Claim Amount:

₹500000

The claim is submitted to the backend.

Initial claim status:

Submitted

---

## Step 3 - Company Admin Views Claim

Company Admin opens:

Claims

The admin can view:

- Claim ID
- Customer ID
- Claim Reason
- Claim Amount
- Status
- Submitted Date

---

## Step 4 - Company Admin Assigns Surveyor

Company Admin assigns the claim to a surveyor.

The system checks:

- Claim exists
- Customer belongs to the company
- Claim can be assigned
- Surveyor exists
- Surveyor belongs to the same company

After successful assignment:

Claim Status:

Survey Assigned

---

## Step 5 - Surveyor Receives Claim

The assigned surveyor logs in.

Surveyor Dashboard displays only claims assigned to that surveyor.

The surveyor can view:

- Claim ID
- Customer ID
- Claim Reason
- Claim Amount
- Status
- Submitted Date
- Claim Evidence

---

## Step 6 - Surveyor Reviews Evidence

The surveyor can open the claim evidence.

Evidence can be stored using Cloudinary.

Example:

Claim Evidence

Hospital documents, medical documents or other supporting documents can be reviewed by the surveyor.

---

## Step 7 - Surveyor Submits Survey Report

After reviewing the claim, the surveyor submits a survey report.

The surveyor provides:

- Claim ID
- Report URL
- Recommendation

Recommendation options:

- Approved
- Rejected

After submitting the report:

Claim Status:

Under Review

---

## Step 8 - Company Admin Reviews Survey Report

Company Admin can view the survey report for the claim.

The admin reviews:

- Claim information
- Surveyor
- Report
- Recommendation

The admin can then continue the claim review process.

---

## Step 9 - Claim Settlement

Approved claims can move to settlement.

The settlement process records the final claim settlement.

Final status can be:

Settled

Rejected claims can remain rejected without settlement.

---

# 6. Backend Structure

```text
backend/
│
├── app/
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── dependencies.py
│   │   └── security.py
│   │
│   ├── db/
│   │   └── database.py
│   │
│   ├── models/
│   │   ├── user.py
│   │   ├── company.py
│   │   ├── policy_plan.py
│   │   ├── customer_policy.py
│   │   ├── claim.py
│   │   └── survey_report.py
│   │
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── user.py
│   │   ├── claim.py
│   │   └── survey.py
│   │
│   ├── routes/
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── claims.py
│   │   ├── surveys.py
│   │   ├── policy_plans.py
│   │   └── settlements.py
│   │
│   └── main.py
│
├── .env
├── requirements.txt
└── README.md


frontend/
│
├── src/
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   └── Sidebar.jsx
│   │
│   ├── pages/
│   │   │
│   │   ├── Login.jsx
│   │   │
│   │   ├── super-admin/
│   │   │   └── Dashboard.jsx
│   │   │
│   │   ├── company-admin/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Users.jsx
│   │   │   ├── PolicyPlans.jsx
│   │   │   ├── Claims.jsx
│   │   │   ├── Surveys.jsx
│   │   │   └── Settlements.jsx
│   │   │
│   │   ├── agent/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Customers.jsx
│   │   │   ├── PolicyPlans.jsx
│   │   │   ├── SellPolicy.jsx
│   │   │   ├── Renewals.jsx
│   │   │   └── Claims.jsx
│   │   │
│   │   ├── customer/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── MyPolicies.jsx
│   │   │   ├── PurchasePolicy.jsx
│   │   │   ├── Claims.jsx
│   │   │   └── IdentityDocument.jsx
│   │   │
│   │   └── surveyor/
│   │       └── Dashboard.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── package.json
└── README.md
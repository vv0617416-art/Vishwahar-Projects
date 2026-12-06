# SmartLearn -- Backend README

## 1. Project Overview

SmartLearn is a role-based online learning platform built with **FastAPI
microservices**, **MySQL**, **SQLAlchemy**, and a central **API
Gateway**.

The backend is split into independent services. Each service has its own
MySQL database and environment configuration.

## 2. Backend Architecture

  Service                  Port Database
  ---------------------- ------ ----------------------------------
  Auth Service             8001 `smart_learning_auth_db`
  Course Service           8002 `smart_learning_course_db`
  Enrollment Service       8003 `smart_learning_enrollment_db`
  Assessment Service       8004 `smart_learning_assessment_db`
  Notification Service     8005 `smart_learning_notification_db`
  Analytics Service        8006 `smart_learning_analytics_db`
  API Gateway              8007 No service database

**API Gateway Swagger:** `http://127.0.0.1:8007/docs`

The frontend should send API requests through the API Gateway rather
than calling each microservice directly.

## 3. Technology Stack

-   Python
-   FastAPI
-   SQLAlchemy
-   MySQL
-   PyMySQL
-   Pydantic Settings
-   JWT authentication
-   Role-based access control (RBAC)
-   HTTP service-to-service communication
-   Gmail SMTP using `aiosmtplib`
-   FastAPI Swagger / OpenAPI

## 4. User Roles

-   **Admin** -- manages and monitors users, courses, enrollments,
    assessments, notifications, and analytics.
-   **Instructor** -- creates and manages their own courses and
    assessments.
-   **Student** -- explores published courses, enrolls, views learning
    content/assessments, submits assessments, and views notifications.

New user registration creates a Student account. Admin and Instructor
accounts should be provisioned according to the project's existing
admin/user management process.

## 5. Services and Responsibilities

### Auth Service -- Port 8001

Responsibilities: - User registration and login - Password
verification - JWT access-token generation - Current-user/profile
information - Role-based user access - Admin user listing and user
summary

Main gateway routes: - `/authservice/auth/register` -
`/authservice/auth/login` - `/authservice/auth/me` -
`/authservice/auth/profile` - `/authservice/auth/users/` -
`/authservice/auth/users/summary`

### Course Service -- Port 8002

Responsibilities: - Create, list, retrieve, update, publish, unpublish,
and delete courses - Restrict instructors to managing their own
courses - Allow students to browse published courses - Provide admin
course summary

Main gateway routes: - `/courseservice/courses/` -
`/courseservice/courses/{course_id}` -
`/courseservice/courses/{course_id}/publish` -
`/courseservice/courses/{course_id}/unpublish` -
`/courseservice/courses/summary`

### Enrollment Service -- Port 8003

Responsibilities: - Enroll students in courses - Show a student's own
enrollments - Provide admin enrollment listing and summary - Trigger
enrollment confirmation notification workflow

Main gateway routes: - `/enrollmentservice/enrollments/` -
`/enrollmentservice/enrollments/my` -
`/enrollmentservice/enrollments/{course_id}` -
`/enrollmentservice/enrollments/summary`

### Assessment Service -- Port 8004

Responsibilities: - Create assessments with questions and options -
Validate that the correct option belongs to the question's options -
List instructor-owned assessments and admin assessments - Allow enrolled
students to access eligible assessments - Validate assessment
availability window and enrollment - Accept student answers, calculate
scores, and prevent duplicate submissions

Main gateway routes: - `/assessmentservice/assessments/` -
`/assessmentservice/assessments/summary` -
`/assessmentservice/assessments/course/{course_id}` -
`/assessmentservice/assessments/{assessment_id}/submit`

Example submission body:

``` json
{
  "answers": [
    {
      "question_id": 1,
      "selected_option": "FastAPI"
    }
  ]
}
```

### Notification Service -- Port 8005

Responsibilities: - Store notifications - Send email notifications
through Gmail SMTP - Track notification delivery status - Provide
notification listing for authorized users/admin

Main gateway prefix: - `/notificationservice/notifications`

SMTP is configured using environment variables. The project has been
tested with Gmail SMTP over port `465` using TLS. Keep the Gmail App
Password private and use an app password rather than a normal account
password.

### Analytics Service -- Port 8006

Responsibilities: - Generate platform-level analytics - Aggregate user,
student, instructor, course, enrollment, assessment, submission, and
notification metrics - Provide admin analytics reports

Main gateway prefix: - `/analyticsservice/analytics`

## 6. Environment Configuration

Each microservice has its own `.env` file inside its service folder.

Example for Auth Service:

``` dotenv
DATABASE_URL=mysql+pymysql://root:YOUR_URL_ENCODED_PASSWORD@localhost:3306/smart_learning_auth_db
SECRET_KEY=YOUR_SHARED_JWT_SECRET
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

Use the matching database name for each service:

-   `smart_learning_auth_db`
-   `smart_learning_course_db`
-   `smart_learning_enrollment_db`
-   `smart_learning_assessment_db`
-   `smart_learning_notification_db`
-   `smart_learning_analytics_db`

Other services also require their existing settings, such as
`COURSE_SERVICE_URL`, `ENROLLMENT_SERVICE_URL`,
`INTERNAL_SERVICE_TOKEN`, or SMTP settings. Preserve those values in the
relevant service `.env` files.

**Security notes** - Never commit `.env` files, passwords, JWT secrets,
internal service tokens, or Gmail App Passwords. - Add `.env` to
`.gitignore`. - Use the same JWT signing secret across services that
validate the same tokens. - URL-encode special characters in database
passwords before placing them in a database URL. - Do not paste real
credentials into README files.

## 7. Database Setup

Create the six databases in MySQL:

``` sql
CREATE DATABASE smart_learning_auth_db;
CREATE DATABASE smart_learning_course_db;
CREATE DATABASE smart_learning_enrollment_db;
CREATE DATABASE smart_learning_assessment_db;
CREATE DATABASE smart_learning_notification_db;
CREATE DATABASE smart_learning_analytics_db;
```

Each service's SQLAlchemy engine reads `settings.DATABASE_URL`. The
connection test used for each service is:

``` powershell
python -c "from app.core.database import engine; from sqlalchemy import text; connection = engine.connect(); print('DATABASE:', connection.execute(text('SELECT DATABASE()')).scalar()); connection.close()"
```

A successful connection only confirms database connectivity. It does
**not** prove that tables exist or that old records have been migrated.

### Important: Existing Data Migration

The newly created service databases are separate databases. Existing
records from an earlier shared database do not automatically move into
them.

Before using the new databases with real project data: 1. Keep the old
database intact as a backup. 2. Identify which old tables belong to each
service. 3. Export/import each service's tables and records into its
matching database, if existing data must be preserved. 4. Verify table
counts and important records. 5. Start services only after confirming
schema creation and migration.

Do not drop the old database until migration and application testing are
complete.

## 8. Install Dependencies

Open a terminal in the backend project root and activate the project's
virtual environment:

``` powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies using the requirements file available in the
project. For example, if the backend root contains `requirements.txt`:

``` powershell
pip install -r requirements.txt
```

If dependencies are maintained separately for each service, install the
requirements for that service instead.

## 9. Run the Backend Services

Open a separate PowerShell terminal for each service. Run from that
service's directory with the virtual environment activated.

``` powershell
cd "C:\vishwa project 3\smart_learning_platform\auth_service"
uvicorn app.main:app --reload --port 8001
```

``` powershell
cd "C:\vishwa project 3\smart_learning_platform\course_service"
uvicorn app.main:app --reload --port 8002
```

``` powershell
cd "C:\vishwa project 3\smart_learning_platform\enrollment_service"
uvicorn app.main:app --reload --port 8003
```

``` powershell
cd "C:\vishwa project 3\smart_learning_platform\assessment_service"
uvicorn app.main:app --reload --port 8004
```

``` powershell
cd "C:\vishwa project 3\smart_learning_platform\notification_service"
uvicorn app.main:app --reload --port 8005
```

``` powershell
cd "C:\vishwa project 3\smart_learning_platform\analytics_service"
uvicorn app.main:app --reload --port 8006
```

Run the API Gateway in its own terminal using the gateway's actual
entry-point module and configured port `8007`. Confirm its entry point
in the gateway folder before starting it; do not assume it uses the same
module path as the microservices.

## 10. API Testing

Open the gateway Swagger UI:

`http://127.0.0.1:8007/docs`

Suggested test sequence: 1. Register or log in. 2. Copy the returned
access token. 3. Click **Authorize** in Swagger and enter the Bearer
token as required by the API configuration. 4. Test role-protected
endpoints using the appropriate Admin, Instructor, or Student account.
5. Create and publish a course as an Instructor. 6. Enroll a Student in
the published course. 7. Create an assessment as the course Instructor.
8. Submit the assessment as an enrolled Student during its availability
window. 9. Verify notification delivery status and analytics reports as
Admin.

## 11. Current Implementation Notes

The project has been exercised with: - User registration/login and JWT
authentication - Admin, Instructor, and Student role-based access -
Course creation and publishing - Student course enrollment - Assessment
creation and submission with score calculation - Notification records
and Gmail SMTP delivery test - Admin dashboards and analytics report
generation - API Gateway routing to the microservices

The six service-specific database URLs and direct MySQL connections have
been verified. Table creation and migration from any previous shared
database must be checked separately.

## 12. Troubleshooting

-   **Database connection error:** check MySQL is running, the database
    exists, and the service `.env` has the correct `DATABASE_URL`.
-   **Pydantic missing-setting error:** confirm the `.env` file is
    inside the correct service folder and contains all required
    settings.
-   **401 Unauthorized:** log in again and use a valid JWT token.
-   **403 Forbidden:** verify the logged-in user's role and resource
    ownership.
-   **404 from gateway:** verify the gateway prefix and the target
    service route.
-   **422 Validation Error:** compare the JSON body with the request
    schema shown in Swagger.
-   **Email Failed:** verify SMTP host, port, TLS mode, Gmail username,
    and App Password. Check the notification record's delivery status
    and logs.

------------------------------------------------------------------------

**Project:** SmartLearn Learning Platform\
**Backend:** FastAPI Microservices + MySQL + API Gateway



# SmartLearn -- Frontend README

## 1. Project Overview

SmartLearn is a role-based online learning platform frontend built with
**React**, **Vite**, and **Tailwind CSS**.

The frontend provides separate experiences for Admin, Instructor, and
Student users. It communicates with the backend through the central
FastAPI API Gateway.

## 2. Technology Stack

-   React
-   Vite
-   JavaScript
-   Tailwind CSS
-   Axios
-   React Router
-   lucide-react
-   FastAPI API Gateway

## 3. Application URLs

  Component                       URL
  ------------------------------- ------------------------------
  Frontend development server     `http://localhost:5173`
  Backend API Gateway             `http://127.0.0.1:8007`
  Gateway Swagger documentation   `http://127.0.0.1:8007/docs`

Start the backend services and API Gateway before testing frontend API
operations.

## 4. Main Features by Role

### Admin

The Admin area provides platform-wide management and monitoring:

-   Dashboard overview
-   User management
-   Course listing and management
-   Enrollment listing
-   Assessment listing
-   Notification monitoring
-   Analytics reports

### Instructor

The Instructor area supports course and assessment management:

-   Instructor dashboard
-   View own courses
-   Create courses
-   Manage/publish courses
-   Create assessments with questions and answer options
-   View own assessments

### Student

The Student area supports learning activities:

-   Student dashboard
-   Explore published courses
-   Enroll in courses
-   View own enrollments
-   View notifications
-   View available assessments
-   Submit assessment answers
-   View submission results/scores

## 5. Frontend Pages

The application includes role-specific pages/components for the main
workflows. The implemented page set includes:

### Admin pages

-   Admin Dashboard
-   Users
-   Courses
-   Enrollments
-   Assessments
-   Notifications
-   Analytics

### Instructor pages

-   Instructor Dashboard
-   My Courses
-   Create Course
-   Create Assessment

### Student pages

-   Student Dashboard
-   Explore Courses
-   My Enrollments
-   Assessments
-   Notifications

Authentication and shared application components include Login,
Register, protected routes, shared layout/sidebar navigation, and logout
handling.

Use the route definitions in the project's React Router configuration as
the source of truth for exact browser paths.

## 6. API Configuration

The frontend should use the API Gateway as its single backend entry
point.

Gateway base URL:

``` text
http://127.0.0.1:8007
```

The Axios instance is maintained in the frontend API layer (for example,
`src/api/axios.js`). Confirm the existing file's configuration before
changing it.

The frontend API modules call gateway paths such as:

``` text
/authservice/auth/...
/courseservice/courses/...
/enrollmentservice/enrollments/...
/assessmentservice/assessments/...
/notificationservice/notifications/...
/analyticsservice/analytics/...
```

Protected requests should include the logged-in user's JWT access token
in the Authorization header using the Bearer scheme. Keep token handling
centralized in the Axios configuration rather than repeating it in every
page.

## 7. Install Dependencies

Open PowerShell in the frontend folder:

``` powershell
cd "C:\vishwa project 3\smart_learning_platform\frontend"
```

Install packages:

``` powershell
npm install
```

If the frontend folder has a different name in the actual project, run
these commands from the folder containing `package.json`.

## 8. Run the Frontend

``` powershell
npm run dev
```

Open the Vite URL shown in the terminal, normally:

`http://localhost:5173`

## 9. Recommended Testing Workflow

1.  Start MySQL.
2.  Start the Auth, Course, Enrollment, Assessment, Notification, and
    Analytics services.
3.  Start the API Gateway on port `8007`.
4.  Open the frontend at `http://localhost:5173`.
5.  Log in with an account that has the required role.
6.  Test Admin, Instructor, and Student flows separately.
7.  Check browser developer tools and backend terminal logs if an API
    request fails.

Suggested end-to-end test: 1. Log in as Instructor. 2. Create a course
and publish it. 3. Log in as Student. 4. Explore and enroll in the
published course. 5. Confirm the enrollment appears in My Enrollments.
6. Check whether the enrollment notification was created and email
delivery status is successful. 7. Log in as Instructor and create an
assessment for the course. 8. Log in as the enrolled Student and submit
the assessment. 9. Log in as Admin and verify users, courses,
enrollments, assessments, notifications, and analytics.

## 10. Authentication and Role Protection

-   Login returns an access token and user information.
-   The frontend stores the authentication state using the project's
    existing auth/local-storage implementation.
-   Protected routes restrict access according to the user's role.
-   Logout clears the stored authentication state and returns the user
    to the login page.
-   A valid token does not grant every role's permissions; the backend
    also enforces RBAC.

Do not store passwords or backend secrets in frontend source code.
Anything bundled into a React application is visible to the browser
user.

## 11. Troubleshooting

-   **Frontend cannot reach backend:** confirm all backend services and
    the API Gateway are running.
-   **CORS error:** confirm the gateway CORS configuration permits
    `http://localhost:5173` and `http://127.0.0.1:5173`.
-   **401 Unauthorized:** log in again; the token may be missing or
    expired.
-   **403 Forbidden:** use an account with the required role.
-   **404 Not Found:** verify the gateway path prefix and API route.
-   **422 Unprocessable Content:** compare the submitted form data with
    the backend schema.
-   **Page not found after refresh:** verify React Router configuration
    and the development server.
-   **Stale login state:** log out and log in again; inspect the
    project's existing local-storage keys only when debugging.

## 12. Current Implementation Notes

The frontend workflows exercised during development include: - Login and
registration - Role-based navigation and protected pages - Admin
dashboard and management pages - Instructor course and assessment
workflows - Student course exploration and enrollment - Student
notifications - Assessment submission and score display - API
integration through the gateway

------------------------------------------------------------------------

**Project:** SmartLearn Learning Platform\
**Frontend:** React + Vite + Tailwind CSS

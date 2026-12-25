# EduManage — Student Management System

A full-stack student management portfolio project built using React, Java, Spring Boot, MySQL and JWT authentication.

## Features

- Admin and student role-based access
- Admin dashboard, student search, filtering, pagination and CRUD
- Student account registration, password reset and synchronized login email
- Daily attendance, academic marks and notices
- Student profile, attendance summary, results and notices
- Department overview derived from student records
- Administrator password change and sign-out

## Technology

Java 17+, Spring Boot, Spring Security, Spring Data JPA, MySQL, Maven Wrapper, React, Vite, Axios, React Router, Lucide icons and Recharts.

## Windows setup (PowerShell)

### 1. Preserve your existing work

Extract this archive into a **new folder** (for example `C:\Learn\Projects\edumanage-updated`). The archive contains a folder called `student-management`. Do not overwrite or delete your original project or MySQL data. Back up the database before using this version. This project uses the existing `student_management` schema; it does not contain your database contents.

Install Java 17+ (JDK), MySQL Server, Node.js and Git. Use a Node version supported by Vite and the included lockfile (Node 22 LTS recommended; recent Node 20 versions may also work).

### 2. MySQL

Use your existing database, or execute the following in MySQL Workbench for a fresh install:

```sql
CREATE DATABASE IF NOT EXISTS student_management;
```

For a portfolio/demo you can use your existing local MySQL account. For real deployment, use a dedicated database account with appropriate privileges. Do not commit any credentials.

### 3. Configure backend credentials

From the directory containing `pom.xml`:

```powershell
Copy-Item src\main\resources\application-local.properties.example src\main\resources\application-local.properties
code src\main\resources\application-local.properties
```

Fill in the private copy with your actual MySQL username and password, and a newly generated Base64 JWT signing secret. To generate a suitable random secret locally:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Copy the generated value into the private configuration. Do not share it. Existing sessions become invalid when the JWT secret changes, so sign in again. If there is already an administrator in your existing database, use the existing administrator login; the initializer will not overwrite that account. For a fresh database, fill in ADMIN_EMAIL and ADMIN_PASSWORD in the private configuration before startup.

The actual local configuration is ignored by Git. Verify before staging:

```powershell
git init
git check-ignore -v src/main/resources/application-local.properties
git check-ignore -v frontend/node_modules/
```

Alternatively, supply DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD as local environment variables and run without the local profile.

### 4. Run backend

From the folder containing `pom.xml`, in terminal 1:

```powershell
$env:SPRING_PROFILES_ACTIVE = "local"
.\mvnw.cmd spring-boot:run
```

The backend listens on port 8080 by default. Wait for startup to finish.

### 5. Run frontend

In terminal 2, from the same project folder:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The Vite development proxy forwards /api to localhost:8080, so you don't need to edit IP addresses. For a different backend, copy `.env.example` to `.env.local`, configure VITE_API_BASE_URL to the full API root (including /api), and configure backend CORS_ORIGINS for the actual frontend origin.

### 6. Build and test

With credentials configured and MySQL running, use:

```powershell
# Backend (project root, local profile active)
.\mvnw.cmd clean test
.\mvnw.cmd package
# Frontend
cd frontend
npm run build
```

The included Spring Boot context test uses the configured database. Use a separate test/demo database if you do not want startup/schema updates to affect your existing data.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/login | Public |
| POST | /api/admin/students | Admin |
| GET | /api/students | Admin |
| GET, PUT, DELETE | /api/students/{id} | Admin |
| GET, POST | /api/admin/attendance | Admin |
| GET, POST | /api/admin/marks | Admin |
| GET, POST | /api/admin/notices | Admin |
| DELETE | /api/admin/notices/{id} | Admin |
| PUT | /api/admin/settings/password | Admin |
| GET | /api/student/me | Student |
| GET | /api/student/attendance | Student |
| GET | /api/student/marks | Student |
| GET | /api/student/notices | Student |

Protected requests use a Bearer JWT. The frontend only provides navigation restrictions; the backend enforces roles. Passwords are hashed with BCrypt. Record creation now uses /api/admin/students rather than the old record-only POST /api/students.

## Verification checklist (use demo data only)

1. Admin logs in and dashboard loads.
2. Add a new demo student with a password; sign out and log in with that student's credentials.
3. Confirm student cannot access admin endpoints.
4. Edit the student's department, semester and email; verify the new login email works.
5. Edit an older record without a login and set a password to create its account.
6. Mark attendance, enter marks and publish a notice; verify them in the student dashboard.
7. Reset a demo student's password and verify the new password.
8. Delete a disposable demo student; confirm the related account, marks and attendance are removed. This is permanent.
9. Open Departments and check counts. Use Settings to change the admin password and sign in again.
10. Run backend tests and frontend build.

## GitHub

Do not proceed until the local tests pass. Check the ignored paths, then:

```powershell
git status
git add --dry-run .
git add .
git diff --cached --stat
git status
git commit -m "Complete EduManage student management system"
```

Create an empty GitHub repository and use the remote commands supplied by GitHub. Never commit database exports containing real student data, passwords, JWT secrets, node_modules, or target.

## Known limitations

- This is a portfolio application, not production-ready school software. It stores the JWT in browser localStorage, and issued tokens are valid until expiry unless the signing key is rotated or their login email/account is removed. Password changes sign out the current browser, not every active session.
- Departments are generated from student records and are not separate managed entities.
- Hibernate updates the schema for development; production deployments need migration management, HTTPS, a dedicated DB account, stronger session controls and additional security testing.
- The source was compiled against the runtime dependencies found in the submitted archive using the Java 21 compiler with Java 17 source/target flags. No fresh Maven run, MySQL integration test or frontend build was completed in the editing environment. Run the checklist on your local computer.

## Live Demo

[Launch EduManage](https://antsy-applicant-unloader.ngrok-free.dev)

Explore the Student Management System through an
interactive live demonstration.

**Demo student email:** student@edumanage.example

**Password:** Available on request.

**Note:** The live demo is hosted locally using ngrok
and is available when the host machine is running.

## Application Screenshots

### Login Page
![Login Page](docs/screenshots/login.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Student Management
![Student Management](docs/screenshots/student-management.png)

### Student Dashboard
![Student Dashboard](docs/screenshots/student-dashboard.png)
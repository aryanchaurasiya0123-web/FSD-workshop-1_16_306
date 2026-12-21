# HRMS REST API Documentation

Base URL: `http://localhost:5000/api`  
All protected endpoints require header: `Authorization: Bearer <JWT_TOKEN>`

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Public employee registration
- `POST /api/auth/login` — User login, returns `{ token, user }`
- `GET /api/auth/me` — Get current authenticated user (Protected)
- `POST /api/auth/forgot-password` — Generate password reset token
- `POST /api/auth/reset-password` — Reset password using token

## Employees (`/api/employees`)
- `GET /api/employees` — List employees with `search`, `department`, `status` query filters (`Admin`, `Manager`)
- `GET /api/employees/:id` — Get employee profile
- `POST /api/employees` — Create employee + user account (`Admin`)
- `PUT /api/employees/:id` — Update employee (`Admin`)
- `DELETE /api/employees/:id` — Delete employee (`Admin`)

## Departments (`/api/departments`)
- `GET /api/departments` — List all departments with employee counts
- `GET /api/departments/:id/employees` — List employees in a department
- `POST /api/departments` — Create department (`Admin`)
- `PUT /api/departments/:id` — Update department (`Admin`)
- `DELETE /api/departments/:id` — Delete empty department (`Admin`)

## Attendance (`/api/attendance`)
- `GET /api/attendance` — Get attendance history (`month`, `year` filters)
- `GET /api/attendance/report` — Monthly attendance summary report
- `POST /api/attendance/checkin` — Record daily check-in
- `POST /api/attendance/checkout` — Record check-out & compute working hours

## Leaves (`/api/leaves`)
- `GET /api/leaves` — List leave requests (own for Employee, team for Manager, all for Admin)
- `POST /api/leaves` — Apply for leave (`Casual`, `Sick`, `Earned`)
- `PUT /api/leaves/:id/status` — Approve or reject leave (`Admin`, `Manager`)

## Payroll (`/api/payroll`)
- `GET /api/payroll` — View payroll records (`month`, `year` filters)
- `POST /api/payroll` — Create or update individual payroll (`Admin`)
- `POST /api/payroll/generate` — Generate monthly payroll for all active employees (`Admin`)

## Dashboard & Notifications
- `GET /api/dashboard/stats` — KPI counts, department headcount, and attendance trends
- `GET /api/notifications` — List recent notifications for the current user
- `PUT /api/notifications/:id/read` — Mark notification as read
- `PUT /api/notifications/read-all` — Mark all notifications as read

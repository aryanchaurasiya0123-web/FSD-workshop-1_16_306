# HRMS — Human Resource Management System (MERN Stack)

A full-stack Human Resource Management System built with **MongoDB, Express.js, React.js, and Node.js**.

## Features

- **Authentication & RBAC**: JWT authentication, `bcryptjs` password hashing, Forgot/Reset Password, and 3 roles (`Admin`, `Manager`, `Employee`).
- **Employee Management**: Full CRUD, search & filter by department/status, active/inactive status, and role assignment.
- **Department Management**: Create/update/delete departments, assign department managers, and view department rosters.
- **Attendance Management**: Daily check-in/check-out, automatic working-hours calculation, attendance history, and monthly attendance reports.
- **Leave Management**: Apply for `Casual`, `Sick`, or `Earned` leave, automatic balance tracking, and Manager/Admin approval workflow.
- **Payroll Management**: Salary computation (basic + allowances - deductions), bulk monthly payroll runs, and printable/PDF salary slips.
- **Dashboard & Analytics**: KPI cards, Chart.js attendance trend and department headcount charts, and in-app notifications.

## Setup & Running Locally

### 1. Backend (`server/`)
```bash
cd server
npm install
# Configure server/.env (MONGO_URI, JWT_SECRET, PORT)
npm run seed   # Seeds departments, employees, attendance, leaves, payroll, and demo users
npm run dev    # Starts Express API on http://localhost:5000
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev    # Starts Vite React app on http://localhost:5173
```

### Demo Accounts (Password: `Password123!`)
| Role | Email |
| --- | --- |
| Admin / HR | `admin@hrms.com` |
| Manager | `manager@hrms.com` |
| Employee | `employee@hrms.com` |

## Documentation
- [Database Schema & ER Diagram](docs/DATABASE_SCHEMA.md)
- [REST API Documentation](docs/API.md)

# Database Schema & ER Diagram

## Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o| EMPLOYEE : "links to"
    DEPARTMENT ||--o{ EMPLOYEE : "contains"
    EMPLOYEE ||--o| DEPARTMENT : "manages"
    EMPLOYEE ||--o{ ATTENDANCE : "logs"
    EMPLOYEE ||--o{ LEAVE : "applies"
    USER ||--o{ LEAVE : "reviews"
    EMPLOYEE ||--o{ PAYROLL : "receives"
    USER ||--o{ NOTIFICATION : "receives"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role "Admin | Manager | Employee"
        string status "Active | Inactive"
        ObjectId employee FK
    }

    DEPARTMENT {
        ObjectId _id PK
        string name UK
        string code UK
        string description
        ObjectId manager FK
    }

    EMPLOYEE {
        ObjectId _id PK
        string employeeId UK
        string name
        string email UK
        string phone
        ObjectId department FK
        string designation
        date joiningDate
        object salary
        object leaveBalance
        string status "Active | Inactive"
    }

    ATTENDANCE {
        ObjectId _id PK
        ObjectId employee FK
        string date "YYYY-MM-DD"
        date checkIn
        date checkOut
        number workingHours
        string status "Present | Half-Day | Absent | Late"
    }

    LEAVE {
        ObjectId _id PK
        ObjectId employee FK
        string leaveType "Casual | Sick | Earned"
        date startDate
        date endDate
        number days
        string reason
        string status "Pending | Approved | Rejected"
        ObjectId reviewedBy FK
    }

    PAYROLL {
        ObjectId _id PK
        ObjectId employee FK
        number month
        number year
        number basicSalary
        number allowances
        number deductions
        number netPay
        string paymentStatus "Pending | Paid"
    }

    NOTIFICATION {
        ObjectId _id PK
        ObjectId recipient FK
        string message
        string type "Leave | Payroll | Attendance | System"
        boolean isRead
    }
```

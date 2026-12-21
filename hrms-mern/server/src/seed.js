import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Department from './models/Department.js';
import Employee from './models/Employee.js';
import Attendance from './models/Attendance.js';
import Leave from './models/Leave.js';
import Payroll from './models/Payroll.js';
import Notification from './models/Notification.js';

export const seedDatabase = async () => {
  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Employee.deleteMany({}),
    Attendance.deleteMany({}),
    Leave.deleteMany({}),
    Payroll.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const departments = await Department.insertMany([
    { name: 'Information Technology', code: 'IT', description: 'Software engineering, DevOps, and IT infrastructure.' },
    { name: 'Human Resources', code: 'HR', description: 'Talent acquisition, employee relations, and payroll.' },
    { name: 'Finance', code: 'FIN', description: 'Accounting, budgeting, and financial operations.' },
    { name: 'Marketing', code: 'MKT', description: 'Brand strategy, digital campaigns, and growth.' },
  ]);

  const [itDept, hrDept, finDept, mktDept] = departments;

  const employees = await Employee.insertMany([
    {
      employeeId: 'EMP100',
      name: 'Ananya Verma',
      email: 'admin@hrms.com',
      phone: '9876543200',
      department: hrDept._id,
      designation: 'HR Director',
      joiningDate: new Date('2024-03-15'),
      salary: { basic: 70000, allowances: 15000, deductions: 5000 },
      status: 'Active',
      address: 'Bengaluru, India',
    },
    {
      employeeId: 'EMP101',
      name: 'Rahul Sharma',
      email: 'manager@hrms.com',
      phone: '9876543210',
      department: itDept._id,
      designation: 'Engineering Manager',
      joiningDate: new Date('2025-01-10'),
      salary: { basic: 65000, allowances: 12000, deductions: 4500 },
      status: 'Active',
      address: 'Pune, India',
    },
    {
      employeeId: 'EMP102',
      name: 'Priya Nair',
      email: 'employee@hrms.com',
      phone: '9876543211',
      department: itDept._id,
      designation: 'Software Developer',
      joiningDate: new Date('2025-06-01'),
      salary: { basic: 45000, allowances: 8000, deductions: 3000 },
      status: 'Active',
      address: 'Hyderabad, India',
    },
    {
      employeeId: 'EMP103',
      name: 'Karan Mehta',
      email: 'karan@hrms.com',
      phone: '9876543212',
      department: finDept._id,
      designation: 'Financial Analyst',
      joiningDate: new Date('2025-08-20'),
      salary: { basic: 42000, allowances: 7000, deductions: 2500 },
      status: 'Active',
      address: 'Mumbai, India',
    },
    {
      employeeId: 'EMP104',
      name: 'Sneha Kapoor',
      email: 'sneha@hrms.com',
      phone: '9876543213',
      department: mktDept._id,
      designation: 'Marketing Lead',
      joiningDate: new Date('2025-09-12'),
      salary: { basic: 48000, allowances: 9000, deductions: 3200 },
      status: 'Active',
      address: 'Delhi, India',
    },
  ]);

  const [adminEmp, managerEmp, devEmp, finEmp, mktEmp] = employees;

  await Department.findByIdAndUpdate(hrDept._id, { manager: adminEmp._id });
  await Department.findByIdAndUpdate(itDept._id, { manager: managerEmp._id });
  await Department.findByIdAndUpdate(finDept._id, { manager: finEmp._id });
  await Department.findByIdAndUpdate(mktDept._id, { manager: mktEmp._id });

  const users = await User.create([
    { name: adminEmp.name, email: adminEmp.email, password: 'Password123!', role: 'Admin', employee: adminEmp._id },
    { name: managerEmp.name, email: managerEmp.email, password: 'Password123!', role: 'Manager', employee: managerEmp._id },
    { name: devEmp.name, email: devEmp.email, password: 'Password123!', role: 'Employee', employee: devEmp._id },
    { name: finEmp.name, email: finEmp.email, password: 'Password123!', role: 'Employee', employee: finEmp._id },
    { name: mktEmp.name, email: mktEmp.email, password: 'Password123!', role: 'Employee', employee: mktEmp._id },
  ]);

  await Promise.all(
    users.map((u, idx) => Employee.findByIdAndUpdate(employees[idx]._id, { user: u._id }))
  );

  // Seed recent attendance records
  const today = new Date();
  const formatDate = (d) => d.toISOString().split('T')[0];
  const attendanceDocs = [];
  for (let i = 1; i <= 5; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = formatDate(d);
    for (const emp of [adminEmp, managerEmp, devEmp, finEmp]) {
      const checkIn = new Date(`${dateStr}T09:00:00`);
      const checkOut = new Date(`${dateStr}T17:30:00`);
      attendanceDocs.push({
        employee: emp._id,
        date: dateStr,
        checkIn,
        checkOut,
        workingHours: 8.5,
        status: 'Present',
      });
    }
  }
  await Attendance.insertMany(attendanceDocs);

  // Seed sample leaves
  await Leave.insertMany([
    {
      employee: devEmp._id,
      leaveType: 'Casual',
      startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3),
      endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4),
      days: 2,
      reason: 'Family function out of town',
      status: 'Pending',
    },
    {
      employee: finEmp._id,
      leaveType: 'Sick',
      startDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 4),
      endDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 4),
      days: 1,
      reason: 'Seasonal fever and rest',
      status: 'Approved',
      reviewedBy: users[0]._id,
      reviewComment: 'Get well soon',
      reviewedAt: new Date(),
    },
  ]);

  // Seed sample payroll for current month
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();
  await Payroll.insertMany(
    employees.map((emp) => ({
      employee: emp._id,
      month: currentMonth,
      year: currentYear,
      basicSalary: emp.salary.basic,
      allowances: emp.salary.allowances,
      deductions: emp.salary.deductions,
      netPay: emp.salary.basic + emp.salary.allowances - emp.salary.deductions,
      paymentStatus: 'Paid',
    }))
  );

  await Notification.insertMany([
    {
      recipient: users[1]._id,
      message: `${devEmp.name} applied for 2 days of Casual leave.`,
      type: 'Leave',
    },
    {
      recipient: users[2]._id,
      message: `Your salary slip for ${currentMonth}/${currentYear} has been generated.`,
      type: 'Payroll',
    },
  ]);
};

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  connectDB()
    .then(seedDatabase)
    .then(() => {
      console.log('Seed completed successfully.');
      console.log('Demo accounts (password: Password123!):');
      console.log('  Admin:    admin@hrms.com');
      console.log('  Manager:  manager@hrms.com');
      console.log('  Employee: employee@hrms.com');
      return mongoose.disconnect();
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

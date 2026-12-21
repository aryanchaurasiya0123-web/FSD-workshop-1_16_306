import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import Attendance from '../models/Attendance.js';
import Leave from '../models/Leave.js';
import Payroll from '../models/Payroll.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [
      totalEmployees,
      activeEmployees,
      totalDepartments,
      presentToday,
      pendingLeaves,
      departmentStats,
      monthlyPayrollAgg,
      recentAttendanceAgg,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'Active' }),
      Department.countDocuments(),
      Attendance.countDocuments({ date: today }),
      Leave.countDocuments({ status: 'Pending' }),
      Employee.aggregate([
        { $match: { department: { $ne: null } } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'departments',
            localField: '_id',
            foreignField: '_id',
            as: 'dept',
          },
        },
        { $unwind: '$dept' },
        { $project: { _id: 0, name: '$dept.name', code: '$dept.code', count: 1 } },
      ]),
      Payroll.aggregate([
        { $match: { month: currentMonth, year: currentYear } },
        {
          $group: {
            _id: null,
            totalNetPay: { $sum: '$netPay' },
            count: { $sum: 1 },
          },
        },
      ]),
      Attendance.aggregate([
        {
          $group: {
            _id: '$date',
            presentCount: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 7 },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const absentToday = Math.max(0, activeEmployees - presentToday);
    const monthlyPayrollTotal = monthlyPayrollAgg[0]?.totalNetPay || 0;

    res.json({
      stats: {
        totalEmployees,
        activeEmployees,
        totalDepartments,
        presentToday,
        absentToday,
        pendingLeaves,
        monthlyPayrollTotal,
        currentMonth,
        currentYear,
      },
      departmentStats,
      attendanceTrend: recentAttendanceAgg.map((d) => ({
        date: d._id,
        present: d.presentCount,
        absent: Math.max(0, activeEmployees - d.presentCount),
      })),
    });
  } catch (error) {
    next(error);
  }
};

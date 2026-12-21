import Payroll from '../models/Payroll.js';
import Employee from '../models/Employee.js';
import Notification from '../models/Notification.js';

export const getPayrolls = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const filter = {};

    if (req.user.role === 'Employee') {
      filter.employee = req.user.employee?._id;
    } else if (req.user.role === 'Manager' && req.user.employee?.department) {
      const deptEmps = await Employee.find({ department: req.user.employee.department }).select('_id');
      filter.employee = { $in: deptEmps.map((e) => e._id) };
    }

    if (month) filter.month = Number(month);
    if (year) filter.year = Number(year);

    const payrolls = await Payroll.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId name email designation department joiningDate',
        populate: { path: 'department', select: 'name code' },
      })
      .sort({ year: -1, month: -1, createdAt: -1 });

    res.json({ payrolls });
  } catch (error) {
    next(error);
  }
};

export const createOrUpdatePayroll = async (req, res, next) => {
  try {
    const { employeeId, month, year, basicSalary, allowances = 0, deductions = 0, paymentStatus = 'Paid' } = req.body;

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const basic = Number(basicSalary ?? employee.salary.basic);
    const allow = Number(allowances ?? employee.salary.allowances);
    const deduct = Number(deductions ?? employee.salary.deductions);
    const netPay = Math.max(0, basic + allow - deduct);

    const payroll = await Payroll.findOneAndUpdate(
      { employee: employee._id, month: Number(month), year: Number(year) },
      {
        basicSalary: basic,
        allowances: allow,
        deductions: deduct,
        netPay,
        paymentStatus,
        paidAt: paymentStatus === 'Paid' ? new Date() : null,
      },
      { upsert: true, new: true, runValidators: true }
    ).populate({
      path: 'employee',
      select: 'employeeId name email designation department',
      populate: { path: 'department', select: 'name code' },
    });

    if (employee.user) {
      await Notification.create({
        recipient: employee.user,
        message: `Salary slip for ${month}/${year} (Net Pay: ₹${netPay.toLocaleString()}) is now available.`,
        type: 'Payroll',
      });
    }

    res.status(201).json({ payroll });
  } catch (error) {
    next(error);
  }
};

export const generateMonthlyPayroll = async (req, res, next) => {
  try {
    const now = new Date();
    const month = Number(req.body.month) || now.getMonth() + 1;
    const year = Number(req.body.year) || now.getFullYear();

    const activeEmployees = await Employee.find({ status: 'Active' });
    const results = [];

    for (const emp of activeEmployees) {
      const basic = emp.salary?.basic ?? 30000;
      const allow = emp.salary?.allowances ?? 0;
      const deduct = emp.salary?.deductions ?? 0;
      const netPay = Math.max(0, basic + allow - deduct);

      const record = await Payroll.findOneAndUpdate(
        { employee: emp._id, month, year },
        {
          basicSalary: basic,
          allowances: allow,
          deductions: deduct,
          netPay,
          paymentStatus: 'Paid',
          paidAt: new Date(),
        },
        { upsert: true, new: true }
      );
      results.push(record);
    }

    res.status(201).json({
      message: `Generated payroll for ${results.length} active employees for ${month}/${year}`,
      count: results.length,
    });
  } catch (error) {
    next(error);
  }
};

import Leave from '../models/Leave.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

export const applyLeave = async (req, res, next) => {
  try {
    const employeeId = req.user.employee?._id;
    if (!employeeId) {
      return res.status(400).json({ message: 'No employee profile linked to your account' });
    }

    const { leaveType, startDate, endDate, reason } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return res.status(400).json({ message: 'Invalid leave date range' });
    }

    const days = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
    const employee = await Employee.findById(employeeId);
    const available = employee.leaveBalance?.[leaveType] ?? 0;
    if (available < days) {
      return res.status(400).json({
        message: `Insufficient ${leaveType} leave balance (${available} days remaining)`,
      });
    }

    const leave = await Leave.create({
      employee: employeeId,
      leaveType,
      startDate: start,
      endDate: end,
      days,
      reason,
    });

    // Notify Admins and Managers
    const reviewers = await User.find({ role: { $in: ['Admin', 'Manager'] }, status: 'Active' }).select('_id');
    if (reviewers.length > 0) {
      await Notification.insertMany(
        reviewers.map((u) => ({
          recipient: u._id,
          message: `${employee.name} applied for ${days} day(s) of ${leaveType} leave.`,
          type: 'Leave',
        }))
      );
    }

    const populated = await Leave.findById(leave._id).populate(
      'employee',
      'employeeId name designation'
    );
    res.status(201).json({ leave: populated });
  } catch (error) {
    next(error);
  }
};

export const getLeaves = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (req.user.role === 'Employee') {
      filter.employee = req.user.employee?._id;
    } else if (req.user.role === 'Manager' && req.user.employee?.department) {
      const deptEmps = await Employee.find({ department: req.user.employee.department }).select('_id');
      filter.employee = { $in: deptEmps.map((e) => e._id) };
    }

    if (status) {
      filter.status = status;
    }

    const leaves = await Leave.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId name designation department leaveBalance',
        populate: { path: 'department', select: 'name code' },
      })
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({ leaves });
  } catch (error) {
    next(error);
  }
};

export const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status, reviewComment = '' } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected' });
    }

    const leave = await Leave.findById(req.params.id).populate('employee');
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }
    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: `Leave request is already ${leave.status}` });
    }

    if (status === 'Approved') {
      const employee = await Employee.findById(leave.employee._id);
      const currentBalance = employee.leaveBalance?.[leave.leaveType] ?? 0;
      if (currentBalance < leave.days) {
        return res.status(400).json({ message: 'Employee has insufficient leave balance' });
      }
      employee.leaveBalance[leave.leaveType] = currentBalance - leave.days;
      await employee.save();
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    leave.reviewComment = reviewComment;
    leave.reviewedAt = new Date();
    await leave.save();

    if (leave.employee?.user) {
      await Notification.create({
        recipient: leave.employee.user,
        message: `Your ${leave.leaveType} leave request (${leave.days} day(s)) was ${status.toLowerCase()}.`,
        type: 'Leave',
      });
    }

    const updated = await Leave.findById(leave._id)
      .populate('employee', 'employeeId name designation leaveBalance')
      .populate('reviewedBy', 'name role');

    res.json({ leave: updated });
  } catch (error) {
    next(error);
  }
};

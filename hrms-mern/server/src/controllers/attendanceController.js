import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';

const getTodayStr = () => new Date().toISOString().split('T')[0];

export const checkIn = async (req, res, next) => {
  try {
    const employeeId = req.user.employee?._id;
    if (!employeeId) {
      return res.status(400).json({ message: 'No employee profile linked to your account' });
    }

    const today = getTodayStr();
    const existing = await Attendance.findOne({ employee: employeeId, date: today });
    if (existing) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const now = new Date();
    const isLate = now.getHours() >= 10; // After 10:00 AM marked as Late

    const record = await Attendance.create({
      employee: employeeId,
      date: today,
      checkIn: now,
      status: isLate ? 'Late' : 'Present',
      notes: req.body.notes || '',
    });

    const populated = await Attendance.findById(record._id).populate(
      'employee',
      'employeeId name designation'
    );
    res.status(201).json({ attendance: populated });
  } catch (error) {
    next(error);
  }
};

export const checkOut = async (req, res, next) => {
  try {
    const employeeId = req.user.employee?._id;
    if (!employeeId) {
      return res.status(400).json({ message: 'No employee profile linked to your account' });
    }

    const today = getTodayStr();
    const record = await Attendance.findOne({ employee: employeeId, date: today });
    if (!record) {
      return res.status(400).json({ message: 'You have not checked in today' });
    }
    if (record.checkOut) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    const now = new Date();
    const diffMs = now.getTime() - record.checkIn.getTime();
    const hours = Math.max(0, Number((diffMs / (1000 * 60 * 60)).toFixed(2)));

    record.checkOut = now;
    record.workingHours = hours;
    if (hours < 4) {
      record.status = 'Half-Day';
    }
    await record.save();

    const populated = await Attendance.findById(record._id).populate(
      'employee',
      'employeeId name designation'
    );
    res.json({ attendance: populated });
  } catch (error) {
    next(error);
  }
};

export const getAttendance = async (req, res, next) => {
  try {
    const { month, year, employeeId } = req.query;
    const filter = {};

    if (req.user.role === 'Employee') {
      filter.employee = req.user.employee?._id;
    } else if (req.user.role === 'Manager' && req.user.employee?.department) {
      const deptEmps = await Employee.find({ department: req.user.employee.department }).select('_id');
      filter.employee = { $in: deptEmps.map((e) => e._id) };
    } else if (employeeId) {
      filter.employee = employeeId;
    }

    if (month && year) {
      const mm = String(month).padStart(2, '0');
      filter.date = { $regex: `^${year}-${mm}` };
    }

    const records = await Attendance.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId name designation department',
        populate: { path: 'department', select: 'name code' },
      })
      .sort({ date: -1, checkIn: -1 });

    res.json({ attendance: records });
  } catch (error) {
    next(error);
  }
};

export const getMonthlyReport = async (req, res, next) => {
  try {
    const now = new Date();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const year = Number(req.query.year) || now.getFullYear();
    const mm = String(month).padStart(2, '0');

    const matchStage = { date: { $regex: `^${year}-${mm}` } };
    if (req.user.role === 'Employee' && req.user.employee?._id) {
      matchStage.employee = req.user.employee._id;
    }

    const summary = await Attendance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$employee',
          totalDays: { $sum: 1 },
          presentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] },
          },
          lateDays: {
            $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] },
          },
          halfDays: {
            $sum: { $cond: [{ $eq: ['$status', 'Half-Day'] }, 1, 0] },
          },
          totalHours: { $sum: '$workingHours' },
        },
      },
      {
        $lookup: {
          from: 'employees',
          localField: '_id',
          foreignField: '_id',
          as: 'employee',
        },
      },
      { $unwind: '$employee' },
      {
        $project: {
          _id: 0,
          employeeId: '$employee.employeeId',
          name: '$employee.name',
          designation: '$employee.designation',
          totalDays: 1,
          presentDays: 1,
          lateDays: 1,
          halfDays: 1,
          totalHours: { $round: ['$totalHours', 2] },
        },
      },
    ]);

    res.json({ month, year, report: summary });
  } catch (error) {
    next(error);
  }
};

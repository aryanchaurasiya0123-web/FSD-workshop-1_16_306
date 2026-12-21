import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Department from '../models/Department.js';

export const getEmployees = async (req, res, next) => {
  try {
    const { search = '', department = '', status = '' } = req.query;
    const filter = {};

    // Managers see only their department's employees unless they are Admin
    if (req.user.role === 'Manager' && req.user.employee?.department) {
      filter.department = req.user.employee.department;
    } else if (department) {
      filter.department = department;
    }

    if (status) {
      filter.status = status;
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { employeeId: regex },
        { designation: regex },
      ];
    }

    const employees = await Employee.find(filter)
      .populate('department', 'name code')
      .populate('user', 'role status')
      .sort({ createdAt: -1 });

    res.json({ employees });
  } catch (error) {
    next(error);
  }
};

export const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('department', 'name code')
      .populate('user', 'role status');

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (
      req.user.role === 'Employee' &&
      req.user.employee?._id?.toString() !== employee._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied to another employee profile' });
    }

    res.json({ employee });
  } catch (error) {
    next(error);
  }
};

export const createEmployee = async (req, res, next) => {
  try {
    const {
      employeeId,
      name,
      email,
      phone,
      department,
      designation,
      joiningDate,
      salary,
      status,
      address,
      role = 'Employee',
      password = 'Password123!',
    } = req.body;

    const existing = await Employee.findOne({
      $or: [{ email: email.toLowerCase() }, { employeeId: employeeId.toUpperCase() }],
    });
    if (existing) {
      return res.status(400).json({ message: 'Employee with this email or ID already exists' });
    }

    if (department) {
      const deptExists = await Department.findById(department);
      if (!deptExists) {
        return res.status(400).json({ message: 'Invalid department selected' });
      }
    }

    const employee = await Employee.create({
      employeeId,
      name,
      email,
      phone,
      department: department || null,
      designation,
      joiningDate: joiningDate || new Date(),
      salary: {
        basic: Number(salary?.basic ?? salary ?? 30000),
        allowances: Number(salary?.allowances ?? 5000),
        deductions: Number(salary?.deductions ?? 2000),
      },
      status: status || 'Active',
      address: address || '',
    });

    const user = await User.create({
      name,
      email,
      password,
      role: ['Admin', 'Manager', 'Employee'].includes(role) ? role : 'Employee',
      status: status || 'Active',
      employee: employee._id,
    });

    employee.user = user._id;
    await employee.save();

    const populated = await Employee.findById(employee._id)
      .populate('department', 'name code')
      .populate('user', 'role status');

    res.status(201).json({ employee: populated });
  } catch (error) {
    next(error);
  }
};

export const updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const {
      name,
      email,
      phone,
      department,
      designation,
      joiningDate,
      salary,
      status,
      address,
      role,
    } = req.body;

    if (name !== undefined) employee.name = name;
    if (email !== undefined) employee.email = email;
    if (phone !== undefined) employee.phone = phone;
    if (department !== undefined) employee.department = department || null;
    if (designation !== undefined) employee.designation = designation;
    if (joiningDate !== undefined) employee.joiningDate = joiningDate;
    if (status !== undefined) employee.status = status;
    if (address !== undefined) employee.address = address;

    if (salary !== undefined) {
      employee.salary = {
        basic: Number(salary.basic ?? employee.salary.basic),
        allowances: Number(salary.allowances ?? employee.salary.allowances),
        deductions: Number(salary.deductions ?? employee.salary.deductions),
      };
    }

    await employee.save();

    if (employee.user) {
      const userUpdate = {};
      if (name !== undefined) userUpdate.name = name;
      if (email !== undefined) userUpdate.email = email;
      if (status !== undefined) userUpdate.status = status;
      if (role && ['Admin', 'Manager', 'Employee'].includes(role)) userUpdate.role = role;
      if (Object.keys(userUpdate).length > 0) {
        await User.findByIdAndUpdate(employee.user, userUpdate);
      }
    }

    const updated = await Employee.findById(employee._id)
      .populate('department', 'name code')
      .populate('user', 'role status');

    res.json({ employee: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (employee.user) {
      await User.findByIdAndDelete(employee.user);
    }
    await employee.deleteOne();

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    next(error);
  }
};

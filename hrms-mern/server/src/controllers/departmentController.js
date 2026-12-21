import Department from '../models/Department.js';
import Employee from '../models/Employee.js';

export const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find()
      .populate('manager', 'name employeeId designation email')
      .sort({ name: 1 });

    const counts = await Employee.aggregate([
      { $match: { department: { $ne: null } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
    const enriched = departments.map((d) => ({
      ...d.toObject(),
      employeeCount: countMap.get(d._id.toString()) || 0,
    }));

    res.json({ departments: enriched });
  } catch (error) {
    next(error);
  }
};

export const getDepartmentEmployees = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id).populate(
      'manager',
      'name employeeId designation'
    );
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const employees = await Employee.find({ department: department._id })
      .populate('department', 'name code')
      .sort({ name: 1 });

    res.json({ department, employees });
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description, manager } = req.body;
    const department = await Department.create({
      name,
      code,
      description: description || '',
      manager: manager || null,
    });

    const populated = await Department.findById(department._id).populate(
      'manager',
      'name employeeId designation email'
    );
    res.status(201).json({ department: populated });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const { name, code, description, manager } = req.body;
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    if (name !== undefined) department.name = name;
    if (code !== undefined) department.code = code;
    if (description !== undefined) department.description = description;
    if (manager !== undefined) department.manager = manager || null;

    await department.save();

    const populated = await Department.findById(department._id).populate(
      'manager',
      'name employeeId designation email'
    );
    res.json({ department: populated });
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const assignedCount = await Employee.countDocuments({ department: department._id });
    if (assignedCount > 0) {
      return res.status(400).json({
        message: 'Cannot delete a department with assigned employees. Reassign them first.',
      });
    }

    await department.deleteOne();
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    next(error);
  }
};

import express from 'express';
import { body } from 'express-validator';
import {
  getDepartments,
  getDepartmentEmployees,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getDepartments);
router.get('/:id/employees', getDepartmentEmployees);

router.post(
  '/',
  authorize('Admin'),
  [
    body('name').trim().notEmpty().withMessage('Department name is required'),
    body('code').trim().notEmpty().withMessage('Department code is required'),
  ],
  validateRequest,
  createDepartment
);

router.put('/:id', authorize('Admin'), updateDepartment);
router.delete('/:id', authorize('Admin'), deleteDepartment);

export default router;

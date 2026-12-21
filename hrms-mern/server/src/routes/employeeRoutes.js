import express from 'express';
import { body } from 'express-validator';
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('Admin', 'Manager'), getEmployees);
router.get('/:id', getEmployeeById);

router.post(
  '/',
  authorize('Admin'),
  [
    body('employeeId').trim().notEmpty().withMessage('Employee ID is required'),
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('designation').trim().notEmpty().withMessage('Designation is required'),
  ],
  validateRequest,
  createEmployee
);

router.put('/:id', authorize('Admin'), updateEmployee);
router.delete('/:id', authorize('Admin'), deleteEmployee);

export default router;

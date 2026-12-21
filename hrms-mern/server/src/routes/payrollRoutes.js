import express from 'express';
import { body } from 'express-validator';
import {
  getPayrolls,
  createOrUpdatePayroll,
  generateMonthlyPayroll,
} from '../controllers/payrollController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getPayrolls);

router.post(
  '/',
  authorize('Admin'),
  [
    body('employeeId').notEmpty().withMessage('Employee is required'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be 1-12'),
    body('year').isInt({ min: 2000 }).withMessage('Valid year is required'),
  ],
  validateRequest,
  createOrUpdatePayroll
);

router.post('/generate', authorize('Admin'), generateMonthlyPayroll);

export default router;

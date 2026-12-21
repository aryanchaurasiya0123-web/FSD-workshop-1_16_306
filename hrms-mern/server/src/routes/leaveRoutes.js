import express from 'express';
import { body } from 'express-validator';
import {
  applyLeave,
  getLeaves,
  updateLeaveStatus,
} from '../controllers/leaveController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getLeaves);

router.post(
  '/',
  [
    body('leaveType').isIn(['Casual', 'Sick', 'Earned']).withMessage('Invalid leave type'),
    body('startDate').notEmpty().withMessage('Start date is required'),
    body('endDate').notEmpty().withMessage('End date is required'),
    body('reason').trim().notEmpty().withMessage('Reason is required'),
  ],
  validateRequest,
  applyLeave
);

router.put(
  '/:id/status',
  authorize('Admin', 'Manager'),
  [body('status').isIn(['Approved', 'Rejected']).withMessage('Invalid status')],
  validateRequest,
  updateLeaveStatus
);

export default router;

import express from 'express';
import {
  checkIn,
  checkOut,
  getAttendance,
  getMonthlyReport,
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getAttendance);
router.get('/report', getMonthlyReport);
router.post('/checkin', checkIn);
router.post('/checkout', checkOut);

export default router;

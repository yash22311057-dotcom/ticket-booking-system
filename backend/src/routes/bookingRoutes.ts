import express from 'express';
import { holdSeat, confirmBooking } from '../controllers/bookingController';
import { authenticate } from '../middlewares/authMiddleware';
const router = express.Router();
router.post('/hold', authenticate, holdSeat);
router.post('/confirm', authenticate, confirmBooking);
export default router;
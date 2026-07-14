import express from 'express';
import { createEvent, getEvents, getEventSeats } from '../controllers/eventController';
import { authenticate, authorize } from '../middlewares/authMiddleware';
const router = express.Router();
router.post('/', authenticate, authorize(['ORGANIZER']), createEvent);
router.get('/', getEvents);
router.get('/:id/seats', getEventSeats);
export default router;
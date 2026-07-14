import express from 'express';
import { createVenue, getVenues } from '../controllers/venueController';
import { authenticate, authorize } from '../middlewares/authMiddleware';
const router = express.Router();
router.post('/', authenticate, authorize(['ADMIN']), createVenue);
router.get('/', authenticate, getVenues);
export default router;
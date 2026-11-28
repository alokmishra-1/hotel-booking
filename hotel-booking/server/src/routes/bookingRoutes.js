import { Router } from 'express';
import {protect} from '../middleware/authMiddleware.js'
import { createBooking } from '../controller/bookingController.js';

const router = Router()

router.post('/', protect, createBooking);

export default router
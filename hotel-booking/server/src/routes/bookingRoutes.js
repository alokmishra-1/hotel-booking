import express from 'express'
import { Router } from 'express';
import { protect,adminOnly } from '../middleware/authMiddleware.js';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
} from '../controller/bookingController.js'

const router = Router()

router.post('/', protect, createBooking);
router.get('/', protect, adminOnly, getAllBookings);

// '/my' ko '/:id' se PEHLE rakhna zaroori hai
router.get('/my', protect, getMyBookings);

router.get('/:id', protect, getBookingById);
router.patch('/:id/cancel', protect, cancelBooking);

export default router
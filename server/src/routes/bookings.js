import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import { createBookingHandler } from '../controllers/booking.controller.js';

export const bookingsRouter = Router();

bookingsRouter.post('/', asyncHandler(createBookingHandler));
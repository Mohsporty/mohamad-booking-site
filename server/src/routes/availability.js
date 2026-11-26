import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import {
  getSlotsHandler,
  getRangeHandler,
  getTodayHandler,
} from '../controllers/availability.controller.js';

export const availabilityRouter = Router();

availabilityRouter.get('/', asyncHandler(getSlotsHandler));
availabilityRouter.get('/range', asyncHandler(getRangeHandler));
availabilityRouter.get('/today', asyncHandler(getTodayHandler));
import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { asyncHandler } from '../utils/errors.js';
import {
  listBookingsHandler,
  updateStatusHandler,
  deleteBookingHandler,
  getSettingsHandler,
  updateSettingsHandler,
  getScheduleHandler,
  updateScheduleHandler,
  getBlackoutsHandler,
  updateBlackoutsHandler,
  exportHandler,
  importHandler,
} from '../controllers/admin.controller.js';

export const adminRouter = Router();

adminRouter.use(authRequired);

adminRouter.get('/bookings', asyncHandler(listBookingsHandler));
adminRouter.patch('/bookings/:id/status', asyncHandler(updateStatusHandler));
adminRouter.delete('/bookings/:id', asyncHandler(deleteBookingHandler));

adminRouter.get('/settings', asyncHandler(getSettingsHandler));
adminRouter.put('/settings', asyncHandler(updateSettingsHandler));

adminRouter.get('/schedule', asyncHandler(getScheduleHandler));
adminRouter.put('/schedule', asyncHandler(updateScheduleHandler));

adminRouter.get('/blackouts', asyncHandler(getBlackoutsHandler));
adminRouter.put('/blackouts', asyncHandler(updateBlackoutsHandler));

adminRouter.get('/export', asyncHandler(exportHandler));
adminRouter.post('/import', asyncHandler(importHandler));
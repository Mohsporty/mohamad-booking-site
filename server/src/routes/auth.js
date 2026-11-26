import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import { loginHandler } from '../controllers/auth.controller.js';

export const authRouter = Router();

authRouter.post('/login', asyncHandler(loginHandler));
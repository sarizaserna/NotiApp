// backend/src/routes/authRoutes.js
import express from 'express';
import {
  registerUser,
  loginUser,
  getProfile,
  forgotPassword,
  resetPassword
} from '../controllers/authController.js';

import { verificarToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', verificarToken, getProfile);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
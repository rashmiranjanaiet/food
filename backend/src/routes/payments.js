import express from 'express';
import * as paymentController from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';
import { paymentLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Public routes
router.post('/razorpay/order', paymentLimiter, paymentController.createRazorpayOrder);
router.post('/razorpay/verify', paymentLimiter, paymentController.verifyRazorpayPayment);
router.post('/cash', paymentController.cashPayment);

// Protected routes
router.use(protect);
router.get('/history/:restaurantId', paymentController.getPaymentHistory);

export default router;

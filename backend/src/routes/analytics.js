import express from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.use(protect);
router.get('/dashboard/:restaurantId', analyticsController.getDashboardStats);
router.get('/orders/:restaurantId', analyticsController.getOrderStats);
router.get('/revenue/:restaurantId', analyticsController.getRevenueStats);
router.get('/status/:restaurantId', analyticsController.getOrderStatusStats);

export default router;

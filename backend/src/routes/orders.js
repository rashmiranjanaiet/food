import express from 'express';
import * as orderController from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/', orderController.createOrder);
router.get('/:id', orderController.getOrderById);

// Protected routes
router.use(protect);
router.get('/', orderController.getOrders);
router.put('/:id', orderController.updateOrderStatus);
router.post('/:id/cancel', orderController.cancelOrder);

export default router;

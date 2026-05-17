import express from 'express';
import * as restaurantController from '../controllers/restaurantController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', restaurantController.getRestaurants);
router.get('/owner/me', protect, restaurantController.getMyRestaurants);
router.get('/:id', restaurantController.getRestaurantById);

// Protected routes
router.post('/', protect, authorize('owner', 'admin'), restaurantController.createRestaurant);
router.put('/:id', protect, authorize('owner', 'admin'), restaurantController.updateRestaurant);
router.delete('/:id', protect, authorize('owner', 'admin'), restaurantController.deleteRestaurant);
router.post('/:id/qr', protect, authorize('owner', 'admin'), restaurantController.generateQRCode);

export default router;

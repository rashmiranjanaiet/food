import express from 'express';
import * as restaurantController from '../controllers/restaurantController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', restaurantController.getRestaurants);
router.get('/:id', restaurantController.getRestaurantById);

// Protected routes
router.use(protect);
router.post('/', authorize('owner', 'admin'), restaurantController.createRestaurant);
router.get('/owner/me', restaurantController.getMyRestaurants);
router.put('/:id', authorize('owner', 'admin'), restaurantController.updateRestaurant);
router.delete('/:id', authorize('owner', 'admin'), restaurantController.deleteRestaurant);
router.post('/:id/qr', authorize('owner', 'admin'), restaurantController.generateQRCode);

export default router;

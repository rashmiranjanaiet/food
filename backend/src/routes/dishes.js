import express from 'express';
import * as dishController from '../controllers/dishController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', dishController.getDishes);
router.get('/search', dishController.searchDishes);
router.get('/:id', dishController.getDishById);

// Protected routes
router.use(protect);
router.post('/', authorize('owner', 'admin'), dishController.createDish);
router.put('/:id', authorize('owner', 'admin'), dishController.updateDish);
router.delete('/:id', authorize('owner', 'admin'), dishController.deleteDish);

export default router;

import Dish from '../models/Dish.js';
import Restaurant from '../models/Restaurant.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

export const createDish = asyncHandler(async (req, res) => {
  const {
    restaurantId,
    name,
    description,
    video,
    thumbnail,
    price,
    offerPrice,
    category,
    preparationTime,
    servings,
    isVeg,
    spiceLevel,
    allergens,
    tags,
  } = req.body;

  // Validation
  if (!name || !price || !category || !preparationTime || typeof isVeg !== 'boolean') {
    throw new AppError('Please provide all required fields', 400);
  }

  // Check if restaurant exists and belongs to user
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  if (restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only add dishes to your own restaurant', 403);
  }

  // Create dish
  const dish = await Dish.create({
    restaurant: restaurantId,
    name,
    description,
    video,
    thumbnail,
    price,
    offerPrice,
    category,
    preparationTime,
    servings,
    isVeg,
    spiceLevel,
    allergens,
    tags,
  });

  res.status(201).json({
    success: true,
    message: 'Dish created successfully',
    data: dish,
    statusCode: 201,
  });
});

export const getDishes = asyncHandler(async (req, res) => {
  const { restaurantId, category, search, isVeg, skip = 0, limit = 20 } = req.query;

  const query = { isActive: true };

  if (restaurantId) query.restaurant = restaurantId;
  if (category) query.category = category;
  if (isVeg !== undefined) query.isVeg = isVeg === 'true';
  if (search) {
    query.$text = { $search: search };
  }

  const dishes = await Dish.find(query)
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .sort({ popularity: -1 });

  const total = await Dish.countDocuments(query);

  res.json({
    success: true,
    message: 'Dishes fetched successfully',
    data: {
      dishes,
      total,
      skip: parseInt(skip),
      limit: parseInt(limit),
    },
    statusCode: 200,
  });
});

export const getDishById = asyncHandler(async (req, res) => {
  const dish = await Dish.findById(req.params.id);

  if (!dish) {
    throw new AppError('Dish not found', 404);
  }

  res.json({
    success: true,
    message: 'Dish fetched successfully',
    data: dish,
    statusCode: 200,
  });
});

export const updateDish = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  const dish = await Dish.findById(id);
  if (!dish) {
    throw new AppError('Dish not found', 404);
  }

  // Check ownership
  const restaurant = await Restaurant.findById(dish.restaurant);
  if (restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only update your own dishes', 403);
  }

  const updatedDish = await Dish.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    message: 'Dish updated successfully',
    data: updatedDish,
    statusCode: 200,
  });
});

export const deleteDish = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const dish = await Dish.findById(id);
  if (!dish) {
    throw new AppError('Dish not found', 404);
  }

  // Check ownership
  const restaurant = await Restaurant.findById(dish.restaurant);
  if (restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only delete your own dishes', 403);
  }

  await Dish.findByIdAndDelete(id);

  res.json({
    success: true,
    message: 'Dish deleted successfully',
    statusCode: 200,
  });
});

export const searchDishes = asyncHandler(async (req, res) => {
  const { q, restaurantId, skip = 0, limit = 20 } = req.query;

  if (!q) {
    throw new AppError('Please provide search query', 400);
  }

  const query = {
    $text: { $search: q },
    isActive: true,
  };

  if (restaurantId) query.restaurant = restaurantId;

  const dishes = await Dish.find(query, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .skip(parseInt(skip))
    .limit(parseInt(limit));

  const total = await Dish.countDocuments(query);

  res.json({
    success: true,
    message: 'Dishes found successfully',
    data: {
      dishes,
      total,
      query: q,
    },
    statusCode: 200,
  });
});

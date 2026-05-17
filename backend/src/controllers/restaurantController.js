import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { generateRestaurantQRCode } from '../utils/qrcode.js';

export const createRestaurant = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    logo,
    banner,
    welcomeTitle,
    welcomeMessage,
    address,
    city,
    state,
    pincode,
    phone,
    whatsapp,
    email,
    website,
    openingHours,
    cuisines,
  } = req.body;

  // Validation
  if (!name || !address || !city || !state || !pincode || !phone) {
    throw new AppError('Please provide all required fields', 400);
  }

  // Create restaurant
  const restaurant = await Restaurant.create({
    owner: req.userId,
    name,
    description,
    logo,
    banner,
    welcomeTitle,
    welcomeMessage,
    address,
    city,
    state,
    pincode,
    phone,
    whatsapp,
    email,
    website,
    openingHours: openingHours || getDefaultOpeningHours(),
    cuisines,
  });

  // Generate QR code
  const qrCode = await generateRestaurantQRCode(restaurant._id);
  restaurant.qrCode = qrCode;
  await restaurant.save();

  // Add restaurant to user
  await User.findByIdAndUpdate(req.userId, {
    $push: { restaurants: restaurant._id },
  });

  res.status(201).json({
    success: true,
    message: 'Restaurant created successfully',
    data: restaurant,
    statusCode: 201,
  });
});

export const getRestaurants = asyncHandler(async (req, res) => {
  const { city, cuisine, search, skip = 0, limit = 10 } = req.query;

  const query = { isActive: true, isBlocked: false };

  if (city) query.city = city;
  if (cuisine) query.cuisines = cuisine;
  if (search) {
    query.$text = { $search: search };
  }

  const restaurants = await Restaurant.find(query)
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .select('-owner');

  const total = await Restaurant.countDocuments(query);

  res.json({
    success: true,
    message: 'Restaurants fetched successfully',
    data: {
      restaurants,
      total,
      skip: parseInt(skip),
      limit: parseInt(limit),
    },
    statusCode: 200,
  });
});

export const getRestaurantById = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  res.json({
    success: true,
    message: 'Restaurant fetched successfully',
    data: restaurant,
    statusCode: 200,
  });
});

export const getMyRestaurants = asyncHandler(async (req, res) => {
  const restaurants = await Restaurant.find({ owner: req.userId });

  res.json({
    success: true,
    message: 'Your restaurants fetched successfully',
    data: restaurants,
    statusCode: 200,
  });
});

export const updateRestaurant = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  // Check ownership
  const restaurant = await Restaurant.findById(id);
  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  if (restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only update your own restaurant', 403);
  }

  // Update restaurant
  const updatedRestaurant = await Restaurant.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    message: 'Restaurant updated successfully',
    data: updatedRestaurant,
    statusCode: 200,
  });
});

export const deleteRestaurant = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const restaurant = await Restaurant.findById(id);
  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  if (restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only delete your own restaurant', 403);
  }

  await Restaurant.findByIdAndDelete(id);
  await User.findByIdAndUpdate(req.userId, {
    $pull: { restaurants: id },
  });

  res.json({
    success: true,
    message: 'Restaurant deleted successfully',
    statusCode: 200,
  });
});

export const generateQRCode = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const restaurant = await Restaurant.findById(id);
  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  if (restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only generate QR for your own restaurant', 403);
  }

  const qrCode = await generateRestaurantQRCode(id);
  restaurant.qrCode = qrCode;
  await restaurant.save();

  res.json({
    success: true,
    message: 'QR code generated successfully',
    data: {
      qrCode: qrCode,
      restaurantId: id,
      menuUrl: `${process.env.FRONTEND_URL}/menu/${id}`,
    },
    statusCode: 200,
  });
});

const getDefaultOpeningHours = () => {
  const defaultHours = { open: '09:00', close: '23:00', closed: false };
  return {
    monday: defaultHours,
    tuesday: defaultHours,
    wednesday: defaultHours,
    thursday: defaultHours,
    friday: defaultHours,
    saturday: defaultHours,
    sunday: { open: '11:00', close: '22:00', closed: false },
  };
};

import Restaurant from '../models/Restaurant.js';
import Order from '../models/Order.js';
import Dish from '../models/Dish.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const { restaurantId } = req.params;

  if (!restaurantId) {
    throw new AppError('Please provide restaurantId', 400);
  }

  // Check if restaurant belongs to user
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only view stats for your own restaurant', 403);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayOrders = await Order.countDocuments({
    restaurant: restaurantId,
    createdAt: { $gte: today },
  });

  const totalOrders = restaurant.totalOrders;
  const totalRevenue = restaurant.totalRevenue;
  const totalDishes = await Dish.countDocuments({
    restaurant: restaurantId,
    isActive: true,
  });

  const recentOrders = await Order.find({ restaurant: restaurantId })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('items.dish');

  const topDishes = await Order.aggregate([
    { $match: { restaurant: restaurantId } },
    { $unwind: '$items' },
    { $group: { _id: '$items.dish', count: { $sum: '$items.quantity' } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
    { $lookup: { from: 'dishes', localField: '_id', foreignField: '_id', as: 'dish' } },
  ]);

  res.json({
    success: true,
    message: 'Dashboard stats fetched successfully',
    data: {
      totalOrders,
      totalDishes,
      totalRevenue,
      todayOrders,
      recentOrders,
      topDishes: topDishes.map((item) => item.dish[0]),
      rating: restaurant.rating || 0,
    },
    statusCode: 200,
  });
});

export const getOrderStats = asyncHandler(async (req, res) => {
  const { restaurantId } = req.params;
  const { days = 7 } = req.query;

  if (!restaurantId) {
    throw new AppError('Please provide restaurantId', 400);
  }

  // Check if restaurant belongs to user
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only view stats for your own restaurant', 403);
  }

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));
  startDate.setHours(0, 0, 0, 0);

  const orderStats = await Order.aggregate([
    {
      $match: {
        restaurant: restaurantId,
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        orders: { $sum: 1 },
        revenue: { $sum: '$totalAmount' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    message: 'Order stats fetched successfully',
    data: orderStats,
    statusCode: 200,
  });
});

export const getRevenueStats = asyncHandler(async (req, res) => {
  const { restaurantId } = req.params;
  const { days = 30 } = req.query;

  if (!restaurantId) {
    throw new AppError('Please provide restaurantId', 400);
  }

  // Check if restaurant belongs to user
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only view stats for your own restaurant', 403);
  }

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));
  startDate.setHours(0, 0, 0, 0);

  const revenueStats = await Order.aggregate([
    {
      $match: {
        restaurant: restaurantId,
        paymentStatus: 'completed',
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
        avgOrderValue: { $avg: '$totalAmount' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const totalRevenue = revenueStats.reduce((sum, stat) => sum + stat.revenue, 0);

  res.json({
    success: true,
    message: 'Revenue stats fetched successfully',
    data: {
      stats: revenueStats,
      totalRevenue,
      averageOrderValue: totalRevenue / revenueStats.reduce((sum, stat) => sum + stat.orders, 0),
    },
    statusCode: 200,
  });
});

export const getOrderStatusStats = asyncHandler(async (req, res) => {
  const { restaurantId } = req.params;

  if (!restaurantId) {
    throw new AppError('Please provide restaurantId', 400);
  }

  // Check if restaurant belongs to user
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only view stats for your own restaurant', 403);
  }

  const statusStats = await Order.aggregate([
    { $match: { restaurant: restaurantId } },
    {
      $group: {
        _id: '$orderStatus',
        count: { $sum: 1 },
      },
    },
  ]);

  res.json({
    success: true,
    message: 'Order status stats fetched successfully',
    data: statusStats,
    statusCode: 200,
  });
});

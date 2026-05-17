import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { getIO } from '../config/socket.js';

export const createOrder = asyncHandler(async (req, res) => {
  const {
    restaurantId,
    items,
    subtotal,
    tax,
    deliveryCharge,
    discount,
    totalAmount,
    paymentMethod,
    customerInfo,
    tableNumber,
    customerNotes,
    specialRequests,
  } = req.body;

  // Validation
  if (!restaurantId || !items || items.length === 0 || !totalAmount) {
    throw new AppError('Please provide all required fields', 400);
  }

  // Check if restaurant exists
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  // Create order
  const order = await Order.create({
    restaurant: restaurantId,
    customer: req.userId || null,
    customerInfo,
    items,
    subtotal,
    tax: tax || 0,
    deliveryCharge: deliveryCharge || 0,
    discount: discount || 0,
    totalAmount,
    paymentMethod,
    tableNumber,
    customerNotes,
    specialRequests,
    orderStatus: 'pending',
    paymentStatus: paymentMethod === 'cash' ? 'pending' : 'pending',
  });

  // Update restaurant stats
  await Restaurant.findByIdAndUpdate(restaurantId, {
    $inc: { totalOrders: 1 },
  });

  // Emit real-time notification
  try {
    const io = getIO();
    io.to(`restaurant-${restaurantId}`).emit('new-order', {
      _id: order._id,
      orderNumber: order.orderNumber,
      items: order.items,
      totalAmount: order.totalAmount,
      customerInfo: order.customerInfo,
      createdAt: order.createdAt,
    });
  } catch (error) {
    console.log('Socket notification failed:', error);
  }

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: order,
    statusCode: 201,
  });
});

export const getOrders = asyncHandler(async (req, res) => {
  const {
    restaurantId,
    status,
    paymentStatus,
    skip = 0,
    limit = 10,
  } = req.query;

  const query = {};

  if (restaurantId) query.restaurant = restaurantId;
  if (status) query.orderStatus = status;
  if (paymentStatus) query.paymentStatus = paymentStatus;

  // Check if restaurant belongs to user
  if (restaurantId) {
    const restaurant = await Restaurant.findById(restaurantId);
    if (restaurant && restaurant.owner.toString() !== req.userId) {
      throw new AppError('You can only view orders for your own restaurant', 403);
    }
  }

  const orders = await Order.find(query)
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .sort({ createdAt: -1 })
    .populate('items.dish');

  const total = await Order.countDocuments(query);

  res.json({
    success: true,
    message: 'Orders fetched successfully',
    data: {
      orders,
      total,
      skip: parseInt(skip),
      limit: parseInt(limit),
    },
    statusCode: 200,
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items.dish');

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  res.json({
    success: true,
    message: 'Order fetched successfully',
    data: order,
    statusCode: 200,
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  if (!status) {
    throw new AppError('Please provide status', 400);
  }

  const order = await Order.findById(id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Check ownership
  const restaurant = await Restaurant.findById(order.restaurant);
  if (restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only update your own orders', 403);
  }

  // Update order
  order.orderStatus = status;
  order.statusHistory.push({
    status,
    timestamp: new Date(),
    notes,
  });

  if (status === 'delivered') {
    order.deliveryTime = new Date();
  }

  await order.save();

  // Emit real-time notification
  try {
    const io = getIO();
    io.to(`user-${order.customer}`).emit('order-updated', {
      _id: order._id,
      orderNumber: order.orderNumber,
      status: order.orderStatus,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.log('Socket notification failed:', error);
  }

  res.json({
    success: true,
    message: 'Order status updated successfully',
    data: order,
    statusCode: 200,
  });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  const order = await Order.findById(id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.orderStatus === 'delivered' || order.orderStatus === 'cancelled') {
    throw new AppError('Cannot cancel this order', 400);
  }

  order.orderStatus = 'cancelled';
  order.statusHistory.push({
    status: 'cancelled',
    timestamp: new Date(),
    notes: reason,
  });

  await order.save();

  res.json({
    success: true,
    message: 'Order cancelled successfully',
    data: order,
    statusCode: 200,
  });
});

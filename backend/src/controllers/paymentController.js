import Payment from '../models/Payment.js';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import Razorpay from 'razorpay';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import crypto from 'crypto';

const getRazorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new AppError('Razorpay keys are not configured', 503);
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId, amount, restaurantId } = req.body;

  if (!orderId || !amount || !restaurantId) {
    throw new AppError('Please provide orderId, amount, and restaurantId', 400);
  }

  // Check if order exists
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Create Razorpay order
  const razorpay = getRazorpayClient();
  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(amount * 100), // Convert to paise
    currency: 'INR',
    receipt: orderId,
    payment_capture: 1,
  });

  // Create payment record
  const payment = await Payment.create({
    order: orderId,
    restaurant: restaurantId,
    amount,
    currency: 'INR',
    paymentMethod: 'razorpay',
    razorpayOrderId: razorpayOrder.id,
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Razorpay order created successfully',
    data: {
      razorpayOrderId: razorpayOrder.id,
      paymentId: payment._id,
      amount,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
    },
    statusCode: 201,
  });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentId, orderId } =
    req.body;

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    throw new AppError('Please provide payment details', 400);
  }

  if (!process.env.RAZORPAY_KEY_SECRET) {
    throw new AppError('Razorpay keys are not configured', 503);
  }

  // Verify signature
  const message = razorpayOrderId + '|' + razorpayPaymentId;
  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(message)
    .digest('hex');

  if (generatedSignature !== razorpaySignature) {
    throw new AppError('Payment verification failed', 400);
  }

  // Update payment record
  const payment = await Payment.findByIdAndUpdate(
    paymentId,
    {
      razorpayPaymentId,
      razorpaySignature,
      status: 'completed',
    },
    { new: true }
  );

  // Update order status
  await Order.findByIdAndUpdate(orderId, {
    paymentStatus: 'completed',
    paymentId: razorpayPaymentId,
    orderStatus: 'confirmed',
  });

  // Update restaurant revenue
  const order = await Order.findById(orderId);
  await Restaurant.findByIdAndUpdate(order.restaurant, {
    $inc: { totalRevenue: order.totalAmount },
  });

  res.json({
    success: true,
    message: 'Payment verified successfully',
    data: payment,
    statusCode: 200,
  });
});

export const getPaymentHistory = asyncHandler(async (req, res) => {
  const { restaurantId, skip = 0, limit = 20 } = req.query;

  if (!restaurantId) {
    throw new AppError('Please provide restaurantId', 400);
  }

  // Check if restaurant belongs to user
  const restaurant = await Restaurant.findById(restaurantId);
  if (restaurant.owner.toString() !== req.userId) {
    throw new AppError('You can only view payments for your own restaurant', 403);
  }

  const payments = await Payment.find({ restaurant: restaurantId })
    .skip(parseInt(skip))
    .limit(parseInt(limit))
    .sort({ createdAt: -1 })
    .populate('order');

  const total = await Payment.countDocuments({ restaurant: restaurantId });

  res.json({
    success: true,
    message: 'Payment history fetched successfully',
    data: {
      payments,
      total,
      skip: parseInt(skip),
      limit: parseInt(limit),
    },
    statusCode: 200,
  });
});

export const cashPayment = asyncHandler(async (req, res) => {
  const { orderId, amount, restaurantId } = req.body;

  if (!orderId || !amount || !restaurantId) {
    throw new AppError('Please provide orderId, amount, and restaurantId', 400);
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Create payment record for cash
  const payment = await Payment.create({
    order: orderId,
    restaurant: restaurantId,
    amount,
    currency: 'INR',
    paymentMethod: 'cash',
    status: 'pending',
  });

  // Update order
  await Order.findByIdAndUpdate(orderId, {
    paymentMethod: 'cash',
    orderStatus: 'confirmed',
  });

  res.status(201).json({
    success: true,
    message: 'Cash order created successfully',
    data: payment,
    statusCode: 201,
  });
});

import User from '../models/User.js';
import { generateToken, generateRefreshToken } from '../utils/jwt.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  // Validation
  if (!name || !email || !password) {
    throw new AppError('Please provide name, email, and password', 400);
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('User already exists with this email', 409);
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: role || 'customer',
  });

  // Generate tokens
  const token = generateToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: user.toJSON(),
      token,
      refreshToken,
    },
    statusCode: 201,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    throw new AppError('Please provide email and password', 400);
  }

  // Find user and get password
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // Check password
  const isPasswordValid = await user.matchPassword(password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  // Check if user is active
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated', 403);
  }

  // Generate tokens
  const token = generateToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  res.json({
    success: true,
    message: 'Logged in successfully',
    data: {
      user: user.toJSON(),
      token,
      refreshToken,
    },
    statusCode: 200,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    message: 'User fetched successfully',
    data: user.toJSON(),
    statusCode: 200,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;

  const user = await User.findByIdAndUpdate(
    req.userId,
    { name, phone, avatar },
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: user.toJSON(),
    statusCode: 200,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    throw new AppError('Please provide old and new password', 400);
  }

  const user = await User.findById(req.userId).select('+password');

  // Check old password
  const isPasswordValid = await user.matchPassword(oldPassword);
  if (!isPasswordValid) {
    throw new AppError('Old password is incorrect', 401);
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully',
    statusCode: 200,
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully',
    statusCode: 200,
  });
});

export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('Please provide refresh token', 400);
  }

  const user = await User.findById(req.userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const newToken = generateToken(user._id, user.role);

  res.json({
    success: true,
    message: 'Token refreshed successfully',
    data: {
      token: newToken,
    },
    statusCode: 200,
  });
});

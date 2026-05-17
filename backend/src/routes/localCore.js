import express from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { protect, authorize } from '../middleware/auth.js';
import { generateToken, generateRefreshToken } from '../utils/jwt.js';
import { generateRestaurantQRCode } from '../utils/qrcode.js';
import {
  createId,
  publicUser,
  readLocalStore,
  writeLocalStore,
} from '../utils/localStore.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../../uploads');

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDir),
  filename: (_req, file, callback) => {
    const ext = path.extname(file.originalname);
    callback(null, `${Date.now()}-${createId()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype.startsWith('video/') || file.mimetype.startsWith('image/')) {
      callback(null, true);
      return;
    }

    callback(new Error('Only image and video files are allowed'));
  },
});

const now = () => new Date().toISOString();

router.post('/auth/signup', async (req, res, next) => {
  try {
    const { name, email, password, phone, role = 'owner' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
        statusCode: 400,
      });
    }

    const db = await readLocalStore();
    const existingUser = db.users.find((user) => user.email === email.toLowerCase());
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User already exists with this email',
        statusCode: 409,
      });
    }

    const user = {
      _id: createId(),
      name,
      email: email.toLowerCase(),
      phone,
      role,
      restaurants: [],
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
      passwordHash: await bcrypt.hash(password, 10),
    };

    db.users.push(user);
    await writeLocalStore(db);

    const token = generateToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user: publicUser(user), token, refreshToken },
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const db = await readLocalStore();
    const user = db.users.find((item) => item.email === String(email).toLowerCase());

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        statusCode: 401,
      });
    }

    const token = generateToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    res.json({
      success: true,
      message: 'Logged in successfully',
      data: { user: publicUser(user), token, refreshToken },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/auth/me', protect, async (req, res, next) => {
  try {
    const db = await readLocalStore();
    const user = db.users.find((item) => item._id === req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found', statusCode: 404 });
    }

    res.json({ success: true, message: 'User fetched', data: publicUser(user), statusCode: 200 });
  } catch (error) {
    next(error);
  }
});

router.post('/auth/logout', (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully', statusCode: 200 });
});

router.post('/uploads/menu-video', protect, upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]), (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const video = req.files?.video?.[0];
  const thumbnail = req.files?.thumbnail?.[0];

  res.status(201).json({
    success: true,
    message: 'Files uploaded successfully',
    data: {
      videoUrl: video ? `${baseUrl}/uploads/${video.filename}` : undefined,
      thumbnailUrl: thumbnail ? `${baseUrl}/uploads/${thumbnail.filename}` : undefined,
    },
    statusCode: 201,
  });
});

router.post('/restaurants', protect, authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const db = await readLocalStore();
    const restaurant = {
      _id: createId(),
      owner: req.userId,
      name: req.body.name,
      description: req.body.description || '',
      logo: req.body.logo || '',
      banner: req.body.banner || '',
      welcomeTitle: req.body.welcomeTitle || `Welcome to ${req.body.name}`,
      welcomeMessage: req.body.welcomeMessage || req.body.description || 'Please enjoy our digital menu.',
      address: req.body.address,
      city: req.body.city,
      state: req.body.state,
      pincode: req.body.pincode,
      phone: req.body.phone,
      whatsapp: req.body.whatsapp || '',
      cuisines: req.body.cuisines || [],
      categories: [],
      rating: 0,
      totalOrders: 0,
      totalRevenue: 0,
      subscriptionPlan: 'free',
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    };

    if (!restaurant.name || !restaurant.address || !restaurant.city || !restaurant.state || !restaurant.pincode || !restaurant.phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide restaurant name, address, city, state, pincode, and phone',
        statusCode: 400,
      });
    }

    restaurant.qrCode = await generateRestaurantQRCode(restaurant._id);
    db.restaurants.push(restaurant);

    const user = db.users.find((item) => item._id === req.userId);
    if (user) {
      user.restaurants = [...new Set([...(user.restaurants || []), restaurant._id])];
      user.updatedAt = now();
    }

    await writeLocalStore(db);

    res.status(201).json({
      success: true,
      message: 'Restaurant created successfully',
      data: restaurant,
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/restaurants/:id', protect, authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const db = await readLocalStore();
    const restaurant = db.restaurants.find((item) => item._id === req.params.id);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found', statusCode: 404 });
    }

    if (restaurant.owner !== req.userId) {
      return res.status(403).json({ success: false, message: 'You can only update your own restaurant', statusCode: 403 });
    }

    Object.assign(restaurant, {
      ...req.body,
      updatedAt: now(),
    });

    await writeLocalStore(db);

    res.json({
      success: true,
      message: 'Restaurant updated successfully',
      data: restaurant,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/restaurants/owner/me', protect, async (req, res, next) => {
  try {
    const db = await readLocalStore();
    const restaurants = db.restaurants.filter((restaurant) => restaurant.owner === req.userId);

    res.json({
      success: true,
      message: 'Your restaurants fetched successfully',
      data: restaurants,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/restaurants/:id', async (req, res, next) => {
  try {
    const db = await readLocalStore();
    const restaurant = db.restaurants.find((item) => item._id === req.params.id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found', statusCode: 404 });
    }

    res.json({
      success: true,
      message: 'Restaurant fetched successfully',
      data: restaurant,
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/restaurants/:id/qr', protect, authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const db = await readLocalStore();
    const restaurant = db.restaurants.find((item) => item._id === req.params.id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found', statusCode: 404 });
    }

    if (restaurant.owner !== req.userId) {
      return res.status(403).json({ success: false, message: 'You can only generate QR for your own restaurant', statusCode: 403 });
    }

    restaurant.qrCode = await generateRestaurantQRCode(restaurant._id);
    restaurant.updatedAt = now();
    await writeLocalStore(db);

    res.json({
      success: true,
      message: 'QR code generated successfully',
      data: {
        qrCode: restaurant.qrCode,
        restaurantId: restaurant._id,
        menuUrl: `${process.env.FRONTEND_URL?.split(',')[0] || 'http://localhost:3000'}/menu/${restaurant._id}`,
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/dishes', protect, authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const db = await readLocalStore();
    const restaurant = db.restaurants.find((item) => item._id === req.body.restaurantId);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found', statusCode: 404 });
    }

    if (restaurant.owner !== req.userId) {
      return res.status(403).json({ success: false, message: 'You can only add dishes to your own restaurant', statusCode: 403 });
    }

    const dish = {
      _id: createId(),
      restaurant: restaurant._id,
      name: req.body.name,
      description: req.body.description || '',
      video: req.body.video || '',
      thumbnail: req.body.thumbnail || '',
      price: Number(req.body.price),
      offerPrice: req.body.offerPrice ? Number(req.body.offerPrice) : undefined,
      category: req.body.category,
      preparationTime: Number(req.body.preparationTime),
      isVeg: Boolean(req.body.isVeg),
      spiceLevel: req.body.spiceLevel || 'medium',
      tags: req.body.tags || [],
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    };

    if (!dish.name || !dish.price || !dish.category || !dish.preparationTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide dish name, price, category, and preparation time',
        statusCode: 400,
      });
    }

    db.dishes.push(dish);
    await writeLocalStore(db);

    res.status(201).json({
      success: true,
      message: 'Dish created successfully',
      data: dish,
      statusCode: 201,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/dishes', async (req, res, next) => {
  try {
    const db = await readLocalStore();
    const { restaurantId } = req.query;
    const dishes = db.dishes.filter((dish) => {
      return dish.isActive && (!restaurantId || dish.restaurant === restaurantId);
    });

    res.json({
      success: true,
      message: 'Dishes fetched successfully',
      data: {
        dishes,
        total: dishes.length,
        skip: 0,
        limit: dishes.length,
      },
      statusCode: 200,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

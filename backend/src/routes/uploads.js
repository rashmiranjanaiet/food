import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.resolve(__dirname, '../../uploads');

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDir),
  filename: (_req, file, callback) => {
    callback(null, `${Date.now()}-${randomUUID()}${path.extname(file.originalname)}`);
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

router.post(
  '/menu-video',
  protect,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
  ]),
  (req, res) => {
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
  }
);

export default router;

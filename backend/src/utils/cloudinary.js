import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadToCloudinary = async (file, folder = 'menuqr') => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: 'auto',
      quality: 'auto',
      format: 'auto',
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      size: result.bytes,
      mimeType: result.resource_type,
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('File upload failed');
  }
};

export const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
    return true;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error('File deletion failed');
  }
};

export const uploadVideo = async (file, restaurantId) => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: `menuqr/videos/${restaurantId}`,
      resource_type: 'video',
      video_codec: 'auto',
      eager: [
        { width: 300, height: 300, crop: 'fill', gravity: 'auto' },
      ],
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      duration: result.duration,
      thumbnail: result.eager?.[0]?.secure_url,
    };
  } catch (error) {
    console.error('Video upload error:', error);
    throw new Error('Video upload failed');
  }
};

export const generateThumbnail = async (videoUrl) => {
  try {
    const result = await cloudinary.uploader.upload(videoUrl, {
      resource_type: 'video',
      eager: [
        { width: 500, height: 500, crop: 'fill', gravity: 'auto', quality: 'auto' },
      ],
    });

    return result.eager?.[0]?.secure_url;
  } catch (error) {
    console.error('Thumbnail generation error:', error);
    throw new Error('Thumbnail generation failed');
  }
};

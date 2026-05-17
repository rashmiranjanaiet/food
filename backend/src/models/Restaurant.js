import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Restaurant must belong to an owner'],
    },
    name: {
      type: String,
      required: [true, 'Please provide restaurant name'],
      trim: true,
    },
    description: String,
    logo: String,
    banner: String,
    welcomeTitle: String,
    welcomeMessage: String,
    address: {
      type: String,
      required: [true, 'Please provide address'],
    },
    city: {
      type: String,
      required: [true, 'Please provide city'],
    },
    state: {
      type: String,
      required: [true, 'Please provide state'],
    },
    pincode: {
      type: String,
      required: [true, 'Please provide pincode'],
    },
    phone: {
      type: String,
      required: [true, 'Please provide phone'],
      match: [/^[6-9]\d{9}$/, 'Please provide a valid phone number'],
    },
    whatsapp: String,
    email: String,
    website: String,
    coordinates: {
      latitude: Number,
      longitude: Number,
    },
    openingHours: {
      monday: { open: String, close: String, closed: Boolean },
      tuesday: { open: String, close: String, closed: Boolean },
      wednesday: { open: String, close: String, closed: Boolean },
      thursday: { open: String, close: String, closed: Boolean },
      friday: { open: String, close: String, closed: Boolean },
      saturday: { open: String, close: String, closed: Boolean },
      sunday: { open: String, close: String, closed: Boolean },
    },
    cuisines: [String],
    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Review',
      },
    ],
    totalOrders: {
      type: Number,
      default: 0,
    },
    totalRevenue: {
      type: Number,
      default: 0,
    },
    qrCode: String,
    subscriptionPlan: {
      type: String,
      enum: ['free', 'starter', 'pro', 'enterprise'],
      default: 'free',
    },
    subscriptionExpiresAt: Date,
    isActive: {
      type: Boolean,
      default: true,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    blockReason: String,
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
restaurantSchema.index({ owner: 1 });
restaurantSchema.index({ city: 1 });
restaurantSchema.index({ name: 'text', description: 'text' });

export default mongoose.model('Restaurant', restaurantSchema);

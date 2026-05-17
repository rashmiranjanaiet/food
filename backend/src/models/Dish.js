import mongoose from 'mongoose';

const dishSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Dish must belong to a restaurant'],
    },
    name: {
      type: String,
      required: [true, 'Please provide dish name'],
      trim: true,
    },
    description: String,
    video: String,
    thumbnail: String,
    price: {
      type: Number,
      required: [true, 'Please provide price'],
      min: 0,
    },
    offerPrice: {
      type: Number,
      min: 0,
    },
    category: {
      type: String,
      required: [true, 'Please provide category'],
    },
    preparationTime: {
      type: Number,
      required: [true, 'Please provide preparation time'],
      min: 1,
    },
    servings: Number,
    isVeg: {
      type: Boolean,
      required: true,
    },
    spiceLevel: {
      type: String,
      enum: ['mild', 'medium', 'spicy'],
    },
    allergens: [String],
    tags: [String],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Review',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    popularity: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
dishSchema.index({ restaurant: 1 });
dishSchema.index({ category: 1 });
dishSchema.index({ isVeg: 1 });
dishSchema.index({ name: 'text', description: 'text' });

export default mongoose.model('Dish', dishSchema);

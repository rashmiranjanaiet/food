import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide category name'],
      trim: true,
    },
    description: String,
    icon: String,
    image: String,
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
categorySchema.index({ restaurant: 1 });
categorySchema.index({ order: 1 });

export default mongoose.model('Category', categorySchema);

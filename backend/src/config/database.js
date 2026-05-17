import mongoose from 'mongoose';
import './env.js';

export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      process.env.USE_LOCAL_STORE = 'true';
      console.log('MongoDB URI missing. Running with local file store.');
      return null;
    }

    if (mongoURI.includes('REPLACE_WITH_REAL_DB_PASSWORD') || mongoURI.includes('<db_password>')) {
      process.env.USE_LOCAL_STORE = 'true';
      console.log('MongoDB password placeholder found. Running with local file store.');
      return null;
    }

    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    process.env.USE_LOCAL_STORE = 'true';
    console.error(`MongoDB connection failed. Running with local file store: ${error.message}`);
    return null;
  }
};

export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error(`Error closing MongoDB: ${error.message}`);
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

mongoose.connection.on('error', (error) => {
  console.error(`MongoDB error: ${error.message}`);
});

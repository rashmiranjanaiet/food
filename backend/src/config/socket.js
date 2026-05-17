import { Server } from 'socket.io';
import dotenv from 'dotenv';

dotenv.config();

let io;

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Track connected users
  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`✅ User connected: ${socket.id}`);

    // Join room for restaurant
    socket.on('join-restaurant', (restaurantId, userId) => {
      socket.join(`restaurant-${restaurantId}`);
      socket.join(`user-${userId}`);
      connectedUsers.set(socket.id, { restaurantId, userId });
      console.log(`👤 User ${userId} joined restaurant ${restaurantId}`);
    });

    // Order notification
    socket.on('new-order', (orderData) => {
      io.to(`restaurant-${orderData.restaurant}`).emit('order-notification', orderData);
      console.log(`📦 New order in ${orderData.restaurant}`);
    });

    // Order status update
    socket.on('order-status-update', (orderData) => {
      io.to(`user-${orderData.customerId}`).emit('order-updated', orderData);
      io.to(`restaurant-${orderData.restaurant}`).emit('order-status-changed', orderData);
      console.log(`🔄 Order ${orderData._id} status updated to ${orderData.status}`);
    });

    // Real-time typing indicator
    socket.on('user-typing', (data) => {
      socket.broadcast.emit('user-typing-indicator', data);
    });

    // Disconnect handler
    socket.on('disconnect', () => {
      connectedUsers.delete(socket.id);
      console.log(`❌ User disconnected: ${socket.id}`);
    });

    // Error handler
    socket.on('error', (error) => {
      console.error(`Socket error: ${error}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};

// User Types
export interface User {
  _id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  role: 'owner' | 'admin' | 'customer';
  restaurants?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Restaurant Types
export interface Restaurant {
  _id: string;
  owner: string;
  name: string;
  logo?: string;
  banner?: string;
  welcomeTitle?: string;
  welcomeMessage?: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  openingHours: OpeningHours;
  cuisines: string[];
  categories: string[];
  rating?: number;
  totalOrders: number;
  totalRevenue: number;
  qrCode: string;
  subscriptionPlan: 'free' | 'starter' | 'pro' | 'enterprise';
  subscriptionExpiresAt?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface OpeningHours {
  monday: TimeSlot;
  tuesday: TimeSlot;
  wednesday: TimeSlot;
  thursday: TimeSlot;
  friday: TimeSlot;
  saturday: TimeSlot;
  sunday: TimeSlot;
}

export interface TimeSlot {
  open: string;
  close: string;
  closed?: boolean;
}

// Menu/Dish Types
export interface Dish {
  _id: string;
  restaurant: string;
  name: string;
  description?: string;
  video?: string;
  thumbnail?: string;
  price: number;
  offerPrice?: number;
  category: string;
  preparationTime: number;
  servings?: number;
  isVeg: boolean;
  spiceLevel?: 'mild' | 'medium' | 'spicy';
  allergens?: string[];
  tags: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  _id: string;
  restaurant: string;
  name: string;
  description?: string;
  image?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

// Cart Types
export interface CartItem {
  dishId: string;
  quantity: number;
  specialInstructions?: string;
  addOns?: AddOn[];
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
}

// Order Types
export interface Order {
  _id: string;
  restaurant: string;
  customer?: {
    name: string;
    phone: string;
    email?: string;
  };
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryCharge?: number;
  discount?: number;
  totalAmount: number;
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentMethod: 'card' | 'upi' | 'cash';
  orderStatus: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  tableNumber?: string;
  customerNotes?: string;
  specialRequests?: string;
  estimatedTime?: number;
  deliveryTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  dish: Dish;
  quantity: number;
  price: number;
  specialInstructions?: string;
}

// Payment Types
export interface Payment {
  _id: string;
  order: string;
  restaurant: string;
  amount: number;
  currency: string;
  paymentMethod: 'razorpay' | 'stripe' | 'cash';
  paymentId?: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

// Analytics Types
export interface Analytics {
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  averageOrderValue: number;
  topDishes: Dish[];
  orderTrend: OrderTrend[];
}

export interface OrderTrend {
  date: string;
  orders: number;
  revenue: number;
}

// Subscription Types
export interface Subscription {
  _id: string;
  restaurant: string;
  plan: 'free' | 'starter' | 'pro' | 'enterprise';
  price: number;
  features: string[];
  maxDishes: number;
  maxOrders: number;
  isActive: boolean;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  statusCode: number;
}

// Dashboard Stats
export interface DashboardStats {
  totalOrders: number;
  totalDishes: number;
  totalRevenue: number;
  totalCustomers: number;
  recentOrders: Order[];
  topDishes: Dish[];
  orderChart: OrderTrend[];
}

// Review/Rating Types
export interface Review {
  _id: string;
  restaurant: string;
  dish?: string;
  customer: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

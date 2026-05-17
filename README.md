# MenuQR - Digital Video Menu & QR Ordering Platform

A modern, full-stack SaaS platform enabling unlimited restaurant, hotel, cafe, and bakery owners to create beautiful digital video menus with automated QR-based ordering systems.

## 🚀 Features

### Multi-Restaurant System
- Unlimited restaurant/hotel owners
- Separate dashboard for each owner
- Independent restaurant profiles
- Unique QR codes per restaurant
- Isolated menus and orders

### Restaurant Management
- Professional owner dashboard
- Real-time analytics and charts
- Order management system
- Menu management with video support
- Subscription management

### Customer Experience
- Beautiful responsive menu interface
- Auto-playing food videos
- Smooth animations and UI
- Search and filter functionality
- One-click ordering

### Advanced Features
- QR code generation (PNG/PDF)
- Payment integration (Razorpay/Stripe)
- WhatsApp integration
- Real-time order notifications
- Analytics dashboard
- Dark mode support

## 💻 Tech Stack

### Frontend
- **Next.js 15** - React framework
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn UI** - Component library
- **Zustand** - State management
- **Framer Motion** - Animations
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Firebase Auth** - OAuth
- **Cloudinary** - Image/Video storage

### DevOps
- **Docker** - Containerization
- **Vercel** - Frontend hosting
- **Render** - Backend hosting
- **MongoDB Atlas** - Database hosting

## 📁 Project Structure

```
MenuQR/
├── frontend/                 # Next.js 15 application
│   ├── app/                 # App router
│   ├── components/          # Reusable components
│   ├── lib/                 # Utilities
│   ├── store/              # Zustand stores
│   ├── types/              # TypeScript types
│   ├── hooks/              # Custom hooks
│   └── public/             # Static assets
│
├── backend/                 # Express.js server
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Route handlers
│   │   ├── models/         # MongoDB schemas
│   │   ├── middleware/     # Middleware
│   │   ├── utils/          # Utilities
│   │   └── config/         # Configuration
│   └── package.json
│
├── docs/                    # Documentation
└── docker-compose.yml       # Docker setup
```

## 🔧 Setup & Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- MongoDB connection string
- Cloudinary account
- Razorpay/Stripe account (optional)

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env.local
# Fill in environment variables
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Fill in environment variables
npm run dev
```

Visit `http://localhost:3000` for the frontend and `http://localhost:5000` for the backend API.

## 🌍 Environment Variables

### Backend (.env.local)
```
MONGODB_URI=mongodb+srv://user:password@cluster0.zytvykl.mongodb.net/?appName=Cluster0
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
FIREBASE_PROJECT_ID=your_firebase_project_id
PORT=5000
NODE_ENV=development
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_name
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
vercel deploy
```

### Backend (Render)
- Connect your GitHub repository
- Set environment variables
- Deploy with Render

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Restaurant Endpoints
- `POST /api/restaurants` - Create restaurant
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get restaurant details
- `PUT /api/restaurants/:id` - Update restaurant
- `DELETE /api/restaurants/:id` - Delete restaurant

### Menu Endpoints
- `POST /api/dishes` - Add dish
- `GET /api/dishes/:restaurantId` - Get restaurant dishes
- `PUT /api/dishes/:id` - Update dish
- `DELETE /api/dishes/:id` - Delete dish

### Order Endpoints
- `POST /api/orders` - Create order
- `GET /api/orders/:restaurantId` - Get restaurant orders
- `PUT /api/orders/:id` - Update order status
- `GET /api/orders/:id/details` - Get order details

### Payment Endpoints
- `POST /api/payments/razorpay` - Razorpay payment
- `POST /api/payments/verify` - Verify payment
- `GET /api/payments/history` - Payment history

## 📱 Pages

### Public Pages
- `/` - Landing page
- `/pricing` - Pricing page
- `/about` - About page
- `/contact` - Contact page
- `/login` - Login page
- `/signup` - Signup page
- `/menu/[qrCode]` - Customer menu page

### Owner Dashboard
- `/dashboard` - Overview
- `/dashboard/menu` - Menu management
- `/dashboard/orders` - Order management
- `/dashboard/analytics` - Analytics
- `/dashboard/settings` - Settings

### Admin Panel
- `/admin` - Admin overview
- `/admin/restaurants` - Manage restaurants
- `/admin/subscriptions` - Manage subscriptions
- `/admin/analytics` - Global analytics

## 🔐 Security Features

- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Input validation and sanitization
- XSS protection with CSP headers
- CORS configuration
- Secure HTTP headers with Helmet
- Protected routes with middleware
- File upload validation

## 🎨 UI/UX Features

- Glassmorphism design
- Smooth animations with Framer Motion
- Responsive design (Mobile, Tablet, Desktop)
- Dark mode support
- Loading skeletons
- Toast notifications
- Modal dialogs
- Dropdown menus
- Form validation

## 📊 Database Schema

### Users
```javascript
{
  _id: ObjectId,
  email: String,
  password: String,
  name: String,
  phone: String,
  role: String (owner/admin/customer),
  restaurants: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

### Restaurants
```javascript
{
  _id: ObjectId,
  owner: ObjectId,
  name: String,
  logo: String,
  banner: String,
  address: String,
  phone: String,
  whatsapp: String,
  openingHours: Object,
  categories: [String],
  qrCode: String,
  subscriptionPlan: String,
  totalOrders: Number,
  totalRevenue: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Dishes
```javascript
{
  _id: ObjectId,
  restaurant: ObjectId,
  name: String,
  video: String,
  thumbnail: String,
  price: Number,
  offerPrice: Number,
  category: String,
  prepTime: Number,
  tags: [String],
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Orders
```javascript
{
  _id: ObjectId,
  restaurant: ObjectId,
  customer: ObjectId,
  items: [Object],
  totalAmount: Number,
  status: String (pending/confirmed/preparing/ready/delivered),
  tableNumber: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 📞 Support

For support, email support@menuqr.com or open an issue on GitHub.

## 🙏 Acknowledgments

- Inspired by Swiggy, Zomato, and Stripe
- Built with modern web technologies
- Icons by Lucide React
- UI components from Shadcn UI

---

**Made with ❤️ for restaurants and food businesses**

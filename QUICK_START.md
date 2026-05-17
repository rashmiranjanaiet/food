# MenuQR Quick Start Guide

Get MenuQR running in 5 minutes!

## Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB (local or Atlas)
- Git

## Option 1: Local Setup (Recommended for Development)

### 1. Clone the Repository

```bash
git clone https://github.com/menuqr/menuqr.git
cd food
```

### 2. Setup Backend

```bash
cd backend
cp .env.example .env.local
npm install
```

Edit `.env.local` and add your MongoDB URI:

```env
MONGODB_URI=mongodb://localhost:27017/menuqr
JWT_SECRET=your_secret_key_here
```

Start backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Setup Frontend

In a new terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Start frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

### 4. Access the App

Open `http://localhost:3000` in your browser.

## Option 2: Docker Setup (Recommended for Production)

### 1. Prerequisites

- Docker
- Docker Compose

### 2. Setup Environment

```bash
cp backend/.env.example backend/.env.local
cp frontend/.env.example frontend/.env.local
```

Edit both `.env.local` files with your settings.

### 3. Run with Docker Compose

```bash
docker-compose up -d
```

Wait for services to start (2-3 minutes).

### 4. Access the App

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- MongoDB: `mongodb://root:password@localhost:27017/menuqr?authSource=admin`

### 5. View Logs

```bash
docker-compose logs -f
```

### 6. Stop Services

```bash
docker-compose down
```

## First Steps

### 1. Create an Account

1. Go to `http://localhost:3000`
2. Click "Get Started"
3. Sign up as "owner"
4. Fill in your details

### 2. Create a Restaurant

1. Go to Dashboard
2. Click "Create Restaurant"
3. Fill in restaurant details
4. Click "Create"

### 3. Add Dishes

1. Go to "Menu Management"
2. Click "Add Dish"
3. Upload video/image
4. Fill in dish details
5. Click "Save"

### 4. Generate QR Code

1. Go to "QR Code"
2. Click "Generate QR"
3. Download or print

### 5. Share Menu

Share the QR code:
- Print on tables
- Display on screens
- Share online
- Customers scan and order!

## Configuration

### MongoDB Setup

#### Option A: MongoDB Atlas (Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account
3. Create cluster
4. Add user credentials
5. Get connection string
6. Add to `.env`:

```
MONGODB_URI=mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/menuqr
```

#### Option B: Local MongoDB

```bash
# Install MongoDB Community Edition
# Then run:
mongod

# Connection string
MONGODB_URI=mongodb://localhost:27017/menuqr
```

### Cloudinary Setup (For Image/Video Uploads)

1. Go to [Cloudinary](https://cloudinary.com)
2. Sign up for free
3. Get credentials from Dashboard
4. Add to `.env`:

```env
CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Razorpay Setup (For Payments)

1. Go to [Razorpay](https://razorpay.com)
2. Create account
3. Get API keys
4. Add to `.env`:

```env
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

## Project Structure

```
food/
├── frontend/          # Next.js app
│   ├── app/          # Pages & routes
│   ├── components/   # React components
│   ├── lib/          # Utilities
│   ├── store/        # Zustand stores
│   └── types/        # TypeScript types
├── backend/          # Express.js server
│   ├── src/
│   │   ├── routes/   # API routes
│   │   ├── controllers/
│   │   ├── models/   # MongoDB schemas
│   │   └── utils/    # Helper functions
│   └── package.json
└── docs/             # Documentation
```

## Common Commands

### Frontend

```bash
cd frontend

# Development
npm run dev

# Build
npm run build

# Start production build
npm start

# Type check
npm run type-check

# Lint
npm run lint
```

### Backend

```bash
cd backend

# Development
npm run dev

# Production
npm start

# Lint
npm run lint
```

## Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### MongoDB Connection Error

- Check MongoDB URI
- Verify credentials
- Ensure IP is whitelisted (Atlas)
- Check network connectivity

### Environment Variables Not Loading

- Ensure `.env.local` exists
- Restart dev server
- Check variable names (no typos)
- Frontend vars must start with `NEXT_PUBLIC_`

### CORS Errors

- Update `FRONTEND_URL` in backend `.env`
- Update `NEXT_PUBLIC_API_URL` in frontend `.env`
- Verify URLs match exactly

### Dependencies Issues

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

### Deploy Frontend

```bash
# Vercel deployment
npm i -g vercel
cd frontend
vercel deploy --prod
```

### Deploy Backend

- Push to GitHub
- Connect to Render
- Set environment variables
- Deploy automatically

See [DEPLOYMENT.md](../DEPLOYMENT.md) for detailed guide.

## API Overview

### Authentication

- `POST /api/auth/signup` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get profile

### Restaurants

- `POST /api/restaurants` - Create
- `GET /api/restaurants` - List
- `GET /api/restaurants/:id` - Get details
- `PUT /api/restaurants/:id` - Update
- `DELETE /api/restaurants/:id` - Delete

### Dishes

- `POST /api/dishes` - Add dish
- `GET /api/dishes` - List dishes
- `PUT /api/dishes/:id` - Update
- `DELETE /api/dishes/:id` - Delete

### Orders

- `POST /api/orders` - Create order
- `GET /api/orders` - List orders
- `PUT /api/orders/:id` - Update status

See [API.md](./API.md) for complete documentation.

## Support

- GitHub Issues: [MenuQR Issues](https://github.com/menuqr/menuqr/issues)
- Email: support@menuqr.com
- Documentation: [Docs](./README.md)

## License

MIT License - See LICENSE file

## Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open Pull Request

Happy coding! 🚀

# MenuQR Deployment Guide

## Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Docker Deployment](#docker-deployment)
3. [Vercel Frontend Deployment](#vercel-frontend-deployment)
4. [Render Backend Deployment](#render-backend-deployment)
5. [Environment Variables](#environment-variables)
6. [Database Setup](#database-setup)
7. [Third-party Services Setup](#third-party-services-setup)

## Local Development Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB Atlas account (or local MongoDB)
- Git

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Visit `http://localhost:3000`

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env.local
npm run dev
```

Server runs on `http://localhost:5000`

## Docker Deployment

### Build and Run with Docker Compose

```bash
# Build all services
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### MongoDB Connection

- URL: `mongodb://root:password@mongodb:27017/menuqr?authSource=admin`
- Username: `root`
- Password: `password`

## Vercel Frontend Deployment

### Step 1: Connect Repository

1. Go to [Vercel](https://vercel.com)
2. Click "New Project"
3. Connect your GitHub repository
4. Select the `frontend` directory

### Step 2: Set Environment Variables

In Vercel Dashboard → Settings → Environment Variables:

```
NEXT_PUBLIC_API_URL=https://your-backend-url/api
NEXT_PUBLIC_APP_URL=https://your-vercel-url.vercel.app
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_key_id
```

### Step 3: Deploy

```bash
# Manual deployment
vercel deploy --prod

# Or push to GitHub and Vercel auto-deploys
```

## Render Backend Deployment

### Step 1: Create Account

1. Go to [Render](https://render.com)
2. Sign up with GitHub
3. Create new Web Service

### Step 2: Connect Repository

1. Select your GitHub repo
2. Set name: `menuqr-backend`
3. Set branch: `main`

### Step 3: Configure Service

- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment**: Node
- **Node Version**: 18

### Step 4: Set Environment Variables

In Render Dashboard → Environment:

```
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/menuqr?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_change_this
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
FRONTEND_URL=https://your-vercel-url.vercel.app
```

### Step 5: Deploy

Click "Create Web Service" to deploy.

## Environment Variables

### Frontend (.env.local)

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=xxx
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=xxx
NEXT_PUBLIC_FIREBASE_PROJECT_ID=xxx

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=xxx

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=xxx
```

### Backend (.env.local)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/menuqr

# Authentication
JWT_SECRET=your_jwt_secret_key
REFRESH_TOKEN_SECRET=your_refresh_token_secret

# Cloudinary
CLOUDINARY_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx

# Razorpay
RAZORPAY_KEY_ID=xxx
RAZORPAY_KEY_SECRET=xxx

# URLs
FRONTEND_URL=http://localhost:3000
```

## Database Setup

### MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create an account
3. Create a new cluster
4. Set up database user
5. Get connection string
6. Add IP to whitelist (or allow all)
7. Update `MONGODB_URI` in `.env`

Example connection string:
```
mongodb+srv://username:password@cluster0.zytvykl.mongodb.net/?appName=Cluster0
```

### Local MongoDB

```bash
# Install MongoDB
# macOS
brew install mongodb-community

# Windows
# Download from https://www.mongodb.com/try/download/community

# Start MongoDB
mongod

# Connection string
MONGODB_URI=mongodb://localhost:27017/menuqr
```

## Third-party Services Setup

### Cloudinary (File Upload)

1. Go to [Cloudinary](https://cloudinary.com)
2. Sign up for free account
3. Get credentials from Dashboard:
   - Cloud Name
   - API Key
   - API Secret
4. Add to `.env`:

```env
CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Razorpay (Payments)

1. Go to [Razorpay](https://razorpay.com)
2. Create account
3. Go to Settings → API Keys
4. Get:
   - Key ID
   - Key Secret
5. Add to `.env`:

```env
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### Firebase (Authentication)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create new project
3. Enable Google authentication
4. Get configuration from Project Settings
5. Add to `.env`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=xxx
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=xxx
NEXT_PUBLIC_FIREBASE_PROJECT_ID=xxx
```

## Monitoring & Logs

### Vercel Logs
```bash
vercel logs
```

### Render Logs

View in Render Dashboard → Logs

### MongoDB Logs

View in MongoDB Atlas Dashboard

## Troubleshooting

### CORS Issues

Update `backend/src/server.js`:
```javascript
cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
})
```

### Database Connection Issues

- Verify MongoDB URI is correct
- Check IP whitelist in MongoDB Atlas
- Ensure credentials are correct
- Test connection with MongoDB Compass

### Environment Variables Not Loading

- Ensure `.env.local` file exists
- Variables must start with `NEXT_PUBLIC_` for frontend
- Restart dev server after changes
- Check for typos in variable names

### File Upload Issues

- Verify Cloudinary credentials
- Check CORS settings in Cloudinary
- Ensure file size is within limits
- Check network connection

## Performance Optimization

### Frontend

```bash
# Build optimization
npm run build

# Check bundle size
npm run analyze
```

### Backend

- Enable caching headers
- Use MongoDB indexes
- Implement rate limiting
- Use compression middleware

## Security Checklist

- ✅ Change all default passwords
- ✅ Set strong JWT_SECRET
- ✅ Enable HTTPS
- ✅ Set up CORS properly
- ✅ Use environment variables
- ✅ Enable database authentication
- ✅ Set up rate limiting
- ✅ Use Helmet for security headers
- ✅ Validate all user input
- ✅ Use HTTPS for external APIs

## Support

For issues and support:
- Email: support@menuqr.com
- GitHub Issues: [MenuQR Issues](https://github.com/menuqr/menuqr)
- Documentation: [MenuQR Docs](https://docs.menuqr.com)

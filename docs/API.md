# MenuQR API Documentation

## Base URL

- Development: `http://localhost:5000/api`
- Production: `https://api.menuqr.com/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Response Format

All API responses follow this format:

```json
{
  "success": true,
  "message": "Success message",
  "data": {},
  "statusCode": 200
}
```

## Auth Endpoints

### POST /auth/signup

Register a new user.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "role": "owner"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {...},
    "token": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

### POST /auth/login

Login user.

**Request:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {...},
    "token": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

### GET /auth/me (Protected)

Get current user.

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "owner",
    ...
  }
}
```

### POST /auth/logout (Protected)

Logout user.

## Restaurant Endpoints

### POST /restaurants (Protected)

Create restaurant.

**Request:**
```json
{
  "name": "My Restaurant",
  "description": "Description",
  "address": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "phone": "9876543210",
  "cuisines": ["Indian", "Chinese"]
}
```

### GET /restaurants

Get all restaurants (public).

**Query Parameters:**
- `city` - Filter by city
- `cuisine` - Filter by cuisine
- `search` - Search query
- `skip` - Pagination offset (default: 0)
- `limit` - Results per page (default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "restaurants": [...],
    "total": 100,
    "skip": 0,
    "limit": 10
  }
}
```

### GET /restaurants/:id

Get restaurant details.

### GET /restaurants/owner/me (Protected)

Get restaurants owned by current user.

### PUT /restaurants/:id (Protected)

Update restaurant.

### DELETE /restaurants/:id (Protected)

Delete restaurant.

### POST /restaurants/:id/qr (Protected)

Generate QR code for restaurant.

**Response:**
```json
{
  "success": true,
  "data": {
    "qrCode": "data:image/png;base64,...",
    "restaurantId": "...",
    "menuUrl": "https://menuqr.com/menu/..."
  }
}
```

## Dish Endpoints

### POST /dishes (Protected)

Create dish.

**Request:**
```json
{
  "restaurantId": "restaurant_id",
  "name": "Biryani",
  "description": "Fragrant rice with meat",
  "price": 250,
  "offerPrice": 200,
  "category": "Main Course",
  "preparationTime": 20,
  "isVeg": false,
  "tags": ["popular", "spicy"]
}
```

### GET /dishes

Get dishes (public).

**Query Parameters:**
- `restaurantId` - Filter by restaurant
- `category` - Filter by category
- `isVeg` - Filter vegetarian
- `search` - Search query
- `skip` - Pagination offset
- `limit` - Results per page

### GET /dishes/:id

Get dish details.

### PUT /dishes/:id (Protected)

Update dish.

### DELETE /dishes/:id (Protected)

Delete dish.

### GET /dishes/search

Search dishes.

**Query Parameters:**
- `q` - Search query
- `restaurantId` - Restaurant filter

## Order Endpoints

### POST /orders

Create order (public).

**Request:**
```json
{
  "restaurantId": "restaurant_id",
  "items": [
    {
      "dishId": "dish_id",
      "quantity": 2,
      "specialInstructions": "No onions"
    }
  ],
  "subtotal": 500,
  "tax": 50,
  "totalAmount": 550,
  "paymentMethod": "card",
  "customerInfo": {
    "name": "John",
    "phone": "9876543210",
    "email": "john@example.com"
  },
  "tableNumber": "5"
}
```

### GET /orders (Protected)

Get orders.

**Query Parameters:**
- `restaurantId` - Filter by restaurant
- `status` - Order status
- `paymentStatus` - Payment status

### GET /orders/:id

Get order details.

### PUT /orders/:id (Protected)

Update order status.

**Request:**
```json
{
  "status": "preparing",
  "notes": "Order started"
}
```

### POST /orders/:id/cancel (Protected)

Cancel order.

## Payment Endpoints

### POST /payments/razorpay/order

Create Razorpay order.

**Request:**
```json
{
  "orderId": "order_id",
  "amount": 550,
  "restaurantId": "restaurant_id"
}
```

### POST /payments/razorpay/verify

Verify Razorpay payment.

**Request:**
```json
{
  "razorpayOrderId": "razorpay_order_id",
  "razorpayPaymentId": "razorpay_payment_id",
  "razorpaySignature": "signature",
  "paymentId": "payment_id",
  "orderId": "order_id"
}
```

### GET /payments/history/:restaurantId (Protected)

Get payment history.

## Analytics Endpoints

### GET /analytics/dashboard/:restaurantId (Protected)

Get dashboard stats.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalOrders": 150,
    "totalDishes": 50,
    "totalRevenue": 50000,
    "todayOrders": 5,
    "recentOrders": [...],
    "topDishes": [...],
    "rating": 4.5
  }
}
```

### GET /analytics/orders/:restaurantId (Protected)

Get order statistics.

**Query Parameters:**
- `days` - Number of days (default: 7)

### GET /analytics/revenue/:restaurantId (Protected)

Get revenue statistics.

## Error Handling

All errors return appropriate HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

**Error Response:**
```json
{
  "success": false,
  "message": "Error message",
  "error": "Error type",
  "statusCode": 400
}
```

## Rate Limiting

- Default: 100 requests per 15 minutes
- Auth endpoints: 5 requests per 15 minutes
- Payment endpoints: 20 requests per hour

## WebSocket Events (Real-time)

Connect to: `ws://localhost:5000`

### Events

- `new-order` - New order received
- `order-status-update` - Order status changed
- `order-updated` - Order updated

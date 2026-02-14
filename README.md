# FinEdge - Personal Finance & Expense Tracker API

A RESTful API backend for personal finance tracking built with Node.js and Express, featuring user authentication, transaction management, analytics, and AI-powered insights.

## 🚀 Features

- ✅ User registration and authentication (JWT)
- ✅ CRUD operations for transactions (income/expense)
- ✅ Financial analytics and reports
- ✅ Monthly trends and forecasting
- ✅ Budget tracking and status
- ✅ AI-powered savings tips
- ✅ Auto-categorization of transactions
- ✅ Anomaly detection
- ✅ Rate limiting
- ✅ In-memory caching with TTL
- ✅ CORS enabled
- ✅ Request logging
- ✅ Error handling

## 📁 Project Structure

```
finedge-api/
├── src/
│   ├── app.js                      # Main application entry point
│   ├── routes/
│   │   ├── userRoutes.js           # User authentication routes
│   │   ├── transactionRoutes.js    # Transaction CRUD routes
│   │   └── analyticsRoutes.js      # Analytics and AI routes
│   ├── controllers/
│   │   ├── userController.js       # User request handlers
│   │   └── transactionController.js # Transaction request handlers
│   ├── services/
│   │   ├── userService.js          # User business logic
│   │   └── transactionService.js   # Transaction business logic
│   ├── models/
│   │   ├── userModel.js            # User data model
│   │   └── transactionModel.js     # Transaction data model
│   ├── middleware/
│   │   ├── auth.js                 # JWT authentication
│   │   ├── errorHandler.js         # Global error handler
│   │   ├── logger.js               # Request logger
│   │   ├── validator.js            # Input validation
│   │   ├── rateLimiter.js          # Rate limiting
│   │   └── cors.js                 # CORS handler
│   ├── utils/
│   │   ├── analytics.js            # Analytics utilities
│   │   ├── aiHelper.js             # AI features
│   │   └── cacheService.js         # In-memory cache
│   └── data/
│       ├── users.json              # User data storage
│       └── transactions.json       # Transaction data storage
├── package.json
├── .env
├── .env.example
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Step 1: Clone and Install

```bash
# Navigate to project directory
cd finedge-api

# Install dependencies
npm install
```

### Step 2: Configure Environment

Create a `.env` file in the root directory (or copy from `.env.example`):

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
CACHE_TTL=300
```

### Step 3: Start the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3000`

### Step 4: Verify Installation

Test the health endpoint:

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "success": true,
  "message": "FinEdge API is running",
  "timestamp": "2024-02-14T10:30:00.000Z",
  "environment": "development"
}
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 👤 User Endpoints

### 1. Register User
**POST** `/api/users/register`

Request body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "budget": 5000,
  "savingsTarget": 1000
}
```

Response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "budget": 5000,
      "savingsTarget": 1000
    },
    "token": "jwt_token_here"
  }
}
```

### 2. Login
**POST** `/api/users/login`

Request body:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. Get Profile (Protected)
**GET** `/api/users/profile`

Headers: `Authorization: Bearer <token>`

### 4. Update Profile (Protected)
**PATCH** `/api/users/profile`

Headers: `Authorization: Bearer <token>`

Request body:
```json
{
  "name": "John Updated",
  "budget": 6000,
  "savingsTarget": 1500
}
```

### 5. Delete Account (Protected)
**DELETE** `/api/users/account`

Headers: `Authorization: Bearer <token>`

---

## 💰 Transaction Endpoints

All transaction endpoints require authentication.

### 1. Create Transaction
**POST** `/api/transactions`

Headers: `Authorization: Bearer <token>`

Request body:
```json
{
  "type": "expense",
  "category": "food",
  "amount": 50.00,
  "description": "Dinner at restaurant",
  "date": "2024-02-14T18:30:00.000Z"
}
```

### 2. Get All Transactions
**GET** `/api/transactions`

Headers: `Authorization: Bearer <token>`

Query parameters (optional):
- `type`: Filter by 'income' or 'expense'
- `category`: Filter by category
- `startDate`: Start date (ISO format)
- `endDate`: End date (ISO format)

Example:
```
GET /api/transactions?type=expense&category=food
```

### 3. Get Single Transaction
**GET** `/api/transactions/:id`

Headers: `Authorization: Bearer <token>`

### 4. Update Transaction
**PATCH** `/api/transactions/:id`

Headers: `Authorization: Bearer <token>`

Request body:
```json
{
  "amount": 60.00,
  "description": "Updated description"
}
```

### 5. Delete Transaction
**DELETE** `/api/transactions/:id`

Headers: `Authorization: Bearer <token>`

---

## 📊 Analytics Endpoints

All analytics endpoints require authentication.

### 1. Summary (Cached)
**GET** `/api/analytics/summary`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "success": true,
  "data": {
    "totalIncome": 5000,
    "totalExpenses": 3000,
    "balance": 2000,
    "transactionCount": 45
  },
  "cached": false
}
```

### 2. Monthly Summary
**GET** `/api/analytics/summary/monthly?year=2024&month=2`

Headers: `Authorization: Bearer <token>`

### 3. Category Statistics
**GET** `/api/analytics/categories`

Headers: `Authorization: Bearer <token>`

### 4. Monthly Trends
**GET** `/api/analytics/trends?months=6`

Headers: `Authorization: Bearer <token>`

### 5. Top Categories
**GET** `/api/analytics/top-categories?type=expense&limit=5`

Headers: `Authorization: Bearer <token>`

### 6. Spending Pattern
**GET** `/api/analytics/spending-pattern`

Headers: `Authorization: Bearer <token>`

### 7. Budget Status
**GET** `/api/analytics/budget-status`

Headers: `Authorization: Bearer <token>`

### 8. Financial Forecast
**GET** `/api/analytics/forecast?months=3`

Headers: `Authorization: Bearer <token>`

---

## 🤖 AI-Powered Features

### 1. Savings Tips
**GET** `/api/analytics/ai/savings-tips`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "success": true,
  "data": [
    "Your food spending is 35% of total expenses. Consider setting a monthly limit.",
    "By reducing your spending by 10%, you could save $200 per month!",
    "Great job! You're saving 25% of your income."
  ]
}
```

### 2. Budget Suggestion
**GET** `/api/analytics/ai/suggest-budget`

Headers: `Authorization: Bearer <token>`

### 3. Anomaly Detection
**GET** `/api/analytics/ai/anomalies`

Headers: `Authorization: Bearer <token>`

### 4. Auto-Categorize
**POST** `/api/analytics/ai/categorize`

Headers: `Authorization: Bearer <token>`

Request body:
```json
{
  "description": "Pizza delivery"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "category": "food"
  }
}
```

---

## 🧪 Testing with cURL

### Register and Login Flow

```bash
# 1. Register a new user
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "budget": 5000
  }'

# Save the token from response

# 2. Create a transaction
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "type": "expense",
    "category": "food",
    "amount": 50,
    "description": "Lunch"
  }'

# 3. Get all transactions
curl -X GET http://localhost:3000/api/transactions \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 4. Get summary
curl -X GET http://localhost:3000/api/analytics/summary \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 5. Get AI savings tips
curl -X GET http://localhost:3000/api/analytics/ai/savings-tips \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🏗️ Architecture

### MVC Pattern
- **Models**: Data access layer (JSON file operations)
- **Services**: Business logic layer
- **Controllers**: Request/response handling
- **Routes**: Endpoint definitions

### Middleware Chain
1. CORS → Enable cross-origin requests
2. Body Parser → Parse JSON/URL-encoded data
3. Logger → Log all requests
4. Rate Limiter → Prevent abuse
5. Route Handlers → Process requests
6. Error Handler → Catch and format errors

### Key Features Implementation

#### 1. JWT Authentication
- Secure password hashing with bcrypt
- Token-based authentication
- Token expiration handling

#### 2. Rate Limiting
- In-memory request tracking
- Configurable window and limits
- Per-IP address limiting

#### 3. Caching
- TTL-based cache expiry
- Automatic cleanup
- Cache hit/miss tracking

#### 4. AI Features
- Auto-categorization using keyword matching
- Spending pattern analysis
- Anomaly detection using statistical methods
- Personalized savings tips

---

## 🎯 Bonus Features Implemented

### ✅ Analytics & Reporting
- Total income, expenses, and balance
- Filter by category/date
- Monthly trends
- Category breakdown
- Spending patterns

### ✅ AI & Automation
- Savings tips based on spending
- Budget suggestions
- Auto-categorization
- Anomaly detection

### ✅ Data Persistence
- JSON file-based storage
- Async file operations
- Error handling

### ✅ Advanced Middleware
- Rate limiter
- CORS support
- Request logging
- In-memory cache with TTL

---

## 📝 Error Handling

All errors return a consistent format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `429`: Too Many Requests
- `500`: Server Error

---

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation
- Rate limiting
- CORS protection
- Error message sanitization

---

## 🚀 Deployment Tips

1. Change `JWT_SECRET` to a strong random string
2. Set `NODE_ENV=production`
3. Use a process manager (PM2, nodemon)
4. Set up proper logging
5. Consider moving to MongoDB for production
6. Add HTTPS/SSL
7. Implement proper backup strategy

---

## 📦 Dependencies

- **express**: Web framework
- **dotenv**: Environment variables
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **uuid**: Unique ID generation

---

## 🎓 Learning Outcomes

This project demonstrates:
- RESTful API design
- MVC architecture
- Async/await patterns
- Middleware implementation
- JWT authentication
- Error handling
- Data validation
- File system operations
- Business logic separation
- Clean code practices

---

## 📄 License

MIT License

---

## 👨‍💻 Author

FinEdge API - Personal Finance Tracker

---

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

## 📞 Support

For issues and questions, please create an issue in the repository.

# 🛡️ FaceShield Backend - API Documentation

## Overview

This is the Node.js backend for the FaceShield biometric face recognition system. It handles:
- User authentication (signup/login)
- Face verification and encoding
- Event logging
- Admin monitoring and suspicious face management
- Integration with Python AI engine

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB (Atlas or local)
- Python AI Engine (running on port 5001)

### Installation

```bash
# Install dependencies
npm install

# Update .env with your MongoDB URI
# Edit .env file and add your connection string

# Start development server
npm run dev

# Or start production server
npm start
```

Your backend will run on `http://localhost:5000`

---

## 📁 Project Structure

```
backend/
├── config/
│   └── db.js                 # MongoDB connection
├── models/
│   ├── User.js               # User schema
│   ├── FacialEncoding.js      # Face encoding storage
│   ├── Event.js               # Event logging
│   └── SuspiciousFace.js       # Caught unauthorized faces
├── routes/
│   ├── auth.routes.js         # Signup, login endpoints
│   ├── face.routes.js         # Face verification endpoints
│   ├── event.routes.js        # Event logging endpoints
│   └── monitoring.routes.js   # Admin monitoring endpoints
├── middleware/
│   ├── auth.js                # JWT verification
│   └── upload.js              # Multer file upload config
├── utils/
│   └── jwt.js                 # JWT token utilities
├── uploads/
│   └── suspicious-faces/      # Stores caught face images
├── .env                       # Environment variables
├── server.js                  # Main server entry point
└── package.json               # Dependencies
```

---

## 🔑 Authentication

All protected endpoints require a JWT token in the header:

```
Authorization: Bearer <token>
```

Tokens are issued after login and expire in 7 days.

---

## 📡 API Endpoints

### 🔐 Authentication Routes (`/api/auth`)

#### Signup
```
POST /api/auth/signup
Body: {
  username: string,
  email: string,
  password: string
}
Response: {
  success: boolean,
  token: string,
  user: { id, username, email, role }
}
```

#### Login
```
POST /api/auth/login
Body: {
  username: string,
  password: string
}
Response: {
  success: boolean,
  token: string,
  user: { id, username, email, role, isFaceRegistered }
}
```

#### Get Current User
```
GET /api/auth/me
Headers: Authorization: Bearer <token>
Response: {
  success: boolean,
  user: { id, username, email, role, isFaceRegistered }
}
```

---

### 👤 Face Routes (`/api`)

#### Verify Face (Called every 5-10 seconds)
```
POST /api/verify-face
Content-Type: multipart/form-data
Headers: Authorization: Bearer <token>
Body: {
  image: File (from webcam),
  userId: string
}
Response: {
  success: boolean,
  status: "VALID" | "INVALID" | "NO_FACE",
  confidence: 0-100,
  timestamp: ISO date
}
```

#### Register Face
```
POST /api/register-face
Content-Type: multipart/form-data
Headers: Authorization: Bearer <token>
Body: {
  image: File (face photo)
}
Response: {
  success: boolean,
  message: string,
  encoding: [0.2, 0.5, ...] // First 5 dimensions
}
```

#### Report Suspicious Face
```
POST /api/report-suspicious-face
Content-Type: multipart/form-data
Headers: Authorization: Bearer <token>
Body: {
  image: File (suspicious face),
  userId: string,
  confidence: number (0-100)
}
Response: {
  success: boolean,
  message: string,
  reportId: string
}
```

---

### 📊 Event Routes (`/api`)

#### Log Event
```
POST /api/log-event
Headers: Authorization: Bearer <token>
Body: {
  userId: string,
  status: "VALID" | "INVALID" | "NO_FACE" | "ERROR",
  confidence: number,
  timestamp: ISO date
}
Response: {
  success: boolean,
  message: string,
  eventId: string
}
```

#### Get User Events
```
GET /api/events/user/:userId?limit=50&offset=0
Headers: Authorization: Bearer <token>
Response: {
  success: boolean,
  events: [...],
  pagination: { total, limit, offset }
}
```

#### Get All Events (Admin only)
```
GET /api/events/all?limit=100&offset=0&status=VALID&dateFrom=2024-01-01&dateTo=2024-01-31
Headers: Authorization: Bearer <token>
Response: {
  success: boolean,
  events: [...],
  pagination: { total, limit, offset }
}
```

---

### 🔍 Monitoring Routes (`/api/monitoring`) - Admin Only

#### Get Dashboard Statistics
```
GET /api/monitoring/stats?dateFrom=2024-01-01&dateTo=2024-01-31
Headers: Authorization: Bearer <token>
Response: {
  success: boolean,
  statistics: {
    totalUsers: number,
    activeSessions: number,
    securityAlerts: number,
    unreviewedAlerts: number,
    highThreatAlerts: number,
    failedVerifications: number
  }
}
```

#### Get System Alerts
```
GET /api/monitoring/alerts?limit=20
Headers: Authorization: Bearer <token>
Response: {
  success: boolean,
  alerts: [...],
  total: number
}
```

#### Get Suspicious Faces
```
GET /api/monitoring/suspicious-faces?limit=30&offset=0&userId=xxx&threatLevel=HIGH&isReviewed=false
Headers: Authorization: Bearer <token>
Response: {
  success: boolean,
  faces: [...],
  pagination: { total, limit, offset }
}
```

#### Get Specific Suspicious Face
```
GET /api/monitoring/suspicious-faces/:faceId
Headers: Authorization: Bearer <token>
Response: {
  success: boolean,
  face: { id, username, imageUrl, confidenceScore, ... }
}
```

#### Review Suspicious Face
```
PUT /api/monitoring/suspicious-faces/:faceId/review
Headers: Authorization: Bearer <token>
Body: {
  notes: string,
  threatLevel: "LOW" | "MEDIUM" | "HIGH"
}
Response: {
  success: boolean,
  message: string,
  face: {...}
}
```

#### Delete Suspicious Face
```
DELETE /api/monitoring/suspicious-faces/:faceId
Headers: Authorization: Bearer <token>
Response: {
  success: boolean,
  message: string
}
```

#### Download Suspicious Face Image
```
GET /api/monitoring/suspicious-faces/:faceId/image
Headers: Authorization: Bearer <token>
Response: Binary image file
```

---

## 🗄️ MongoDB Connection

Update `.env` with your MongoDB connection string:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/faceshield?retryWrites=true&w=majority
```

### Collections Created:
- `users` - User accounts and authentication
- `facialencodings` - 128-D facial vectors
- `events` - All verification events
- `suspiciousfaces` - Caught unauthorized faces

---

## 🐍 Python AI Engine Integration

The backend expects the Python AI engine to be running on `http://localhost:5001`

### Python Engine Endpoints (you need to build these):

**Generate Facial Encoding:**
```
POST http://localhost:5001/api/generate-encoding
Body: { image: base64 or file }
Response: { encoding: [0.1, 0.2, ..., length 128] }
```

**Verify Face Match:**
```
POST http://localhost:5001/api/verify-face
Body: { 
  image: base64 or file,
  encoding: [0.1, 0.2, ..., length 128]
}
Response: { 
  confidence: 0-100,
  match: boolean
}
```

Currently, the backend has **placeholder functions** for AI verification. Replace these with actual calls to your Python engine.

---

## 🔒 Security Features

- **Password Hashing**: bcryptjs (10 salt rounds)
- **JWT Authentication**: 7-day expiration
- **File Upload Validation**: Only image files, 5MB max size
- **Role-Based Access Control**: Admin vs User roles
- **Request Validation**: express-validator
- **CORS Protection**: Configured for frontend
- **Automatic File Cleanup**: Temporary files deleted after use

---

## 📝 Environment Variables

```env
# Database
MONGODB_URI=...

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_secret_key_here

# AI Engine
PYTHON_ENGINE_URL=http://localhost:5001

# File Upload
MAX_FILE_SIZE=5242880        # 5MB
UPLOAD_DIR=./uploads/suspicious-faces

# CORS
FRONTEND_URL=http://localhost:5176
```

---

## 🚦 Health Check

```
GET http://localhost:5000/api/health
Response: {
  status: "Backend Server is Running ✅",
  timestamp: "2024-02-15T10:30:00Z"
}
```

---

## ⚙️ Development

```bash
# Watch mode with nodemon
npm run dev

# Production mode
npm start

# Install new packages
npm install <package-name>
```

---

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Check your MongoDB URI in .env
- Ensure MongoDB is running
- Check firewall/network access

**JWT Errors:**
- Token may have expired (7 days)
- User token might not match userId
- Check Authorization header format

**File Upload Issues:**
- Max file size: 5MB
- Only image files allowed
- Check `/uploads` directory exists

**Python AI Engine Not Responding:**
- Ensure Python server is running on port 5001
- Check network connectivity
- Verify endpoint URLs in code

---

## 📚 Next Steps

1. **Replace AI Placeholders:**
   - Update `simulateAIVerification()` in face.routes.js
   - Update `generateFacialEncoding()` in face.routes.js
   - Implement actual calls to Python engine

2. **Add WebSocket Support:**
   - Real-time admin notifications
   - Live event streaming

3. **Database Backups:**
   - Setup automated MongoDB backups
   - Implement data retention policies

4. **Testing:**
   - Add Jest/Mocha test suite
   - API endpoint testing

5. **Deployment:**
   - Docker containerization
   - AWS/Heroku/DigitalOcean deployment

---

## 📞 Support

For issues or questions, check the frontend repository or contact the FYP team.

---

**Status**: ✅ Backend Framework Complete - Ready for AI Engine Integration

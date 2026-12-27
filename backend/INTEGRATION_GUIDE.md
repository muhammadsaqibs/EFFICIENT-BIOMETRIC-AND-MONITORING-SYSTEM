# 🔗 Frontend ↔ Backend Integration Guide

## System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        USER DEVICE                               │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  React Frontend (localhost:5176)                           │  │
│  │  ├─ Login Page                                             │  │
│  │  ├─ Signup Page                                            │  │
│  │  ├─ Face Registration (1st time)                           │  │
│  │  └─ User Dashboard (continuous verification)              │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              ↕                                     │
│                        HTTP/REST API                              │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│                   NODE.JS BACKEND                                │
│                  (localhost:5000)                                │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Express Server                                             │  │
│  │ ├─ Auth Routes (signup/login)                             │  │
│  │ ├─ Face Verification Routes                              │  │
│  │ ├─ Event Logging Routes                                  │  │
│  │ └─ Admin Monitoring Routes                               │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              ↕                                     │
│                        File System                                │
│                    (suspicious-faces/)                            │
│                              ↕                                     │
│                        Database                                   │
│                      (MongoDB Atlas)                              │
└──────────────────────────────────────────────────────────────────┘
                              ↓
┌──────────────────────────────────────────────────────────────────┐
│               PYTHON AI ENGINE (localhost:5001)                  │
│  ├─ Face Detection (OpenCV)                                      │
│  ├─ Facial Encoding (FaceNet/DeepFace)                          │
│  └─ Face Matching Algorithm                                      │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📋 Data Flow Examples

### 1️⃣ User Signup Flow

```
Frontend:
┌─────────────────────────────────────┐
│ /signup page                        │
│ User enters: username, email, pwd   │
│ Uploads: ID card + face photo       │
└────────────┬───────────────────────┘
             │
             │ 1. POST /api/auth/signup
             │    { username, email, password }
             ↓
Backend:
┌─────────────────────────────────────┐
│ Check if user exists                │
│ Hash password with bcryptjs         │
│ Save to MongoDB Users collection    │
└────────────┬───────────────────────┘
             │
             │ 2. Response: { token, user }
             ↓
Frontend:
┌─────────────────────────────────────┐
│ Store token in localStorage         │
│ Redirect to /login                  │
└─────────────────────────────────────┘
```

### 2️⃣ User Login & Face Registration

```
Frontend:
┌─────────────────────────────────────┐
│ /login page                         │
│ User enters: username, password     │
└────────────┬───────────────────────┘
             │
             │ 1. POST /api/auth/login
             │    { username, password }
             ↓
Backend:
┌─────────────────────────────────────┐
│ Find user by username               │
│ Compare password with hash          │
│ Generate JWT token (7 day expiry)   │
│ Return token                        │
└────────────┬───────────────────────┘
             │
             │ 2. Response: { token, user, isFaceRegistered }
             ↓
Frontend:
┌─────────────────────────────────────┐
│ If isFaceRegistered = false:        │
│   Redirect to /face-register        │
│ Else:                               │
│   Redirect to /dashboard            │
└────────────┬───────────────────────┘
             │
             │ 3. /face-register: Capture face & upload
             │    POST /api/register-face
             │    { image: File }
             │    Headers: Authorization: Bearer <token>
             ↓
Backend:
┌─────────────────────────────────────┐
│ Verify JWT token                    │
│ Receive face image                  │
│ Call Python AI:                     │
│  → generate-encoding(image)         │
│ Get 128-D facial encoding           │
│ Save to FacialEncoding collection   │
│ Update User.isFaceRegistered = true │
└────────────┬───────────────────────┘
             │
             │ 4. Response: { success, encoding }
             ↓
Frontend:
┌─────────────────────────────────────┐
│ Face registration complete!         │
│ Redirect to /dashboard              │
└─────────────────────────────────────┘
```

### 3️⃣ Continuous Face Verification (Every 5-10 seconds)

```
Frontend Dashboard:
┌─────────────────────────────────────┐
│ Every 5000ms (configurable):        │
│ 1. Capture frame from webcam        │
│ 2. Convert to Blob                  │
│ 3. POST /api/verify-face            │
│    { image: Blob, userId: xxx }     │
│    Headers: Auth Bearer token       │
└────────────┬───────────────────────┘
             │
             ↓
Backend:
┌─────────────────────────────────────┐
│ 1. Verify JWT token                 │
│ 2. Receive image blob from webcam   │
│ 3. Call Python AI:                  │
│    POST /api/verify-face            │
│    { image, encoding (from DB) }    │
│ 4. Python returns:                  │
│    { confidence: 85, match: true }  │
│ 5. If match && conf >= 80:          │
│      status = "VALID"               │
│    Else:                            │
│      status = "INVALID"             │
│ 6. Save to Event collection         │
└────────────┬───────────────────────┘
             │
             │ Response: { status, confidence, timestamp }
             ↓
Frontend:
┌─────────────────────────────────────┐
│ If VALID:                           │
│   Show green ✅ status              │
│   Clear failed attempts counter     │
│   Session remains active            │
│                                     │
│ If INVALID (1st/2nd time):          │
│   Show red ❌ status                │
│   Increment failed attempts: 1→2    │
│   Capture frame & send to admin:    │
│   POST /api/report-suspicious-face  │
│   { image, userId, confidence }     │
│                                     │
│ If INVALID (3rd time):              │
│   Show RED 🔒 LOCKED status         │
│   Call logout()                     │
│   Redirect to /login                │
│   Suspicious face sent to admin     │
└─────────────────────────────────────┘

Backend (handling suspicious face):
┌─────────────────────────────────────┐
│ 1. Save image to:                   │
│    /uploads/suspicious-faces/       │
│ 2. Create SuspiciousFace record:    │
│    {                                │
│      userId, username,              │
│      imagePath, confidence,         │
│      attemptNumber: 1/2/3,          │
│      threatLevel: HIGH/MED/LOW      │
│    }                                │
│ 3. Save to MongoDB                  │
└────────────┬───────────────────────┘
             │
             │ Admin notified of new suspicious face
             ↓
Admin Dashboard:
┌─────────────────────────────────────┐
│ GET /api/monitoring/suspicious-faces│
│ Admin sees grid of caught faces     │
│ Can download image for evidence     │
│ Can review and mark as resolved     │
└─────────────────────────────────────┘
```

---

## 🔑 API Token Management

```
1. Login → Backend returns JWT token
   {
     token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     user: { id, username, role },
     expiresIn: "7d"
   }

2. Frontend stores token:
   localStorage.setItem('authToken', token)

3. Frontend sends token with every request:
   headers: {
     Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   }

4. Backend verifies token:
   - Extract token from Authorization header
   - Verify signature with JWT_SECRET
   - Extract userId and role
   - Check token expiration (7 days)
   
5. If token invalid:
   Backend returns 401 Unauthorized
   Frontend clears token and redirects to /login

6. Token automatically expires in 7 days
   User must login again after 7 days
```

---

## 📡 Key Endpoints Summary

### Frontend Calls These Endpoints:

| Endpoint | Method | Purpose | When |
|----------|--------|---------|------|
| `/api/auth/signup` | POST | Register new user | User signup |
| `/api/auth/login` | POST | Login user | User login |
| `/api/auth/me` | GET | Get current user | Check auth status |
| `/api/register-face` | POST | Register facial encoding | 1st time after login |
| `/api/verify-face` | POST | Verify face match | Every 5-10 seconds |
| `/api/report-suspicious-face` | POST | Report caught face | On 3rd failed attempt |
| `/api/log-event` | POST | Log verification event | After each verification |
| `/api/events/user/:id` | GET | Get user events | User dashboard |
| `/api/monitoring/stats` | GET | Get dashboard stats | Admin overview |
| `/api/monitoring/suspicious-faces` | GET | Get caught faces | Admin suspicious faces page |
| `/api/monitoring/suspicious-faces/:id/review` | PUT | Review face | Admin review |
| `/api/monitoring/suspicious-faces/:id` | DELETE | Delete record | Admin cleanup |

---

## 🔐 Authentication Flow Diagram

```
User Opens App
    ↓
Check localStorage for token
    ├─ Token exists? → Verify token validity
    │                    ├─ Valid? → Load dashboard
    │                    └─ Expired? → Clear & show login
    └─ No token? → Show login page

User Logs In
    ↓
POST /api/auth/login
    ↓
Backend verifies password
    ↓
Returns JWT token (expires in 7 days)
    ↓
Frontend stores in localStorage
    ↓
Attach as header in all future requests:
Authorization: Bearer <token>
```

---

## 📊 MongoDB Collections Schema

```javascript
// Users Collection
{
  username: "user123",
  email: "user@example.com",
  password: "$2a$10$...",  // hashed
  role: "user",  // or "admin"
  isFaceRegistered: true,
  facialEncodingId: ObjectId(...),
  lastLoginTime: 2024-02-15T10:30:00Z
}

// FacialEncoding Collection
{
  userId: ObjectId(...),
  encoding: [0.123, 0.456, ..., 128 numbers],
  faceImagePath: "/uploads/face_user123.jpg",
  successfulVerifications: 12,
  failedVerifications: 0
}

// Event Collection
{
  userId: ObjectId(...),
  username: "user123",
  eventType: "FACE_VERIFIED",
  status: "VALID",
  confidenceScore: 87,
  timestamp: 2024-02-15T10:30:45Z
}

// SuspiciousFace Collection
{
  userId: ObjectId(...),
  username: "user123",
  imagePath: "/uploads/suspicious-faces/suspicious-face-user123-1708099800.jpg",
  confidenceScore: 35,
  attemptNumber: 3,
  detectionTime: 2024-02-15T10:30:50Z,
  threatLevel: "HIGH",
  isReviewed: false
}
```

---

## 🚀 Testing the Integration

### Quick Test (without Python AI):

1. **Start Backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Test Health Check:**
   ```bash
   curl http://localhost:5000/api/health
   ```

3. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Test Signup:**
   - Go to http://localhost:5176/signup
   - Enter test data
   - Should create user in MongoDB

5. **Test Login:**
   - Go to http://localhost:5176/login
   - Enter credentials
   - Should redirect to face registration

### Wait for Python AI:

Currently, the backend returns **mock data** for face verification. Until you implement the Python AI engine, verification will return random confidence scores.

Once Python AI is ready, replace these functions in `backend/routes/face.routes.js`:
- `simulateAIVerification()` → Call real Python API
- `generateFacialEncoding()` → Call real Python API

---

## 💡 Environment Configuration

**Frontend** (`.env.local`):
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_WEBCAM_INTERVAL=5000
VITE_CONFIDENCE_THRESHOLD=80
```

**Backend** (`.env`):
```
MONGODB_URI=mongodb+srv://...
PORT=5000
JWT_SECRET=your_secret_key
PYTHON_ENGINE_URL=http://localhost:5001
FRONTEND_URL=http://localhost:5176
```

---

## ✅ Integration Checklist

- ✅ Frontend calls correct backend endpoints
- ✅ Backend validates JWT tokens
- ✅ File upload works (image → MongoDB)
- ✅ Event logging records all attempts
- ✅ Admin can view suspicious faces
- ❌ **PENDING:** Python AI Engine responses (replace mock functions)

---

## 🎯 Summary

**Frontend & Backend are fully integrated!**

The frontend is making real API calls to the backend, which:
1. Validates user credentials
2. Stores face encodings
3. Logs all verification events
4. Stores caught unauthorized faces
5. Provides admin monitoring

**What's left:** Implement the Python AI Engine and replace the mock functions with real API calls.

---

Good luck with the AI implementation! 🚀

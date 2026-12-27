# 🔗 Python-Node.js Integration Guide

## Overview

Your Python Face Engine is now **complete** and ready to integrate with the Node.js backend.

---

## 📋 What Your Python Engine Provides

### Core APIs (Ready to Use)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/face/register` | POST | **Register** a user's face and save encoding to DB |
| `/api/face/verify` | POST | **Verify** user's face against stored encoding |
| `/api/face/detect` | POST | Detect faces in image |
| `/api/face/encode` | POST | Get face encoding |

### Response Format (Standardized)

All endpoints return JSON in format:
```json
{
  "success": true/false,
  "message": "string",
  "data": { ... },
  "error": "string (if failed)"
}
```

---

## 🔌 Node.js Backend Integration Points

### What Node.js Must Provide

The Python engine calls these backend endpoints:

#### 1. **Save Facial Encoding**
```
POST /api/face/register-encoding
```

**Used by Python when:** `/api/face/register` is called

**Backend must:**
- Accept userId, encoding (128D array), faceImagePath
- Save to MongoDB FacialEncoding collection
- Validate encoding length = 128
- Return saved object ID

**Sample response:**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "encoding": [0.123, 0.456, ...],
    "createdAt": "2026-02-23T10:30:00Z"
  }
}
```

#### 2. **Get Facial Encoding**
```
GET /api/face/encoding/:userId
```

**Used by Python when:** `/api/face/verify` is called

**Backend must:**
- Find FacialEncoding by userId
- Return encoding array
- Return 404 if not found

**Sample response:**
```json
{
  "success": true,
  "data": {
    "encoding": [0.123, 0.456, 0.789, ...],
    "userId": "507f1f77bcf86cd799439012",
    "registeredAt": "2026-02-23T10:00:00Z"
  }
}
```

#### 3. **Save Verification Event**
```
POST /api/face/verify-event
```

**Used by Python when:** Verification completes

**Backend must:**
- Save event to Event collection
- Link to User
- Include verification result (match/no-match)
- Track confidence score

**Sample payload from Python:**
```json
{
  "userId": "507f1f77bcf86cd799439012",
  "verificationResult": true,
  "confidence": 94.5,
  "timestamp": "2026-02-23T10:30:00Z",
  "eventType": "FACE_VERIFICATION"
}
```

---

## 🏗️ Data Flow Diagram

```
┌────────────────────────────────────────┐
│  React Frontend (not yet built)        │
│  - Captures face via webcam            │
│  - Sends Base64 to Node.js             │
└────────────┬───────────────────────────┘
             │ POST to /api/auth/verify-face
             ↓
┌────────────────────────────────────────┐
│  Node.js Backend (needs these routes)  │
│                                        │
│  POST /api/auth/verify-face            │
│  - Receives Base64 from React          │
│  - Forwards to Python                  │
│  - Gets result from Python             │
│  - Returns to React                    │
└────────────┬───────────────────────────┘
             │ Calls Python APIs
             ↓
┌────────────────────────────────────────┐
│  Python Face Engine (BUILT ✅)         │
│                                        │
│  POST /api/face/register               │
│  POST /api/face/verify                 │
│  - Detects faces                       │
│  - Creates encodings                   │
│  - Saves to MongoDB (via Node)          │
│  - Compares encodings                  │
└────────────┬───────────────────────────┘
             │ Calls MongoDB-saving endpoints
             ↓
┌────────────────────────────────────────┐
│  Node.js Backend (MongoDB calls)       │
│  - POST /api/face/register-encoding    │
│  - GET /api/face/encoding/:userId      │
│  - POST /api/face/verify-event         │
└────────────┬───────────────────────────┘
             │
             ↓
┌────────────────────────────────────────┐
│  MongoDB                               │
│  - FacialEncoding collection           │
│  - Event collection                    │
│  - User collection                     │
└────────────────────────────────────────┘
```

---

## ⚙️ Node.js Code Checklist

### What to Add to Node.js Backend

#### Option A: Create New Routes
Create `/backend/routes/face.routes.js`:

```javascript
const express = require('express');
const router = express.Router();

// Call Python engine
router.post('/register', async (req, res) => {
    // 1. Get image from request
    // 2. Call Python: POST http://localhost:5001/api/face/register
    // 3. Forward response to client
});

router.post('/verify', async (req, res) => {
    // 1. Get image from request
    // 2. Call Python: POST http://localhost:5001/api/face/verify
    // 3. Forward response to client
});
```

#### Option B: Extend Existing Auth Routes
In `/backend/routes/auth.routes.js`:

```javascript
// Add these endpoints

// POST /api/auth/register-face
router.post('/register-face', async (req, res) => {
    try {
        const { image, idImage } = req.body;
        const userId = req.user._id;  // From JWT middleware
        
        // Call Python engine
        const pythonResponse = await axios.post(
            'http://localhost:5001/api/face/register',
            {
                image: image,
                userId: userId.toString(),
                idCardImage: idImage
            }
        );
        
        return res.status(200).json(pythonResponse.data);
    } catch (error) {
        return res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// POST /api/auth/verify-face
router.post('/verify-face', async (req, res) => {
    try {
        const { image } = req.body;
        const userId = req.user._id;
        
        // Call Python engine
        const pythonResponse = await axios.post(
            'http://localhost:5001/api/face/verify',
            {
                image: image,
                userId: userId.toString()
            }
        );
        
        const result = pythonResponse.data;
        
        // Handle based on verification status
        if (result.data.status === 'VALID') {
            // ✅ Update user session
            // ✅ Log successful event
        } else if (result.data.status === 'INVALID') {
            // ❌ Lock user session
            // ❌ Log suspicious event
            // ❌ Alert admin
        } else if (result.data.status === 'NO_FACE') {
            // ⚠️ Request recapture
        }
        
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});
```

---

## 📦 MongoDB Collections Required

### FacialEncoding Schema
```javascript
{
  userId: ObjectId,           // Link to User
  encoding: [128 floats],     // Face encoding from Python
  faceImagePath: String,      // "/uploads/faces/userId_face.jpg"
  idCardImagePath: String,    // Optional
  modelVersion: String,       // "facenet_v1.0"
  isVerified: Boolean,        // true after first successful verify
  registrationDate: Date,     // When face was registered
  successfulVerifications: Number,  // Count of successful verifications
  failedVerifications: Number,      // Count of failed attempts
}
```

### Event Schema Extensions
Your Event collection should also track:
```javascript
{
  userId: ObjectId,
  eventType: "FACE_VERIFICATION",  // Or FACE_REGISTRATION
  verificationResult: Boolean,      // true/false
  confidence: Number,               // 0-100
  distance: Number,                 // Euclidean distance
  timestamp: Date,
  
  // If failed verification:
  suspiciousFlag: Boolean,
  alertSent: Boolean
}
```

---

## 🧪 Integration Testing Steps

### 1. Start All Services
```bash
# Terminal 1 - MongoDB
mongod

# Terminal 2 - Node.js Backend
cd backend
npm start

# Terminal 3 - Python Engine
cd python
python app.py
```

### 2. Create Test User
```bash
# In MongoDB shell
db.users.insertOne({
  name: "Test User",
  email: "test@example.com",
  password: "hashed_password"
})
# Copy the _id
```

### 3. Test Python Directly
```bash
# Test Python engine standalone
python test_engine.py

# Select option 4 to register
# Select option 5 to verify
```

### 4. Test via Node.js
```bash
# If you've added the routes to Node.js:

# Register face
POST http://localhost:5000/api/face/register
{
  "image": "base64_encoded_image",
  "idImage": "base64_id_image"  // optional
}

# Verify face
POST http://localhost:5000/api/face/verify
{
  "image": "base64_encoded_image"
}
```

---

## 🚨 Important Notes

### Image Handling (10-Second RAM Delete)
Your Node.js backend should:

1. **Accept Base64 from React:**
   ```javascript
   app.post('/api/face/verify', (req, res) => {
       const { image } = req.body;  // Base64 string
       // ... process ...
   });
   ```

2. **Forward to Python:**
   ```javascript
   axios.post('http://localhost:5001/api/face/verify', {
       image: image,
       userId: userId
   });
   ```

3. **Delete from Memory:**
   ```javascript
   // After getting response from Python
   delete req.body.image;  // RAM cleanup
   // Image will be garbage collected
   ```

### Error Scenarios

**Scenario 1: No Face Detected**
```json
// Python returns:
{
  "success": true,
  "data": {
    "status": "NO_FACE",
    "match": false,
    "confidence": 0
  }
}

// Node.js should: Ask user to recapture
```

**Scenario 2: Invalid Face**
```json
// Python returns:
{
  "success": true,
  "data": {
    "status": "INVALID",
    "match": false,
    "confidence": 15.3
  }
}

// Node.js should: Lock user session, log event, alert admin
```

**Scenario 3: Valid Face**
```json
// Python returns:
{
  "success": true,
  "data": {
    "status": "VALID",
    "match": true,
    "confidence": 95.2
  }
}

// Node.js should: Authenticate user, update session
```

---

## 📊 Performance Expectations

**Latency breakdown per face verification:**
- React webcam capture: ~100ms
- Network to Node.js: ~50ms
- Network to Python: ~50ms
- Face encoding in Python: ~300ms
- Comparison in Python: ~50ms
- Save event in MongoDB: ~100ms
- **Total: ~650ms**

**Optimization tips:**
- Use Python CN model if GPU available (⚠️ slower setup but faster inference)
- Implement request queuing if many concurrent verifications
- Cache encodings in Redis for frequent users

---

## ✅ Next Steps

**Today - Complete** ✅
1. Python Face Engine: `/register` and `/verify` endpoints

**Tomorrow - Node.js Integration**
2. Add routes to call Python engine
3. Add MongoDB save endpoints for encodings
4. Implement error handling based on verification status

**Later - Frontend**
5. React webcam component
6. Integration with Node.js endpoints
7. Real-time feedback UI

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Python returns 404 for user encoding | User hasn't registered face yet |
| High false negatives | Lower THRESHOLD in face_verifier.py |
| High false positives | Raise THRESHOLD |
| Timeout errors | Increase request timeout in Node.js |
| Out of memory | Implement image cleanup in Node.js |

---

**Your system is now at 33% complete!**
- ✅ Python AI Engine
- ⏳ Node.js Integration
- ⏳ React Frontend
- ⏳ Admin Dashboard

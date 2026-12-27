# 🔗 Python AI Engine Integration Guide

## 📋 Overview

This guide explains how to integrate the Python Facial Recognition API with the Frontend and Backend applications.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│                    http://localhost:5176                         │
│  - User registration & login pages                               │
│  - Face capture component                                        │
│  - Real-time camera feed                                         │
└────────────┬──────────────────────────────┬─────────────────────┘
             │                              │
             ▼                              ▼
    ┌────────────────────┐      ┌──────────────────────────┐
    │  BACKEND (Node)    │      │  PYTHON AI (Flask)       │
    │ localhost:5000     │◄────►│  localhost:5001          │
    ├────────────────────┤      ├──────────────────────────┤
    │ - User auth        │      │ - Face detection         │
    │ - Store encodings  │      │ - Face encoding (128D)   │
    │ - Verify faces     │      │ - Face verification      │
    │ - Events logging   │      │ - Image processing       │
    │ - MongoDB          │      │                          │
    └────────────────────┘      └──────────────────────────┘
             ▲
             │
        MongoDB Atlas
        faceshield database
```

---

## 🔗 Integration Points

### 1. Face Registration

**Flow:**
```
Frontend (Camera) 
    ↓ capture image
Backend /api/auth/register-face
    ↓ send to Python
Python /api/face/capture-and-encode
    ↓ return encoding
Backend stores in MongoDB
    ↓ update user.facialEncodingId
Database saved ✅
```

**Implementation:**

**Backend (register-face endpoint):**
```javascript
router.post('/register-face', verifyToken, async (req, res) => {
  try {
    const { image } = req.body;
    
    // Call Python API
    const pythonResponse = await axios.post(
      'http://localhost:5001/api/face/capture-and-encode',
      { image }
    );
    
    if (!pythonResponse.data.success) {
      return res.status(400).json({
        success: false,
        message: pythonResponse.data.message
      });
    }
    
    const encoding = pythonResponse.data.data.encoding;
    
    // Save to MongoDB
    const facialEncoding = new FacialEncoding({
      userId: req.userId,
      encoding: encoding,
      image: image // Optional: store image too
    });
    
    await facialEncoding.save();
    
    // Update user
    await User.findByIdAndUpdate(req.userId, {
      facialEncodingId: facialEncoding._id,
      isFaceRegistered: true,
      registrationDate: new Date()
    });
    
    res.json({
      success: true,
      message: 'Face registered successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error registering face',
      error: error.message
    });
  }
});
```

### 2. Face Verification (Login)

**Flow:**
```
Frontend (Camera)
    ↓ capture image
Backend /api/auth/verify-face
    ↓ get stored encoding from DB
    ↓ send to Python
Python /api/face/verify
    ↓ compare encodings
Python returns match result
    ↓ Backend checks confidence > 90%
    ↓ Generate JWT token if match
Login successful ✅
```

**Implementation:**

**Backend (verify-face endpoint):**
```javascript
router.post('/verify-face', async (req, res) => {
  try {
    const { username, image } = req.body;
    
    // Find user
    const user = await User.findOne({ username });
    if (!user || !user.isFaceRegistered) {
      return res.status(401).json({
        success: false,
        message: 'User not found or face not registered'
      });
    }
    
    // Get stored facial encoding
    const facialEncoding = await FacialEncoding.findById(user.facialEncodingId);
    if (!facialEncoding) {
      return res.status(400).json({
        success: false,
        message: 'Facial encoding not found'
      });
    }
    
    // Get encoding from new image
    const pythonEncodeResponse = await axios.post(
      'http://localhost:5001/api/face/capture-and-encode',
      { image }
    );
    
    if (!pythonEncodeResponse.data.success) {
      return res.status(400).json({
        success: false,
        message: 'Face not detected in image'
      });
    }
    
    const newEncoding = pythonEncodeResponse.data.data.encoding;
    
    // Verify faces
    const verifyResponse = await axios.post(
      'http://localhost:5001/api/face/verify',
      {
        encoding1: facialEncoding.encoding,
        encoding2: newEncoding
      }
    );
    
    const result = verifyResponse.data.data;
    
    // Check confidence threshold
    if (!result.match || result.confidence < 90) {
      // Log failed attempt
      await Event.create({
        userId: user._id,
        username: user.username,
        eventType: 'FACE_NOT_MATCHED',
        status: 'INVALID',
        confidenceScore: result.confidence,
        details: `Face verification failed. Confidence: ${result.confidence}%`
      });
      
      return res.status(401).json({
        success: false,
        message: 'Face verification failed',
        confidence: result.confidence
      });
    }
    
    // Update user & log event
    user.lastLoginTime = new Date();
    user.failedLoginAttempts = 0;
    await user.save();
    
    await Event.create({
      userId: user._id,
      username: user.username,
      eventType: 'FACE_VERIFIED',
      status: 'VALID',
      confidenceScore: result.confidence,
      action: 'SESSION_ACTIVE'
    });
    
    // Generate token
    const token = generateToken(user._id, user.role);
    
    res.json({
      success: true,
      message: 'Face verified successfully',
      token,
      confidence: result.confidence,
      user: {
        id: user._id,
        username: user.username,
        role: user.role
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying face',
      error: error.message
    });
  }
});
```

### 3. Admin Face Detection (Monitoring)

**Flow:**
```
Admin uploads suspicious face image
    ↓
Backend /api/monitoring/detect-suspicious
    ↓
Call Python /api/face/detect
    ↓
Get face coordinates
    ↓
Store in SuspiciousFaces collection
    ↓
Admin dashboard shows detected faces ✅
```

---

## 📝 Required API Endpoints

### Backend Routes to Create/Update

**1. Face Registration**
```
POST /api/auth/register-face
Headers: Authorization: Bearer <token>
Body: { image: "base64_string" }
Response: { success, message, facialEncodingId }
```

**2. Face Verification Login**
```
POST /api/auth/verify-face
Body: { username, image: "base64_string" }
Response: { success, message, token, confidence }
```

**3. Detect Suspicious Faces**
```
POST /api/monitoring/detect-suspicious
Headers: Authorization: Bearer <token>
Body: { image: "base64_string" }
Response: { success, faces: [...], count }
```

---

## 🎯 Frontend Integration

### 1. Face Capture Component

```javascript
import { useRef, useState } from 'react';
import axios from 'axios';

export function FaceCapture({ onCapture }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [captured, setCaptured] = useState(false);
  
  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 }
    });
    videoRef.current.srcObject = stream;
  };
  
  const captureImage = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    canvas.getContext('2d').drawImage(video, 0, 0, 640, 480);
    const imageData = canvas.toDataURL('image/jpeg');
    
    setCaptured(true);
    onCapture(imageData);
  };
  
  return (
    <div>
      <video ref={videoRef} width={640} height={480} />
      <canvas ref={canvasRef} hidden />
      <button onClick={startCamera}>Start Camera</button>
      <button onClick={captureImage}>Capture Face</button>
    </div>
  );
}
```

### 2. Register Face Component

```javascript
import { FaceCapture } from './FaceCapture';
import axios from 'axios';

export function RegisterFace({ token }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [image, setImage] = useState(null);
  
  const handleCapture = async (imageData) => {
    setImage(imageData);
    setLoading(true);
    
    try {
      const response = await axios.post(
        'http://localhost:5000/api/auth/register-face',
        { image: imageData },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setMessage('✅ Face registered successfully!');
      } else {
        setMessage('❌ ' + response.data.message);
      }
    } catch (error) {
      setMessage('❌ Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div>
      <h2>Register Your Face</h2>
      <FaceCapture onCapture={handleCapture} />
      {image && <img src={image} alt="Captured" />}
      {loading && <p>Processing...</p>}
      {message && <p>{message}</p>}
    </div>
  );
}
```

### 3. Face Login Component

```javascript
import { FaceCapture } from './FaceCapture';
import axios from 'axios';

export function FaceLogin({ username, onLoginSuccess }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [confidence, setConfidence] = useState(0);
  
  const handleCapture = async (imageData) => {
    setLoading(true);
    
    try {
      const response = await axios.post(
        'http://localhost:5000/api/auth/verify-face',
        { username, image: imageData }
      );
      
      if (response.data.success) {
        setConfidence(response.data.confidence);
        setMessage(`✅ Login successful! (${response.data.confidence.toFixed(1)}% match)`);
        onLoginSuccess(response.data.token);
      } else {
        setMessage('❌ Face verification failed');
      }
    } catch (error) {
      setMessage('❌ Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div>
      <h2>Face Login</h2>
      <FaceCapture onCapture={handleCapture} />
      {loading && <p>Verifying face...</p>}
      {message && <p>{message}</p>}
      {confidence > 0 && <p>Confidence: {confidence.toFixed(1)}%</p>}
    </div>
  );
}
```

---

## 🚀 Startup Sequence

**Order matters! Follow this:**

### Terminal 1: MongoDB (No action needed - Atlas Cloud)
```
Already running on cloud ✅
```

### Terminal 2: Python AI Engine
```bash
cd python
start.bat
# OR
python app.py
```

### Terminal 3: Backend
```bash
cd backend
npm run dev
```

### Terminal 4: Frontend
```bash
cd frontend
npm run dev
```

---

## 🧪 Testing Integration

### Test 1: Health Check All Servers
```bash
# Frontend
curl http://localhost:5176/

# Backend
curl http://localhost:5000/api/health

# Python
curl http://localhost:5001/health
```

### Test 2: Face Detection
```bash
curl -X POST http://localhost:5001/api/face/detect \
  -H "Content-Type: application/json" \
  -d '{"image": "base64_string"}'
```

### Test 3: Backend to Python Communication
```bash
# Backend makes request to Python
curl -X POST http://localhost:5001/api/face/encode \
  -H "Content-Type: application/json" \
  -d '{"image": "base64_string"}'
```

---

## ⚠️ Common Integration Issues

### Issue: "Connection refused" to Python
**Solution:**
- Ensure Python server is running on port 5001
- Check: `http://localhost:5001/health`
- Check firewall settings

### Issue: "CORS error"
**Solution:**
- Python CORS already configured for localhost:5176 and 5000
- If using different ports, update CORS in `app.py`

### Issue: "No face detected"
**Solution:**
- Ensure face is clearly visible in image
- Face should be at least 30x30 pixels
- Check lighting conditions
- Too dark or blurry = no detection

### Issue: "Face verification fails"
**Solution:**
- Ensure good lighting in both images
- Face should be clearly visible
- Check confidence threshold (default 90%)
- Try same person multiple times

---

## 📊 Data Flow Example: Complete Signup with Face

```
User Action              Frontend            Backend              Python
─────────────────────────────────────────────────────────────────────────
1. Signup form      [Fill details]
                          │
                          ├──► POST /api/auth/signup ────────────►
                          │                      │
                          │    [Create user, generate JWT]
                          │                      │
                    ◄─────┴──────────────────────┤
                    [JWT token]                  │
                          │
2. Capture face    [Show camera]
                          │
                          │  [User captures face]
                          │
3. Register face         │  POST /api/auth/register-face
                          │  [image & JWT token]
                          │                      │
                          │                      ├──► POST /api/face/capture-and-encode
                          │                      │    [image]
                          │                      │                 │
                          │                      │    ◄────────────┤
                          │                      │    [encoding, location]
                          │                      │
                          │                      ├─► Save FacialEncoding
                          │                      ├─► Update User.isFaceRegistered
                          │                      │
                    ◄─────┴──────────────────────┤
                    ✅ Face registered!          │
```

---

## 🔐 Security Best Practices

1. **Always use HTTPS in production**
2. **Validate all inputs on backend**
3. **Don't store raw images - only encodings**
4. **Use JWT tokens for authentication**
5. **Set appropriate CORS origins**
6. **Implement rate limiting for API calls**

---

## 📈 Performance Optimization

1. **Resize images before sending** (< 800x600)
2. **Compress images** (quality 80% is sufficient)
3. **Cache facial encodings** in backend
4. **Use connection pooling** for database
5. **Implement request timeouts** (30 seconds)

---

## 🚀 Production Deployment

### Environment Variables
```
# Backend
MONGODB_URI=mongodb+srv://...
JWT_SECRET=very_strong_secret_key
PYTHON_ENGINE_URL=https://python-ai.yourdomain.com
FRONTEND_URL=https://app.yourdomain.com

# Python
NODE_ENV=production
PYTHON_PORT=5001
BACKEND_URL=https://api.yourdomain.com
```

### Running in Production
```bash
# Backend
NODE_ENV=production npm start

# Python
NODE_ENV=production python app.py
```

---

**Integration Guide**: February 16, 2026
**Status**: ✅ Complete
**Version**: 1.0.0

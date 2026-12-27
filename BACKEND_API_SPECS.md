# 🔗 Backend API Requirements for Frontend

**This document defines exactly what APIs your Node.js Backend must provide for the frontend to work.**

---

## 1️⃣ Face Verification (CRITICAL)

### Endpoint
```
POST /api/verify-face
```

### Frontend Sends
```javascript
FormData {
  image: Blob,      // Image from webcam (captured as .jpg)
  userId: string    // User ID or "demo-user"
}
```

### Backend Should
1. Receive image from frontend
2. Forward image to Python engine on port 5001
3. Get response from Python
4. Return to frontend

### Frontend Expects
```json
{
  "status": "VALID",
  "confidence": 98.5
}
```

### Status Options
- `"VALID"` → Face matches (user is authorized)
- `"INVALID"` → Face doesn't match (unauthorized)
- `"NO_FACE"` → No face detected in image

### Example Node.js Implementation (Pseu docode)

```javascript
app.post('/api/verify-face', (req, res) => {
  const image = req.files.image;
  const userId = req.body.userId;

  // Forward to Python
  const pythonResponse = await axios.post('http://localhost:5001/verify', {
    image: image.data,
    userId: userId
  });

  // Return to frontend
  res.json({
    status: pythonResponse.data.status,  // "VALID" | "INVALID" | "NO_FACE"
    confidence: pythonResponse.data.confidence
  });
});
```

---

## 2️⃣ Event Logging

### Endpoint
```
POST /api/log-event
```

### Frontend Sends
```json
{
  "userId": "user-123",
  "status": "VALID",
  "confidence": 98.5,
  "timestamp": "2025-02-15T14:30:45Z"
}
```

### Backend Should
1. Save to MongoDB collection `events`
2. Emit via Socket.io (if admin is watching)
3. Return success

### Frontend Expects
```json
{
  "success": true,
  "eventId": "event-abc123"
}
```

### Example Node.js Implementation

```javascript
app.post('/api/log-event', (req, res) => {
  const event = {
    userId: req.body.userId,
    status: req.body.status,
    confidence: req.body.confidence,
    timestamp: req.body.timestamp,
    createdAt: new Date()
  };

  // Save to DB
  await db.collection('events').insertOne(event);

  // Notify admin via Socket.io
  io.emit('new-event', event);

  res.json({ success: true, eventId: event._id });
});
```

---

## 3️⃣ Get User Events

### Endpoint
```
GET /api/events/user/:userId?limit=50
```

### Frontend Calls
```javascript
eventService.getUserEvents(userId, limit=50)
```

### Backend Should
1. Query MongoDB for user events
2. Return latest events (limit=50 default)
3. Return newest first

### Frontend Expects
```json
[
  {
    "id": "event-1",
    "userId": "user-123",
    "status": "VALID",
    "confidence": 98.5,
    "timestamp": "2025-02-15T14:30:45Z"
  },
  {
    "id": "event-2",
    "userId": "user-123",
    "status": "INVALID",
    "confidence": 42.3,
    "timestamp": "2025-02-15T14:25:30Z"
  }
]
```

---

## 4️⃣ Get All Events (Admin)

### Endpoint
```
GET /api/events/all?status=INVALID&limit=100
```

### Frontend Calls
```javascript
eventService.getAllEvents({ status: 'INVALID' })
```

### Query Parameters
- `status` (optional): Filter by "VALID", "INVALID", "THREAT"
- `userId` (optional): Filter by user
- `limit` (optional): Limit results (default=50)

### Frontend Expects
```json
[
  {
    "id": "event-1",
    "userId": "user-123",
    "status": "INVALID",
    "confidence": 42.3,
    "timestamp": "2025-02-15T14:25:30Z"
  }
]
```

---

## 5️⃣ Monitoring Stats (Admin)

### Endpoint
```
GET /api/monitoring/stats
```

### Frontend Calls
```javascript
monitoringService.getLiveStats()
```

### Backend Should
1. Count active sessions
2. Count failed attempts today
3. Calculate system health

### Frontend Expects
```json
{
  "activeUsers": 12,
  "failedAttempts": 3,
  "systemHealth": 99.8
}
```

---

## 6️⃣ Get Alerts (Admin)

### Endpoint
```
GET /api/monitoring/alerts
```

### Frontend Calls
```javascript
monitoringService.getAlerts()
```

### Backend Should
1. Return recent critical events
2. Filter for THREAT/INVALID status
3. Return newest first

### Frontend Expects
```json
[
  {
    "id": "alert-1",
    "userId": "unknown",
    "event": "Multiple failed attempts",
    "severity": "high",
    "timestamp": "2025-02-15T14:20:00Z"
  }
]
```

---

## 7️⃣ Authentication (Later)

### Endpoint
```
POST /api/auth/login
```

### Frontend Sends
```json
{
  "username": "admin",
  "password": "password"
}
```

### Frontend Expects
```json
{
  "token": "jwt-token-string",
  "user": {
    "id": "user-123",
    "username": "admin",
    "role": "admin"
  }
}
```

### Note
Frontend right now works in **demo mode** (no real authentication). When your backend is ready, just add this endpoint.

---

## 8️⃣ WebSocket Events (Real-Time)

### Socket.io Namespace
```
/
```

### Backend Emits (To Admin)
```javascript
io.emit('new-event', {
  userId: "user-123",
  status: "INVALID",
  timestamp: "2025-02-15T14:30:45Z"
});
```

### Frontend Listens (Admin Dashboard)
```javascript
// In Admin/Overview.jsx
socket.on('new-event', (event) => {
  // Show alert to admin in real-time
});
```

---

## ✅ Testing Backend APIs

### Test with Postman/cURL

**Test 1: Verify Face**
```bash
curl -X POST http://localhost:5000/api/verify-face \
  -F "image=@/path/to/face.jpg" \
  -F "userId=test-user"
```

Expected:
```json
{"status":"VALID","confidence":98.5}
```

**Test 2: Log Event**
```bash
curl -X POST http://localhost:5000/api/log-event \
  -H "Content-Type: application/json" \
  -d '{
    "userId":"user-123",
    "status":"VALID",
    "confidence":98.5,
    "timestamp":"2025-02-15T14:30:45Z"
  }'
```

Expected:
```json
{"success":true,"eventId":"..."}
```

**Test 3: Get Events**
```bash
curl http://localhost:5000/api/events/user/user-123?limit=10
```

Expected:
```json
[...]
```

---

## 🔐 Security Notes for Backend

1. **CORS:** Enable CORS for `http://localhost:5173` (frontend)
2. **Auth Token:** Frontend sends token in `Authorization: Bearer <token>` header
3. **Rate Limiting:** Consider limiting face verification requests
4. **Image Handling:**
   - Accept only images
   - Validate file size (max 2MB)
   - Delete after processing (RAM only, as per requirements)

---

## 🎯 Response Format is CRITICAL

Frontend expects **exact** response format. If response differs:

**❌ DON'T DO THIS**
```json
{"result":"matched","confidence_score":98.5}
```

**✅ DO THIS**
```json
{"status":"VALID","confidence":98.5}
```

The frontend will crash if response format differs!

---

## 📝 Required Node.js Packages

```json
{
  "express": "^4.18.0",
  "axios": "^1.4.0",
  "multer": "^1.4.5",
  "mongoose": "^7.0.0",
  "socket.io": "^4.5.0",
  "cors": "^2.8.5",
  "dotenv": "^16.0.0"
}
```

---

## 🔄 Complete Request/Response Example

### User Dashboard Makes Request

```javascript
const blob = await fetch(webcamImage).then(r => r.blob());
const response = await axios.post(
  'http://localhost:5000/api/verify-face',
  { image: blob, userId: 'user-123' },
  { headers: { 'Content-Type': 'multipart/form-data' } }
);
```

### Backend Receives, Processes, Sends Back

```javascript
// Node.js Backend
const image = req.files.image.data;

// Forward to Python
const pythonRes = await axios.post('http://localhost:5001/verify', {
  image: image,
  userId: 'user-123'
});

// Send back to frontend
res.json({
  status: pythonRes.data.status,
  confidence: pythonRes.data.confidence
});
```

### Frontend Receives & Updates UI

```javascript
const { status, confidence } = response.data;

if (status === 'VALID') {
  setStatus('active');          // ✅ Green
  setConfidence(confidence);    // 98.5%
} else if (status === 'INVALID') {
  setFailedAttempts(prev => prev + 1);  // ❌ Red
  if (failedAttempts >= 3) {
    setStatus('locked');  // 🔒 Lock session
  }
}
```

---

## ✨ You're Ready to Build Backend!

Use this document as your reference. Frontend will work perfectly once these APIs are implemented. 🚀

# 🔍 Service Status Validation Checklist

## ✅ How to Know Services Are Running Correctly

---

## Terminal 1: Python AI Engine (Port 5001)

### Command:
```bash
cd python
python app.py
```

### ✅ SUCCESS - Look for these messages:

```
╔════════════════════════════════════════╗
║    🐍 Python AI Engine Server         ║
╚════════════════════════════════════════╝

📡 Server Status: RUNNING ✅
🔗 URL: http://localhost:5001
🤖 Face Models: Loaded ✅
💾 Model Type: dlib CNN + Haar Cascade

Face Detection: Ready
Face Encoding: Ready
Face Verification: Ready

Visit http://localhost:5001/api/face/health
```

### ❌ FAILURE - If you see:

```
❌ ModuleNotFoundError: No module named 'face_recognition'
❌ RuntimeError: Could not find dlib
❌ Address already in use (:5001)
```

**Solutions:**
```bash
pip install -r requirements.txt
pip install face-recognition dlib opencv-python
python app.py
```

---

## Terminal 2: Node.js Backend (Port 5000)

### Command:
```bash
cd backend
npm start
```

### ✅ SUCCESS - Look for these messages:

```
╔════════════════════════════════════════╗
║    🛡️  FaceShield Backend Server      ║
╚════════════════════════════════════════╝

📡 Server Status: RUNNING ✅
🔗 URL: http://localhost:5000
📊 Environment: development
🐍 Python Engine: http://localhost:5001

💾 MongoDB: Connecting...
📁 Uploads: ./uploads/suspicious-faces

Visit http://localhost:5000/api/health
```

Then after a few seconds:
```
💾 MongoDB: Connected ✅
🔗 Socket.io: Ready
```

### ❌ FAILURE - If you see:

```
❌ Error: listen EADDRINUSE: address already in use :::5000
❌ MongoError: Could not connect to MongoDB
❌ Cannot find module 'express'
```

**Solutions:**
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
npm start
```

---

## Terminal 3: React Frontend (Port 5176)

### Command:
```bash
cd frontend
npm run dev
```

### ✅ SUCCESS - Look for these messages:

```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5176/
➜  Press h to show help
```

### Browser Console (F12) - Look for:

```
REQUEST LOG: {
  method: "POST",
  url: "/auth/signup",
  timeout: 10000,
  hasToken: false
}
```

### ❌ FAILURE - If you see:

```
❌ Error: ENOENT: no such file or directory
❌ Cannot find module 'react'
❌ Port 5176 already in use
```

**Solutions:**
```bash
rm -rf node_modules
npm install
npm run dev
```

---

## 🧪 Test Each Service Individually

### Test Python (While it's running in Terminal 1):

**In a 4th terminal:**
```bash
curl http://localhost:5001/api/face/health
```

**Expected response:**
```json
{"status": "Python AI Engine Running ✅"}
```

---

### Test Backend (While it's running in Terminal 2):

**In a 4th terminal:**
```bash
curl http://localhost:5000/api/health
```

**Expected response:**
```json
{"status": "Backend Server is Running ✅", "timestamp": "2026-03-02T..."}
```

---

### Test Frontend (While it's running in Terminal 3):

**In browser:**
Open **http://localhost:5176**

**Expected:**
- Page loads without errors
- See FaceShield logo
- See login form
- Browser console shows REQUEST LOG messages

---

## 📋 Full Startup Verification

Once all 3 are running, check these:

### 1. Open http://localhost:5176 in browser

**Look for:**
- ✅ Page loads
- ✅ FaceShield logo visible
- ✅ Login form visible
- ✅ No red errors on screen

### 2. Open Developer Tools (F12)

**Go to Console tab - Look for:**
```
✅ REQUEST LOG: {method: "POST", url: "/auth/login", ...}
✅ Socket.io connected
```

**Should NOT see:**
```
❌ AxiosError: timeout
❌ Connection refused
❌ CORS error
❌ Failed to fetch
```

### 3. Go to Network tab (F12 → Network)

**Try to login with any credentials**

**Look for:**
- ✅ POST /auth/login request should appear
- ✅ Status should be **200** or **401** (not 500)
- ✅ Response should show `{"success": true/false, ...}`

---

## ⚡ Quick Verification (30 seconds)

```bash
# Terminal 1: Python
cd python && python app.py
# Wait for: "Server Status: RUNNING ✅"

# Terminal 2: Backend
cd backend && npm start
# Wait for: "MongoDB: Connected ✅"

# Terminal 3: Frontend
cd frontend && npm run dev
# Wait for: "Local: http://localhost:5176"

# Browser: Open http://localhost:5176
# F12 Console: Should see "REQUEST LOG" messages

# All checks pass? → System is ready! ✅
```

---

## 🚨 If Something's Wrong

### Step 1: Which service failed?

- **Python won't start?** → Check Python section above
- **Backend won't start?** → Check Backend section above
- **Frontend won't load?** → Check Frontend section above
- **Services stall/hang?** → Kill all and restart

### Step 2: Check Order

**Order matters! Must be:**
1. Python first (port 5001)
2. Backend second (port 5000)
3. Frontend third (port 5176)

### Step 3: Check Ports

```bash
# See what's using each port (Windows)
netstat -ano | findstr :5000
netstat -ano | findstr :5001
netstat -ano | findstr :5176

# Kill processes
taskkill /PID <PID> /F
```

### Step 4: Restart

```bash
# Kill all
taskkill /F /IM node.exe
taskkill /F /IM python.exe

# Wait 3 seconds
# Start fresh from Step 1
```

---

## 📊 Full Status Report

When everything is working correctly:

```
╔════════════════════════════════════════╗
║     SERVICE STATUS DASHBOARD           ║
╠════════════════════════════════════════╣
║                                        ║
║ Python Engine:  ✅ RUNNING (5001)     ║
║   - Face models loaded                 ║
║   - Ready for encoding/verification    ║
║                                        ║
║ Node Backend:   ✅ RUNNING (5000)     ║
║   - MongoDB connected                  ║
║   - Socket.io ready                    ║
║   - All routes loaded                  ║
║                                        ║
║ React Frontend: ✅ RUNNING (5176)     ║
║   - Page loads                         ║
║   - Connected to backend               ║
║   - Socket listeners active            ║
║                                        ║
║ Overall Status: 🟢 HEALTHY ✅         ║
║                                        ║
╚════════════════════════════════════════╝
```

All green? → You're ready to test the application! 🚀

---

## 🎯 Next: Try Signup

Once all services show ✅:

1. Go to **http://localhost:5176**
2. Click **"Sign Up"**
3. Enter credentials (username, email, password)
4. Should see: **Account created successfully!**
5. Not error? → Services verified! ✅

---

**Last Updated:** March 2, 2026
**Version:** Status Checklist v1

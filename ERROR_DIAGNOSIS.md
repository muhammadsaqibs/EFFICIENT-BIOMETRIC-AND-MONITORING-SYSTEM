# 🚨 ERROR DIAGNOSIS & QUICK FIX

## ❌ Issues Detected

From your screenshot, I see:
1. **400 Bad Request** - Signup failing
2. **500 Internal Server Error** - Face registration failing
3. **Multiple failed requests** - Services not responding

---

## 🔍 Root Causes

**Likely Problems (in order):**

1. ❌ **Backend NOT running** (port 5000)
2. ❌ **Python AI engine NOT running** (port 5001)
3. ❌ **MongoDB NOT connected**
4. ❌ **Environment variables not set**

---

## ✅ QUICK FIX (3 Steps)

### Step 1: Stop Everything

Press **Ctrl+C** in all terminal windows to stop all services.

Wait 5 seconds for cleanups.

---

### Step 2: Clear Everything

```bash
# Delete old data that might be corrupted
rm -rf backend/uploads/*
rm -rf python/__pycache__
```

Or on Windows:
```bash
cd backend
rmdir /s /q uploads
del /s /q *.log
```

---

### Step 3: Start Fresh (One By One)

**Terminal 1 - Python (Wait for ✅ RUNNING):**
```bash
cd python
python app.py
```

Wait until you see:
```
📡 Server Status: RUNNING ✅
```

---

**Terminal 2 - Backend (Wait for ✅ RUNNING):**
```bash
cd backend
npm start
```

Wait until you see:
```
📡 Server Status: RUNNING ✅
```

---

**Terminal 3 - Frontend (Wait for ✅ RUNNING):**
```bash
cd frontend
npm run dev
```

Wait until you see:
```
Local: http://localhost:5176
```

---

## 🧪 Verify Each Service

### Check Python (Port 5001)
```bash
curl http://localhost:5001/api/face/health
# Expected: {"status": "Python AI Engine Running ✅"}
```

### Check Backend (Port 5000)
```bash
curl http://localhost:5000/api/health
# Expected: {"status": "Backend Server is Running ✅"}
```

### Check Frontend (Port 5176)
Open: **http://localhost:5176** in browser

---

## 📝 Common Issues & Fixes

### Issue 1: Backend won't start (npm error)

**Fix:**
```bash
cd backend
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
npm start
```

---

### Issue 2: Python won't start (module not found)

**Fix:**
```bash
cd python
pip install -r requirements.txt
python app.py
```

---

### Issue 3: MongoDB connection error

**Fix:** Open `.env` in backend folder and check:
```
MONGODB_URI=mongodb://localhost:27017/faceshield
```

If using MongoDB Atlas, use:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/faceshield
```

---

### Issue 4: Port already in use (Error: listen EADDRINUSE)

**Fix:**
```bash
# On Windows (find process on port 5000)
netstat -ano | findstr :5000

# Kill the process (replace PID with the number)
taskkill /PID <PID> /F

# On Mac/Linux
lsof -ti:5000 | xargs kill -9
```

---

## 🔐 Environment Check

### Verify `.env` file exists in backend/

Create if missing:
```bash
touch backend/.env
```

Add these (if not present):
```
MONGODB_URI=mongodb://localhost:27017/faceshield
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
PYTHON_ENGINE_URL=http://localhost:5001
PORT=5000
```

---

## 🚀 Fresh Start (Recommended)

If everything still fails:

```bash
# Kill all node processes
pkill node

# Kill all Python processes  
pkill python

# Wait 3 seconds
sleep 3

# Start Terminal 1: Python
cd python && python app.py

# Then Terminal 2: Backend (after Python shows ✅)
cd backend && npm start

# Then Terminal 3: Frontend (after Backend shows ✅)
cd frontend && npm run dev
```

---

## ✨ Expected Success Indicators

When everything works, you'll see:

```
✅ Python console:
   📡 Server Status: RUNNING ✅

✅ Backend console:
   📡 Server Status: RUNNING ✅
   💾 MongoDB: Connected

✅ Browser console (F12):
   REQUEST LOG: {method: "POST", url: "/auth/signup", ...}
   (no red errors)

✅ Signup page:
   Form loads without errors
   Can enter credentials
   No 400/500 errors on submit
```

---

## 📊 Startup Order (IMPORTANT)

**ALWAYS start in this order:**

1. **Python** (wait for ✅) - Port 5001
2. **Backend** (wait for ✅) - Port 5000  
3. **Frontend** - Port 5176

✅ Don't start in reverse order!

---

## 🧬 Troubleshooting Checklist

- [ ] All 3 services started in correct order
- [ ] Python shows "RUNNING ✅"
- [ ] Backend shows "RUNNING ✅"
- [ ] Frontend loads at http://localhost:5176
- [ ] No errors in terminal windows
- [ ] Browser console shows REQUEST LOG messages
- [ ] No 400/500 errors in console
- [ ] MongoDB connection successful
- [ ] Can type in signup form
- [ ] Signup button doesn't error

If all ✅ → Try signup again!

---

## 📞 Still Having Issues?

### Check These Files

1. **Backend logs:**
   - Check terminal for error messages
   - Look for "MongoDB" connection status
   - Look for "Python Engine" URL

2. **Browser console (F12):**
   - Check for red errors
   - Look for failed requests
   - Check Network tab → failed requests

3. **Environment variables:**
   - Verify `backend/.env` exists and is correct
   - Verify MongoDB URL is correct
   - Verify ports are not in use

---

## 🎯 Next Steps

1. **Stop all services** (Ctrl+C)
2. **Follow the QUICK FIX 3 steps** above
3. **Verify each service** individually
4. **Start fresh** in correct order
5. **Try signup again**

---

**When it works, you'll see:**
- ✅ Signup creates account (no 400 error)
- ✅ Redirects to face registration (no 500 error)
- ✅ Can capture and register face
- ✅ Dashboard loads with confidence > 0%

---

**Last Updated:** March 2, 2026
**Status:** Debug Guide

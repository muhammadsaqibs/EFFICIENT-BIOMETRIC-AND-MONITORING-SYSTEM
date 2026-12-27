
# ⚡ Quick Start Guide - FaceShield v2.0

## 🚀 Start the Project (3 Terminals)

### Terminal 1: Python AI Engine
```bash
cd python
python app.py
```
✅ Should print: "📡 Server Status: RUNNING ✅"

### Terminal 2: Node.js Backend
```bash
cd backend
npm start
```
✅ Should print: "📡 Backend running on http://localhost:5000"

### Terminal 3: React Frontend
```bash
cd frontend
npm run dev
```
✅ Open http://localhost:5176 in browser

---

## 📝 First-Time Setup

### 1. Install Python Dependencies
```bash
cd python
pip install -r requirements.txt
```

### 2. Install Node Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Configure Environment
Copy `.env.example` to `.env` in backend folder:
```bash
cp .env.example backend/.env
```

---

## 👤 Test as User

### 1. **Sign Up**
- Go to http://localhost:5176
- Click "Sign Up"
- Create account: username, email, password

### 2. **Register Face**
- Accept camera permissions
- Take ID card photo (optional)
- Take face photo (good lighting, centered face)
- Click "Register Face"
- ✅ Should say "Face registered successfully"

### 3. **Dashboard**
- Camera should auto-start
- Every 10 seconds, it captures and verifies
- ✅ Shows "✅ Face verified" in green
- ❌ Shows "⚠️ Unauthorized face detected" in red if face doesn't match

### 4. **Test Auto-Logout**
- Show different face 3 times
- ✅ Should auto-logout after 3rd failed attempt

---

## 👨‍💼 Test as Admin

### 1. **Login as Admin**
- Username: `admin`
- Password: `Admin@123`
- (Or create new admin account)

### 2. **View Dashboard**
- See real-time stats
- Watch live updates as users verify faces

### 3. **View Suspicious Faces**
- Click "Suspicious Faces"
- See faces that failed verification
- Images display clearly
- ✅ Real-time updates when new threats detected

---

## ⚙️ Configuration

### Adjust Capture Interval
Edit `.env`:
```env
# Verify face every 10 seconds (default)
VITE_WEBCAM_INTERVAL=10000

# Or faster (7 seconds)
VITE_WEBCAM_INTERVAL=7000

# Or slower (15 seconds) if getting timeouts
VITE_WEBCAM_INTERVAL=15000
```

### Adjust Confidence Threshold
Edit `backend/routes/face.routes.js` (line ~85):
```javascript
const status = noFace ? 'NO_FACE' : (match && confidence >= 80 ? 'VALID' : 'INVALID');
// Change 80 to 75 (easier) or 90 (stricter)
```

---

## 📊 Verify Everything Works

### Check Python Engine
```bash
curl http://localhost:5001/health
# Should return: {"status": "Python AI Engine Running ✅"}
```

### Check Backend
```bash
curl http://localhost:5000/api/health
# Should return: {"status": "Backend Server is Running ✅"}
```

### Check Frontend
Open browser console (F12):
- Should see "REQUEST LOG" messages
- Should see socket connection
- No red errors

---

## 🔍 Troubleshooting

### Python Engine won't start
```bash
# Check Python version
python --version  # Should be 3.8+

# Install missing packages
pip install -r requirements.txt

# Check port 5001 is free
netstat -ant | grep 5001
```

### Backend won't start
```bash
# Check Node version
node --version  # Should be 14+

# Clear npm cache
npm cache clean --force

# Reinstall packages
rm -rf node_modules package-lock.json
npm install
```

### Frontend won't load
```bash
# Clear browser cache (Ctrl+Shift+Delete)
# Or use incognito mode

# Check .env file
cat frontend/.env

# Restart with: npm run dev
```

### Timeouts on face verification
```bash
# Increase interval in .env
VITE_WEBCAM_INTERVAL=15000  # 15 seconds

# Or check Python is running
curl http://localhost:5001/health
```

---

## 📱 Test with Different Scenarios

### ✅ Successful Verification
1. Good lighting (80-200 brightness)
2. Face centered, filling ~25% of frame
3. Face frontal (not tilted)
4. Clear background
5. No glasses/masks
Result: ✅ VALID

### ❌ Failed Verification
1. Different lighting
2. Different angle
3. Face too small/large
4. Blurry image
Result: ❌ INVALID → Auto-logout after 3 attempts

### ℹ️ No Face Detected
1. Face outside frame
2. Camera pointing away
3. Extreme angle
4. Very poor lighting
Result: ℹ️ NO_FACE → Try again

---

## 📊 Monitor Performance

### Check Logs
**Python:**
```
Looking for: "❌ Verify face error" or "✅ Face verified"
```

**Backend:**
```
Looking for: "Face verification error" or "Suspicious face reported"
```

**Frontend:**
```
Open DevTools (F12) → Console
Looking for: "REQUEST LOG" and "Socket connected"
```

### Monitor Resources
```bash
# Check Python CPU/Memory
top  # or htop

# Check Node CPU/Memory
ps aux | grep node

# Check MongoDB connection
curl http://localhost:27017/  # Should fail (that's ok)
```

---

## 🎯 Success Indicators

✅ You know it's working when:
1. ✅ Python engine starts without errors
2. ✅ Backend connects to MongoDB
3. ✅ Frontend loads http://localhost:5176
4. ✅ Can sign up and create account
5. ✅ Can register face successfully
6. ✅ Dashboard shows real-time verification
7. ✅ Auto-logout works on 3 failed attempts
8. ✅ Admin sees suspicious faces in real-time

---

## 🚨 If Something Goes Wrong

### Reset Everything
```bash
# Stop all services (Ctrl+C in each terminal)

# Kill any remaining processes
pkill -f "python app.py"
pkill -f "node backend"
pkill -f "npm run dev"

# Wait 5 seconds, then restart
```

### Check Database
```bash
# MongoDB connection string in .env should be valid
# Test: mongosh connection-string-here
```

### Clear Cache & Restart
```bash
# Frontend
cd frontend
rm -rf node_modules .vite
npm install
npm run dev

# Backend
cd backend
rm -rf node_modules
npm install
npm start
```

---

## 📚 Learn More

- `FACE_RECOGNITION_FIXES.md` - How face recognition works
- `TIMEOUT_FIXES.md` - Performance optimization
- `IMPLEMENTATION_COMPLETE.md` - Full technical details
- `BACKEND_API_SPECS.md` - API documentation
- `.env.example` - Configuration options

---

## ✨ You're All Set!

FaceShield v2.0 is ready to use. Start the three terminals and enjoy! 🎉

**Need help?** Check the documentation files above or review console logs.

---

**Last Updated:** March 2, 2026
**Version:** 2.0
**Status:** ✅ Ready to Use

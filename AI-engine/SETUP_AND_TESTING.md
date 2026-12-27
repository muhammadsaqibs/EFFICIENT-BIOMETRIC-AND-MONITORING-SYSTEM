# 🚀 AI Engine - Setup & Testing Guide

## ✅ STEP 1: Folder Structure - COMPLETE

```
AI-engine/
├── app.py                          ✅ Flask API (Created)
├── face_utils.py                   ✅ Face recognition module
├── test_face_utils.py              ✅ Testing utility
├── requirements.txt                ✅ Dependencies
├── models/                         ✅ Models folder (Created - Pickle storage)
│   └── [face_encodings.pickle]     (Auto-created on first register)
├── encodings/                      ✅ Encodings folder
│   └── face_encodings.pickle       (Alternative storage)
└── [documentation files]
```

---

## 📥 STEP 2: Install Dependencies

### Option A: Auto Setup (Windows)
```bash
setup.bat
```

### Option B: Manual Setup
```bash
pip install -r requirements.txt
```

### Required Packages
```
Flask==3.0.0                    # Web framework
face-recognition==1.3.5         # Face encoding
opencv-python==4.8.1.78         # Image processing
numpy==1.24.3                   # Numerical operations
Werkzeug==3.0.0                 # File handling
```

---

## ▶️ STEP 3: Run Flask API

### Terminal Command

```bash
cd AI-engine
python app.py
```

### Expected Output

```
╔════════════════════════════════════════════════════════════╗
║    FaceShield Face Recognition API - Starting...          ║
╚════════════════════════════════════════════════════════════╝

📚 API Endpoints:
   GET    /health              - Health check
   POST   /register_face       - Register a face
   POST   /verify_face         - Verify a face
   GET    /users               - Get registered users
   GET    /stats               - Get statistics

🌐 Server: http://localhost:5000
📝 Documentation: See QUICK_START.md or FACE_UTILS_GUIDE.md

 * Running on http://127.0.0.1:5000
 * Press CTRL+C to quit
```

✅ **If you see this, API is running successfully!**

---

## 🧪 STEP 4: Test with Postman

### 4.1 Health Check (Warm-up)

**Method:** GET
**URL:** `http://127.0.0.1:5000/health`

**Expected Response:**
```json
{
  "status": "healthy",
  "service": "FaceShield Face Recognition API",
  "version": "1.0.0",
  "timestamp": "2026-02-23T..."
}
```

---

### 4.2 Register a Face ⭐ (Main Test)

**Method:** POST
**URL:** `http://127.0.0.1:5000/register_face`

**Headers:**
```
Content-Type: multipart/form-data
```

**Form Data:**
| Key | Value | Type |
|-----|-------|------|
| `image` | [Your image file] | File |
| `user_id` | `101` | Text |

**Step-by-Step in Postman:**

1. **Create Request**
   - Click "+" to create new request
   - Select method: **POST**
   - Enter URL: `http://127.0.0.1:5000/register_face`

2. **Go to Body Tab**
   - Select: `form-data`

3. **Add Fields**
   ```
   Key: image
   Value: [Click file icon and select image]
   Type: File
   
   Key: user_id
   Value: 101
   Type: Text
   ```

4. **Click Send**

**Expected Response (Success):**
```json
{
  "status": "success",
  "timestamp": "2026-02-23T12:34:56.123456",
  "user_id": "101",
  "status": "REGISTERED",
  "encoding_dimension": 128,
  "face_location": {
    "top": 50,
    "right": 200,
    "bottom": 250,
    "left": 100
  },
  "message": "Face registered successfully for user 101"
}
```

**Possible Responses:**

| Status | Message | Action |
|--------|---------|--------|
| ✅ REGISTERED | Face successfully registered | Continue to verify |
| ⚠️ NO_FACE | No face detected in image | Use clearer image |
| ❌ ERROR | Registration failed | Check image format |

---

### 4.3 Register More Users

**Repeat Step 4.2 with:**
- User ID: `102`, image: photo2.jpg
- User ID: `103`, image: photo3.jpg

---

### 4.4 Verify a Face ⭐ (Verification Test)

**Method:** POST
**URL:** `http://127.0.0.1:5000/verify_face`

**Form Data:**
| Key | Value | Type |
|-----|-------|------|
| `image` | [Same user's image] | File |

**Expected Response (Match Found):**
```json
{
  "status": "success",
  "timestamp": "2026-02-23T12:34:56.123456",
  "result": "VALID",
  "user_id": "101",
  "confidence": 0.9542,
  "distance": 0.3421,
  "face_location": {...},
  "message": "Face verified successfully. User: 101"
}
```

**Expected Response (No Match):**
```json
{
  "status": "success",
  "timestamp": "2026-02-23T12:34:56.123456",
  "result": "INVALID",
  "confidence": 0.0,
  "distance": 1.0,
  "message": "Face does not match any registered user"
}
```

---

### 4.5 Get Registered Users

**Method:** GET
**URL:** `http://127.0.0.1:5000/users`

**Expected Response:**
```json
{
  "status": "success",
  "timestamp": "2026-02-23T12:34:56.123456",
  "users": ["101", "102", "103"],
  "count": 3,
  "message": "Found 3 registered users"
}
```

---

### 4.6 Get Statistics

**Method:** GET
**URL:** `http://127.0.0.1:5000/stats`

**Expected Response:**
```json
{
  "status": "success",
  "timestamp": "2026-02-23T12:34:56.123456",
  "total_users": 3,
  "average_encoding_size": 128,
  "total_encodings": 3,
  "message": "Statistics retrieved successfully"
}
```

---

## 📋 Complete Test Sequence

Follow this order for complete testing:

### Test 1: Health Check ✅
```
GET /health
Expect: {"status": "healthy"}
```

### Test 2: Register User 101 ✅
```
POST /register_face
Form: image=photo1.jpg, user_id=101
Expect: {"status": "success", "status": "REGISTERED"}
```

### Test 3: Register User 102 ✅
```
POST /register_face
Form: image=photo2.jpg, user_id=102
Expect: {"status": "success", "status": "REGISTERED"}
```

### Test 4: Verify User 101 (Same Photo) ✅
```
POST /verify_face
Form: image=photo1.jpg
Expect: {"result": "VALID", "user_id": "101"}
```

### Test 5: Verify User 101 (Different Photo) ✅
```
POST /verify_face
Form: image=photo1_alternative.jpg
Expect: {"result": "VALID", "user_id": "101"}
```

### Test 6: Verify Unknown User ✅
```
POST /verify_face
Form: image=unknown_person.jpg
Expect: {"result": "INVALID"}
```

### Test 7: List All Users ✅
```
GET /users
Expect: {"users": ["101", "102"], "count": 2}
```

### Test 8: Get Statistics ✅
```
GET /stats
Expect: {"total_users": 2}
```

---

## 🖼️ Image Requirements

For best results, use images with:

✅ **Good:**
- Clear face (100-200 pixels)
- Front-facing or slight angle
- Bright lighting
- No shadows or occlusions
- Single person per image

❌ **Avoid:**
- Too dark or blurry
- Multiple people in one image
- Side profile only
- Face too small (<50px)
- Glasses or hats covering eyes

---

## 🐛 Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'flask'"

**Solution:**
```bash
pip install Flask
```

### Issue: "ModuleNotFoundError: No module named 'face_recognition'"

**Solution:**
```bash
pip install face-recognition opencv-python numpy
```

### Issue: "Address already in use"

**Solution:**
```bash
# Change port in app.py line 350
app.run(host='0.0.0.0', port=5001)  # Use 5001 instead of 5000
```

### Issue: "No face detected"

**Solution:**
- Use clear, well-lit image
- Make sure entire face is visible
- Try different angle/distance

### Issue: "Permission denied" (encodings folder)

**Solution:**
```bash
# Delete encodings folder and re-run
# It will auto-create on first register
rmdir /s encodings
```

---

## 📁 Pickle File Storage

The encoding pickle file will be saved at:

```
AI-engine/encodings/face_encodings.pickle
```

**Contents:**
- All registered user encodings
- 128-dimensional vectors (OpenFace format)
- ~130 bytes per user

**Example Structure:**
```python
# After registering users 101, 102, 103
{
    '101': array([...128 values...]),
    '102': array([...128 values...]),
    '103': array([...128 values...])
}
```

---

## 🎯 Next Steps

### Immediate (Now)
- [x] Create models/ folder
- [x] Install dependencies
- [x] Run `python app.py`
- [x] Test with Postman

### After Testing
- [ ] Register all needed users
- [ ] Test verification accuracy
- [ ] Adjust MATCH_THRESHOLD if needed
- [ ] Integrate with frontend

### Production
- [ ] Set up database (MongoDB)
- [ ] Add authentication
- [ ] Setup logging
- [ ] Deploy to server

---

## 💾 Postman Collection Export

Save this for quick testing:

**Postman Collection URL:**
```
POST http://127.0.0.1:5000/register_face
GET  http://127.0.0.1:5000/users
POST http://127.0.0.1:5000/verify_face
GET  http://127.0.0.1:5000/stats
GET  http://127.0.0.1:5000/health
```

---

## ✨ Success Checklist

Once you complete all tests, check:

- [ ] Health endpoint responds
- [ ] Can register User 101 successfully
- [ ] Can register User 102 successfully
- [ ] Can verify User 101 as VALID
- [ ] Can verify unknown user as INVALID
- [ ] Users list shows both users
- [ ] Stats show 2 users
- [ ] No errors in terminal
- [ ] Pickle file created in encodings/

---

## 🎉 You're Ready!

**API Status:** ✅ READY

Your FaceShield Face Recognition API is running and ready for testing!

**Start:** `python app.py`
**Test:** Use Postman with above endpoints
**Deploy:** Follow integration guide next

---

**Happy Testing! 🚀**

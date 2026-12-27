# 🎭 Face Utils - Biometric Monitoring Module

A production-ready Python face recognition and verification system for biometric monitoring. Part of the **FaceShield** efficient biometric and monitoring system.

---

## 🌟 Features

✨ **Face Registration** - Register users' faces with automatic encoding generation
✨ **Face Verification** - Verify incoming faces against registered encodings
✨ **User Management** - Get users, delete encodings, clear all data
✨ **Memory Efficient** - ~130 bytes per user, no disk image storage
✨ **Fast Processing** - ~400ms per operation
✨ **Error Handling** - Comprehensive status codes and error messages
✨ **Integration Ready** - Works standalone or with Flask/Node.js
✨ **Configurable** - Adjustable match threshold and detection model

---

## 📦 What's Inside

| File | Purpose |
|------|---------|
| **face_utils.py** | Main module with register/verify functions |
| **test_face_utils.py** | Interactive testing utility with CLI support |
| **app_with_face_utils.py** | Flask integration example (6 endpoints) |
| **QUICK_START.md** | 5-minute quick start guide (START HERE!) |
| **FACE_UTILS_GUIDE.md** | Comprehensive documentation & examples |
| **requirements.txt** | Python package dependencies |
| **setup.bat** | Windows setup script (auto-install) |
| **README.md** | This file |

---

## 🚀 Quick Start (2 Minutes)

### 1️⃣ Install Dependencies

**Windows (Auto):**
```bash
setup.bat
```

**Manual:**
```bash
pip install -r requirements.txt
```

### 2️⃣ Register a Face

```python
import cv2
from face_utils import register_face

image = cv2.imread('my_face.jpg')
result = register_face(image, 'saqib')

print(result)
# {'status': 'REGISTERED', 'user_id': 'saqib', ...}
```

### 3️⃣ Verify a Face

```python
import cv2
from face_utils import verify_face

image = cv2.imread('test_face.jpg')
result = verify_face(image)

print(result)
# {'status': 'VALID', 'user_id': 'saqib', 'confidence': 0.95, ...}
```

**👉 For more examples, see [QUICK_START.md](QUICK_START.md)**

---

## 📖 Documentation

| Document | When to Read |
|----------|-------------|
| **[QUICK_START.md](QUICK_START.md)** | 👈 START HERE! Quick examples & common tasks |
| **[FACE_UTILS_GUIDE.md](FACE_UTILS_GUIDE.md)** | Complete API reference, advanced examples |
| **[face_utils.py](face_utils.py)** | Source code with detailed comments |
| **[test_face_utils.py](test_face_utils.py)** | Test examples and usage patterns |
| **[app_with_face_utils.py](app_with_face_utils.py)** | Flask integration example |

---

## 🔧 Core API

### `register_face(image, user_id)`

Register a face and save its encoding.

```python
result = register_face(image, 'user_001')

# Result:
# {
#     'status': 'REGISTERED | NO_FACE | ERROR',
#     'user_id': 'user_001',
#     'encoding_dimension': 128,
#     'message': '...',
#     'face_location': {'top': ..., 'right': ..., ...}
# }
```

### `verify_face(image)`

Verify a face against registered encodings.

```python
result = verify_face(image)

# Result:
# {
#     'status': 'VALID | INVALID | NO_FACE | ERROR',
#     'user_id': 'matched_user_id',
#     'confidence': 0.95,
#     'distance': 0.35,
#     'message': '...',
#     'face_location': {...}
# }
```

### Utility Functions

```python
# Get list of registered users
users = get_registered_users()

# Delete a user's encoding
delete_user_encoding(user_id)

# Clear all encodings
clear_all_encodings()

# Get statistics
stats = get_encoding_stats()
```

**👉 Full API reference: [FACE_UTILS_GUIDE.md](FACE_UTILS_GUIDE.md#-api-reference)**

---

## 🧪 Testing

### Run Interactive Tests
```bash
python test_face_utils.py
```

### Register from Command Line
```bash
python test_face_utils.py --register image.jpg user_id
```

### Verify from Command Line
```bash
python test_face_utils.py --verify image.jpg
```

### See Registered Users
```bash
python test_face_utils.py --users
```

### Run Full Test Sequence
```bash
python test_face_utils.py --full-test
```

**👉 Full testing guide: [QUICK_START.md](QUICK_START.md#-testing-with-test-script)**

---

## 🌐 Flask Integration

### Start Flask Server
```bash
python app_with_face_utils.py
```

### Available Endpoints

```
POST   /api/face/register         Register a face
POST   /api/face/verify           Verify a face
GET    /api/face/users            Get registered users
GET    /api/face/stats            Get statistics
DELETE /api/face/users/<user_id>  Delete user
GET    /health                    Health check
```

### Example Request (cURL)
```bash
curl -X POST http://localhost:5001/api/face/register \
  -H "Content-Type: application/json" \
  -d '{
    "image": "base64_encoded_image_here",
    "user_id": "user_001"
  }'
```

**👉 Full Flask guide: [QUICK_START.md](QUICK_START.md#-flask-integration)**

---

## 📊 Return Values

### Status Codes

| Status | Meaning | Action |
|--------|---------|--------|
| `REGISTERED` | ✅ Face registered successfully | Save user_id |
| `NO_FACE` | ⚠️  No face detected in image | Ask for clearer image |
| `VALID` | ✅ Face verified successfully | Grant access |
| `INVALID` | ❌ Face doesn't match any user | Deny access |
| `ERROR` | ❌ System error occurred | Check logs |

### Confidence Scores

```
0.90-1.00  → High confidence (safe)
0.70-0.90  → Medium confidence (consider 2FA)
0.00-0.70  → Low confidence (reject)
```

---

## 🎞️ Example Workflow

```python
from face_utils import register_face, verify_face, get_registered_users
import cv2

# ✅ STEP 1: Register users
register_face(cv2.imread('saqib.jpg'), 'saqib')
register_face(cv2.imread('ahmed.jpg'), 'ahmed')

# ✅ STEP 2: Verify faces
result = verify_face(cv2.imread('test.jpg'))

if result['status'] == 'VALID':
    print(f"✅ Welcome {result['user_id']}")
else:
    print("❌ Access denied")

# ✅ STEP 3: Check statistics
users = get_registered_users()
print(f"Registered users: {users}")
```

---

## ⚙️ Configuration

### Change Match Threshold

Edit `face_utils.py` line 15:
```python
MATCH_THRESHOLD = 0.6  # Default (balanced)
MATCH_THRESHOLD = 0.55 # Stricter (fewer false matches)
MATCH_THRESHOLD = 0.65 # More lenient (fewer rejections)
```

### Change Detection Model

Edit `face_utils.py` line 10:
```python
MODEL = "hog"   # CPU mode (default, faster)
MODEL = "cnn"   # GPU mode (more accurate, slower)
```

---

## 📁 File Structure

```
AI-engine/
├── face_utils.py                ← Main module ⭐
├── test_face_utils.py           ← Testing utility
├── app_with_face_utils.py       ← Flask example
├── encodings/                   ← Pickle storage (auto-created)
│   └── face_encodings.pickle
├── QUICK_START.md               ← Quick guide (start here!)
├── FACE_UTILS_GUIDE.md          ← Full documentation
├── requirements.txt             ← Dependencies
├── setup.bat                    ← Auto-setup script
└── README.md                    ← This file
```

---

## 🔐 Security Features

✅ **No Image Disk Storage** - Images never saved to disk
✅ **Irreversible Encoding** - Cannot reverse encoding to original image
✅ **Euclidean Distance Matching** - Proven face matching algorithm
✅ **Configurable Threshold** - Adjust security vs usability
✅ **Error Handling** - Graceful degradation

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "No face detected" | Use clear image, bright lighting, centered face |
| "Multiple faces detected" | Use image with only one person |
| "ModuleNotFoundError" | Run: `pip install -r requirements.txt` |
| "Low confidence matching" | Lower MATCH_THRESHOLD or use better image |
| "Permission denied" | Check file permissions on encodings/ |
| "Cannot import face_utils" | Ensure face_utils.py in same directory |

**👉 Complete troubleshooting: [QUICK_START.md](QUICK_START.md#-common-issues)**

---

## 💡 Tips for Best Results

1. **Use Quality Images**
   - Face should be 100-200 pixels
   - Frontal or slight angle only
   - Good lighting (no shadows)
   - No glasses or occlusions

2. **Batch Processing**
   - Register multiple users at once
   - Verify sequences of images
   - Use test script for consistency

3. **Performance Tuning**
   - Register with best looking image
   - Use HOG for CPU efficiency
   - Cache encodings in memory if possible

4. **Integration**
   - Use face_utils directly in Python scripts
   - Wrap with Flask for HTTP endpoints
   - Integrate with Node.js backend via API

---

## 🚀 Next Steps

- [x] Read [QUICK_START.md](QUICK_START.md) for basic examples
- [ ] Run `python test_face_utils.py` to verify setup
- [ ] Try registering and verifying with your own images
- [ ] Read [FACE_UTILS_GUIDE.md](FACE_UTILS_GUIDE.md) for advanced usage
- [ ] Integrate with your backend system
- [ ] Deploy to production

---

## 📞 Support

1. **Quick Questions** → Read [QUICK_START.md](QUICK_START.md)
2. **API Details** → Read [FACE_UTILS_GUIDE.md](FACE_UTILS_GUIDE.md)
3. **Code Examples** → See [test_face_utils.py](test_face_utils.py)
4. **Flask Integration** → See [app_with_face_utils.py](app_with_face_utils.py)
5. **Source Code** → See [face_utils.py](face_utils.py) with detailed comments

---

## 📋 System Requirements

- **Python** 3.8 or higher
- **RAM** 512MB minimum (1GB+ recommended)
- **Disk** 500MB for dependencies
- **Processor** Any modern CPU (GPU optional)
- **OS** Windows, macOS, or Linux

---

## 📄 License

Part of FaceShield - Efficient Biometric and Monitoring System

---

## 🙏 Credits

Built with:
- **face_recognition** - OpenFace 128D encoding model
- **OpenCV** - Image processing and face detection
- **NumPy** - Numerical operations
- **Python 3.8+** - Programming language

---

## 🎯 Quick Links

- [QUICK_START.md](QUICK_START.md) - Start here! ⭐
- [FACE_UTILS_GUIDE.md](FACE_UTILS_GUIDE.md) - Full documentation
- [face_utils.py](face_utils.py) - Source code
- [test_face_utils.py](test_face_utils.py) - Testing examples
- [app_with_face_utils.py](app_with_face_utils.py) - Flask integration

---

**🚀 Ready to build your biometric system!**

Start with [QUICK_START.md](QUICK_START.md) for the first 5 minutes of usage.

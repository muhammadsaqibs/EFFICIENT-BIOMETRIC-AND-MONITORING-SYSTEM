# 🚀 Python AI Engine Setup & Installation Guide

## ✅ Prerequisites

Before starting, ensure you have:

1. **Python 3.8 or higher**
   - Download from: https://www.python.org/downloads/
   - Add Python to PATH during installation

2. **Visual C++ Build Tools** (for dlib on Windows)
   - Download from: https://visualstudio.microsoft.com/downloads/
   - Or install: `Microsoft C++ Build Tools`

3. **Backend Server Running**
   - Node.js backend should be running on `http://localhost:5000`

---

## 📦 Installation Steps

### Step 1: Navigate to Python Directory

```bash
cd "path/to/FYP FRONTEND FOLDER/python"
```

### Step 2: Run Startup Script (Windows)

**Option A: Easy Method - Using Batch Script**
```bash
start.bat
```

This will automatically:
- Create a virtual environment
- Install all dependencies
- Start the Python server

**Option B: Manual Setup**

Create Python virtual environment:
```bash
python -m venv venv
```

Activate virtual environment:
```bash
# Windows
venv\Scripts\activate.bat

# Mac/Linux
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

### Step 3: Run the Server

```bash
python app.py
```

You should see:
```
╔════════════════════════════════════════════════════════════════╗
║        🤖 FaceShield Python AI Engine - Flask App             ║
╚════════════════════════════════════════════════════════════════╝

📡 Server Status: RUNNING ✅
🔗 URL: http://localhost:5001
📊 Environment: development
💾 Backend: http://localhost:5000
```

---

## 🔧 Troubleshooting

### Error: "Python not found"
- **Solution**: Install Python 3.8+ and add to PATH
- Verify: `python --version`

### Error: "Failed to install dlib"
- **Solution**: Install Microsoft C++ Build Tools first
- Or use: `pip install dlib==19.24.2`

### Error: "face_recognition module not found"
- **Solution**: Ensure virtual environment is activated
- Then: `pip install face-recognition`

### Error: "Port 5001 already in use"
- **Solution**: Change `PYTHON_PORT` in `.env` to unused port (e.g., 5002)
- Then restart server

### ImportError: No module named 'cv2'
- **Solution**: 
```bash
pip install opencv-python==4.8.1.78
```

---

## 🧪 Testing the Server

### Test 1: Health Check
```bash
# Open in browser or curl
GET http://localhost:5001/health

# Response:
{
    "status": "Python AI Engine Running ✅",
    "port": 5001,
    "environment": "development"
}
```

### Test 2: Face Detection
```bash
POST http://localhost:5001/api/face/detect

Body:
{
    "image": "base64_encoded_image_string"
}
```

### Test 3: Face Encoding
```bash
POST http://localhost:5001/api/face/encode

Body:
{
    "image": "base64_encoded_image_string"
}
```

---

## 📊 API Endpoints

### 1. Face Detection
```
POST /api/face/detect
Content-Type: application/json

Request:
{
    "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}

Response (200):
{
    "success": true,
    "message": "1 face(s) detected",
    "data": {
        "faces": [
            {
                "x": 100,
                "y": 100,
                "width": 200,
                "height": 200,
                "confidence": 0.95
            }
        ],
        "face_count": 1,
        "image_with_boxes": "base64_string"
    }
}
```

### 2. Face Encoding
```
POST /api/face/encode
Content-Type: application/json

Request:
{
    "image": "data:image/jpeg;base64,..."
}

Response (200):
{
    "success": true,
    "message": "Face encoding generated successfully",
    "data": {
        "encoding": [0.123, 0.456, ..., -0.789],  // 128D array
        "face_location": {
            "x": 100,
            "y": 100,
            "width": 200,
            "height": 200
        },
        "face_count": 1
    }
}
```

### 3. Face Verification
```
POST /api/face/verify
Content-Type: application/json

Request:
{
    "encoding1": [0.123, 0.456, ..., -0.789],
    "encoding2": [0.123, 0.456, ..., -0.789]
}

Response (200):
{
    "success": true,
    "message": "Same person detected!",
    "data": {
        "match": true,
        "confidence": 94.5,
        "distance": 0.35,
        "similarity": 0.945,
        "threshold": 0.6
    }
}
```

### 4. Capture and Encode
```
POST /api/face/capture-and-encode
Content-Type: application/json

Request:
{
    "image": "data:image/jpeg;base64,..."
}

Response (200):
{
    "success": true,
    "message": "Face captured and encoded successfully",
    "data": {
        "encoding": [0.123, 0.456, ...],
        "face_location": {...},
        "image_with_face": "base64_string",
        "face_count": 1
    }
}
```

---

## 🔌 Integration with Backend

The Python server communicates with Node.js backend on:
- Backend URL: `http://localhost:5000`
- Python URL: `http://localhost:5001`

### How it Works:

1. **User Registration (Face)**
   - Frontend captures image
   - Sends to Python API `/api/face/capture-and-encode`
   - Gets back 128D face encoding
   - Sends encoding to Backend `/api/face/register`
   - Backend stores in MongoDB

2. **User Login (Face Verification)**
   - Frontend captures face
   - Sends to Python API `/api/face/capture-and-encode`
   - Gets encoding
   - Sends to Backend `/api/face/verify` with stored encoding
   - Backend calls Python again to verify
   - Login allowed if match > 90%

---

## 📁 Project Structure

```
python/
├── app.py                    # Main Flask application
├── config.py               # Configuration settings
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables
├── start.bat              # Startup script (Windows)
├── README.md              # Project readme
├── models/
│   ├── face_detector.py   # Face detection module
│   ├── face_encoder.py    # Face encoding module
│   ├── face_verifier.py   # Face verification module
│   └── __init__.py
├── routes/
│   ├── face_routes.py     # API endpoints
│   └── __init__.py
└── utils/
    ├── image_utils.py     # Image processing utilities
    ├── response.py        # Response formatting
    └── __init__.py
```

---

## 🔐 Security Considerations

1. **Input Validation**: All images are validated before processing
2. **Image Resizing**: Large images are automatically resized
3. **Error Handling**: Comprehensive error messages without exposing sensitive info
4. **CORS**: Enabled for frontend and backend only
5. **Base64 Encoding**: Images sent as base64 for safe transmission

---

## ⚡ Performance Tips

1. **Resize Images**: Send images <= 800x600 for faster processing
2. **Lighting**: Ensure adequate lighting for better face detection
3. **Face Size**: Face should be at least 30x30 pixels
4. **CPU vs GPU**: Change model in `FaceEncoder.__init__` from "hog" to "cnn" for better accuracy (slower)

---

## 📈 Accuracy Settings

In `models/face_verifier.py`:

```python
THRESHOLD = 0.6  # Distance threshold (0-1)
CONFIDENCE_THRESHOLD = 0.6  # Confidence threshold
```

- Lower threshold = stricter matching (fewer false positives)
- Higher threshold = looser matching (more false positives)

**Recommended values:**
- High security: 0.5
- Normal: 0.6
- Loose: 0.7

---

## 🐛 Debugging

Enable detailed logging by modifying `app.py`:

```python
app.run(
    host='0.0.0.0',
    port=5001,
    debug=True,  # Set to True for debugging
    threaded=True
)
```

Then check console for detailed error messages.

---

## 📚 Dependencies Explained

| Package | Version | Purpose |
|---------|---------|---------|
| flask | 3.0.0 | Web framework |
| flask-cors | 4.0.0 | CORS support |
| opencv-python | 4.8.1.78 | Image processing |
| face-recognition | 1.3.5 | Face recognition |
| numpy | 1.24.3 | Numerical computing |
| Pillow | 10.0.0 | Image library |
| python-dotenv | 1.0.0 | Environment variables |
| dlib | 19.24.2 | Deep learning library |

---

## ✅ Verification Checklist

- [ ] Python 3.8+ installed
- [ ] C++ Build Tools installed
- [ ] Virtual environment created
- [ ] Dependencies installed
- [ ] Server starts without errors
- [ ] Health check responds
- [ ] Can detect faces
- [ ] Can encode faces
- [ ] Face verification works

---

**Setup Date**: February 16, 2026
**Status**: ✅ Ready to Use
**Version**: 1.0.0

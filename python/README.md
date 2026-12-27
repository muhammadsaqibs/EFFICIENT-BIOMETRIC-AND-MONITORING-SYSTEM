# FaceShield Python AI Engine

This is the Python backend for facial recognition and verification.

## Components

1. **Face Detector** - Uses OpenCV Haar Cascade to detect faces
2. **Face Encoder** - Uses face_recognition library to generate 128D encodings
3. **Face Verifier** - Compares face encodings to verify if they match

## Models

- `models/face_detector.py` - Face detection using OpenCV
- `models/face_encoder.py` - Face encoding using face_recognition
- `models/face_verifier.py` - Face verification and comparison

## Routes

- `POST /api/face/detect` - Detect faces in image
- `POST /api/face/encode` - Get face encoding
- `POST /api/face/verify` - Verify two faces
- `POST /api/face/capture-and-encode` - Capture and encode face

## Setup

```bash
# Install dependencies
pip install -r requirements.txt

# Run the app
python app.py
```

## Environment Variables

- `NODE_ENV` - Environment (development/production)
- `PYTHON_PORT` - Port to run on (default: 5001)
- `BACKEND_URL` - Backend server URL

# Face Utils Configuration Guide

This guide helps you configure Face Utils for your specific system integration needs.

---

## 🔧 Configuration Files

### 1. Face Utils Configuration (face_utils.py)

Edit these settings at the top of `face_utils.py`:

```python
# ═══════════════════════════════════════════════════════
# CONFIGURATION SECTION (Edit these values)
# ═══════════════════════════════════════════════════════

# Face detection model
# Options: "hog" (CPU, faster), "cnn" (GPU, more accurate)
MODEL = "hog"

# Face matching threshold (0.0 - 1.0)
# Lower = stricter matching, Higher = more lenient
# Recommended: 0.6 (balanced)
MATCH_THRESHOLD = 0.6

# Encoding directory path
ENCODING_DIR = "encodings"
ENCODING_FILE = "face_encodings.pickle"

# Number of face encodings to generate per face (currently fixed)
NUM_ENCODINGS = 1
```

---

### 2. Flask Configuration (app_with_face_utils.py)

Edit these settings at the top of `app_with_face_utils.py`:

```python
# ═══════════════════════════════════════════════════════
# FLASK CONFIGURATION
# ═══════════════════════════════════════════════════════

from flask import Flask, jsonify, request
from flask_cors import CORS
import cv2
import base64
import numpy as np
from face_utils import register_face, verify_face, get_registered_users, get_encoding_stats

app = Flask(__name__)
CORS(app)

# Configuration
app.config.update(
    DEBUG=False,              # Set to True for development
    MAX_CONTENT_LENGTH=5 * 1024 * 1024,  # 5MB max upload
    SECRET_KEY='your-secret-key-here',     # Change this!
    JSON_SORT_KEYS=False
)

# Server settings
HOST = '0.0.0.0'            # Listen on all interfaces
PORT = 5001                 # Port number
THREADED = True             # Enable threading
```

---

## 🔌 Integration Scenarios

### Scenario 1: MongoDB Backend Integration

**Goal**: Save face encodings to MongoDB instead of pickle file

**Edit `face_utils.py` - Replace `_load_encodings()` and `_save_encodings()`:**

```python
import pymongo

# Database configuration
MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "faceshield"
ENCODINGS_COLLECTION = "face_encodings"

# MongoDB client
mongo_client = pymongo.MongoClient(MONGO_URI)
db = mongo_client[DB_NAME]
encodings_collection = db[ENCODINGS_COLLECTION]

def _load_encodings():
    """Load encodings from MongoDB"""
    try:
        encodings = {}
        for doc in encodings_collection.find():
            user_id = doc.get('user_id')
            encoding = doc.get('encoding')
            encodings[user_id] = np.array(encoding)
        return encodings
    except Exception as e:
        print(f"Error loading from MongoDB: {e}")
        return {}

def _save_encodings(encodings):
    """Save encodings to MongoDB"""
    try:
        for user_id, encoding in encodings.items():
            encodings_collection.update_one(
                {'user_id': user_id},
                {
                    '$set': {
                        'user_id': user_id,
                        'encoding': encoding.tolist(),
                        'updated_at': datetime.datetime.utcnow()
                    }
                },
                upsert=True
            )
    except Exception as e:
        print(f"Error saving to MongoDB: {e}")
        raise
```

**Install MongoDB driver:**
```bash
pip install pymongo
```

---

### Scenario 2: REST API Integration

**Goal**: Integrate with Node.js backend via REST API

**Edit `app_with_face_utils.py` - Add backend communication:**

```python
import requests

BACKEND_URL = "http://localhost:3000/api"
BACKEND_SECRET = "your-backend-secret"

def send_to_backend(endpoint, data):
    """Send data to Node.js backend"""
    try:
        headers = {
            'Authorization': f'Bearer {BACKEND_SECRET}',
            'Content-Type': 'application/json'
        }
        response = requests.post(
            f"{BACKEND_URL}{endpoint}",
            json=data,
            headers=headers,
            timeout=10
        )
        return response.json()
    except Exception as e:
        print(f"Backend communication error: {e}")
        return None

@app.route('/api/face/register', methods=['POST'])
def register():
    """Register with backend notification"""
    data = request.json
    image_data = base64.b64decode(data['image'])
    image = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)
    
    result = register_face(image, data['user_id'])
    
    if result['status'] == 'REGISTERED':
        # Notify backend
        backend_result = send_to_backend('/face/registered', {
            'user_id': data['user_id'],
            'timestamp': datetime.datetime.utcnow().isoformat()
        })
    
    return jsonify(result)
```

---

### Scenario 3: Webcam Integration (Real-time Processing)

**Goal**: Process realtime webcam feed for face verification

**Create `webcam_processor.py`:**

```python
import cv2
from face_utils import verify_face, register_face, get_registered_users
import threading
import time

class WebcamProcessor:
    def __init__(self, camera_id=0):
        self.camera_id = camera_id
        self.cap = cv2.VideoCapture(camera_id)
        self.running = False
        self.last_result = None
        self.last_timestamp = None
        
    def start(self):
        """Start processing webcam stream"""
        self.running = True
        thread = threading.Thread(target=self._process)
        thread.start()
        
    def stop(self):
        """Stop processing"""
        self.running = False
        self.cap.release()
        
    def _process(self):
        """Process frames in background"""
        while self.running:
            ret, frame = self.cap.read()
            if not ret:
                continue
                
            # Verify face
            result = verify_face(frame)
            
            if result['status'] == 'VALID':
                self.last_result = result
                self.last_timestamp = time.time()
                print(f"✓ Verified: {result['user_id']}")
            elif result['status'] == 'INVALID':
                print(f"✗ No match found")
                
            time.sleep(0.1)  # 100ms interval
            
    def get_latest(self):
        """Get latest verification result"""
        return self.last_result

# Usage
if __name__ == '__main__':
    processor = WebcamProcessor()
    processor.start()
    
    time.sleep(30)
    
    processor.stop()
```

---

## ⚙️ Performance Tuning

### For High Throughput (API Server)

Edit `app_with_face_utils.py`:

```python
# Use connection pooling
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

# Increase timeouts
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(hours=24)

# Enable caching
from flask_caching import Cache
cache = Cache(app, config={'CACHE_TYPE': 'simple'})

@app.route('/api/face/users')
@cache.cached(timeout=300)  # Cache for 5 minutes
def get_users():
    return jsonify(get_registered_users())
```

### For Low Latency (Real-time)

Edit `face_utils.py`:

```python
# Use HOG instead of CNN
MODEL = "hog"

# Reduce encoding precision (if acceptable)
ENCODING_DTYPE = np.float32  # instead of float64

# Pre-load encodings at startup
_ENCODING_CACHE = None

def _get_cached_encodings():
    global _ENCODING_CACHE
    if _ENCODING_CACHE is None:
        _ENCODING_CACHE = _load_encodings()
    return _ENCODING_CACHE
```

---

## 🔐 Security Configuration

### Environment Variables

Create `.env` file:

```bash
# MongoDB
MONGO_URI=mongodb://localhost:27017
DB_NAME=faceshield

# Backend API
BACKEND_URL=http://localhost:3000
BACKEND_SECRET=your-secret-key

# Flask
FLASK_SECRET_KEY=your-flask-secret
FLASK_ENV=production

# Face Utils
MATCH_THRESHOLD=0.6
ENCODING_MODEL=hog
```

Load in Python:

```python
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017')
BACKEND_SECRET = os.getenv('BACKEND_SECRET')
MATCH_THRESHOLD = float(os.getenv('MATCH_THRESHOLD', '0.6'))
```

### Authentication

Add to `app_with_face_utils.py`:

```python
from functools import wraps

def require_auth(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        
        if not auth_header:
            return jsonify({'error': 'Missing authorization'}), 401
            
        try:
            scheme, token = auth_header.split()
            if scheme != 'Bearer':
                raise ValueError('Invalid auth scheme')
            
            # Verify token (implement your verification logic)
            if not verify_token(token):
                return jsonify({'error': 'Invalid token'}), 401
                
        except Exception as e:
            return jsonify({'error': 'Invalid authorization'}), 401
            
        return f(*args, **kwargs)
    return decorated_function

@app.route('/api/face/register', methods=['POST'])
@require_auth
def register():
    # Your registration logic
    pass
```

---

## 📊 Monitoring & Logging

### Add Logging

Create `logging_config.py`:

```python
import logging
import logging.handlers
from datetime import datetime

# Create logger
logger = logging.getLogger('face_utils')
logger.setLevel(logging.INFO)

# File handler
log_dir = 'logs'
os.makedirs(log_dir, exist_ok=True)

file_handler = logging.handlers.RotatingFileHandler(
    f'{log_dir}/face_utils.log',
    maxBytes=10485760,  # 10MB
    backupCount=10
)

# Format
formatter = logging.Formatter(
    '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
file_handler.setFormatter(formatter)

# Add handler
logger.addHandler(file_handler)

# Log example
logger.info(f"Face verification: user_id={user_id}, status={status}")
```

### Metrics Collection

```python
from prometheus_client import Counter, Histogram

# Metrics
registration_counter = Counter(
    'face_registration_total',
    'Total registrations',
    ['status']
)

verification_counter = Counter(
    'face_verification_total',
    'Total verifications',
    ['status']
)

verification_time = Histogram(
    'face_verification_seconds',
    'Verification processing time'
)

# Usage
registration_counter.labels(status='REGISTERED').inc()
with verification_time.time():
    result = verify_face(image)
```

---

## 🧪 Testing Configuration

### Load Testing

Create `load_test.py`:

```python
import concurrent.futures
import requests
import cv2
import base64
import time

def load_test_verify(count=100):
    """Test verification endpoints under load"""
    
    # Load test image
    image = cv2.imread('test_image.jpg')
    _, buffer = cv2.imencode('.jpg', image)
    image_b64 = base64.b64encode(buffer).decode()
    
    url = 'http://localhost:5001/api/face/verify'
    payload = {'image': image_b64}
    
    start_time = time.time()
    
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
        futures = [
            executor.submit(requests.post, url, json=payload)
            for _ in range(count)
        ]
        
        results = []
        for future in concurrent.futures.as_completed(futures):
            try:
                response = future.result()
                results.append(response.status_code == 200)
            except Exception as e:
                results.append(False)
    
    elapsed = time.time() - start_time
    success_rate = sum(results) / len(results) * 100
    
    print(f"Requests: {count}")
    print(f"Success: {sum(results)}/{len(results)} ({success_rate:.1f}%)")
    print(f"Time: {elapsed:.2f}s")
    print(f"Rate: {count/elapsed:.1f} req/s")

if __name__ == '__main__':
    load_test_verify(count=100)
```

---

## 📋 Quick Reference

### Key Configuration Points

| Setting | Current | Impact | When to Change |
|---------|---------|--------|-----------------|
| `MATCH_THRESHOLD` | 0.6 | Matching strictness | Too many false positives/negatives |
| `MODEL` | hog | Speed vs accuracy | GPU available or need more accuracy |
| `MAX_CONTENT_LENGTH` | 5MB | Max image size | Handle larger images |
| `DEBUG` | False | Error verbosity | Development environment |
| `THREADED` | True | Concurrent requests | High traffic scenarios |

### Default Values

```python
# face_utils.py
MODEL = "hog"
MATCH_THRESHOLD = 0.6
ENCODING_DIR = "encodings"

# app_with_face_utils.py
HOST = '0.0.0.0'
PORT = 5001
DEBUG = False
THREADED = True

# Database
MONGO_URI = "mongodb://localhost:27017"
```

---

## ✅ Configuration Checklist

Before deployment:

- [ ] Set appropriate `MATCH_THRESHOLD` for your use case
- [ ] Choose correct `MODEL` based on available hardware
- [ ] Configure database connection if using MongoDB
- [ ] Set up authentication tokens
- [ ] Configure logging and monitoring
- [ ] Set environment variables in `.env`
- [ ] Test with load test script
- [ ] Document any custom configuration
- [ ] Backup original configuration
- [ ] Test in staging environment

---

**Your Face Utils system is now configured and ready to deploy! 🚀**

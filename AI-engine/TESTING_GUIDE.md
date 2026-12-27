# 🧪 Testing Guide - cURL & Postman

## 📌 Quick Start

### Terminal 1: Run Flask API
```bash
cd AI-engine
python app.py
```

Expected: `Running on http://127.0.0.1:5000`

### Terminal 2: Run Tests
Use commands below

---

## 🔵 Test 1: Health Check

### cURL
```bash
curl http://127.0.0.1:5000/health
```

### Response
```json
{
  "status": "healthy",
  "service": "FaceShield Face Recognition API",
  "version": "1.0.0"
}
```

---

## 🔵 Test 2: Register User

### cURL
```bash
curl -X POST http://127.0.0.1:5000/register_face \
  -F "image=@photo.jpg" \
  -F "user_id=101"
```

### PowerShell (Windows)
```powershell
$form = @{
    'image' = Get-Item "photo.jpg"
    'user_id' = '101'
}

# For PowerShell 5.0+
$response = Invoke-WebRequest -Uri "http://127.0.0.1:5000/register_face" `
  -Method Post `
  -Form $form

$response.Content | ConvertFrom-Json | ConvertTo-Json
```

### Python
```python
import requests

response = requests.post(
    'http://127.0.0.1:5000/register_face',
    files={'image': open('photo.jpg', 'rb')},
    data={'user_id': '101'}
)

print(response.json())
```

### Response (Success)
```json
{
  "status": "success",
  "timestamp": "2026-02-23T12:34:56.123456",
  "user_id": "101",
  "status": "REGISTERED",
  "encoding_dimension": 128,
  "message": "Face registered successfully for user 101"
}
```

---

## 🔵 Test 3: Verify Face

### cURL
```bash
curl -X POST http://127.0.0.1:5000/verify_face \
  -F "image=@photo.jpg"
```

### PowerShell (Windows)
```powershell
$form = @{
    'image' = Get-Item "photo.jpg"
}

$response = Invoke-WebRequest -Uri "http://127.0.0.1:5000/verify_face" `
  -Method Post `
  -Form $form

$response.Content | ConvertFrom-Json | ConvertTo-Json
```

### Python
```python
import requests

response = requests.post(
    'http://127.0.0.1:5000/verify_face',
    files={'image': open('photo.jpg', 'rb')}
)

print(response.json())
```

### Response (Match Found)
```json
{
  "status": "success",
  "result": "VALID",
  "user_id": "101",
  "confidence": 0.9542,
  "distance": 0.3421,
  "message": "Face verified successfully. User: 101"
}
```

---

## 🔵 Test 4: List Users

### cURL
```bash
curl http://127.0.0.1:5000/users
```

### PowerShell
```powershell
$response = Invoke-WebRequest -Uri "http://127.0.0.1:5000/users"
$response.Content | ConvertFrom-Json | ConvertTo-Json
```

### Python
```python
import requests

response = requests.get('http://127.0.0.1:5000/users')
print(response.json())
```

### Response
```json
{
  "status": "success",
  "users": ["101", "102", "103"],
  "count": 3,
  "message": "Found 3 registered users"
}
```

---

## 🔵 Test 5: Get Statistics

### cURL
```bash
curl http://127.0.0.1:5000/stats
```

### PowerShell
```powershell
$response = Invoke-WebRequest -Uri "http://127.0.0.1:5000/stats"
$response.Content | ConvertFrom-Json | ConvertTo-Json
```

### Python
```python
import requests

response = requests.get('http://127.0.0.1:5000/stats')
print(response.json())
```

### Response
```json
{
  "status": "success",
  "total_users": 3,
  "average_encoding_size": 128,
  "message": "Statistics retrieved successfully"
}
```

---

## 📦 Postman Collection

### Import Collection

**Method 1: Manual Creation**

1. Open Postman
2. Create new Collection: "FaceShield API"
3. Add requests below

### Request 1: Health Check

```
GET http://127.0.0.1:5000/health
```

### Request 2: Register Face

```
POST http://127.0.0.1:5000/register_face

Body: form-data
- Key: image | Type: File | Value: [Select image]
- Key: user_id | Type: Text | Value: 101
```

### Request 3: Verify Face

```
POST http://127.0.0.1:5000/verify_face

Body: form-data
- Key: image | Type: File | Value: [Select image]
```

### Request 4: List Users

```
GET http://127.0.0.1:5000/users
```

### Request 5: Get Stats

```
GET http://127.0.0.1:5000/stats
```

---

## 🎯 Complete Test Script (Python)

Save as `test_all.py`:

```python
#!/usr/bin/env python3
import requests
import os
import json

BASE_URL = 'http://127.0.0.1:5000'

def print_header(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")

def test_health():
    print_header("TEST 1: Health Check")
    try:
        response = requests.get(f'{BASE_URL}/health')
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_register(image_path, user_id):
    print_header(f"TEST 2: Register User {user_id}")
    try:
        if not os.path.exists(image_path):
            print(f"❌ Image not found: {image_path}")
            return False
        
        with open(image_path, 'rb') as f:
            response = requests.post(
                f'{BASE_URL}/register_face',
                files={'image': f},
                data={'user_id': user_id}
            )
        
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_verify(image_path):
    print_header("TEST 3: Verify Face")
    try:
        if not os.path.exists(image_path):
            print(f"❌ Image not found: {image_path}")
            return False
        
        with open(image_path, 'rb') as f:
            response = requests.post(
                f'{BASE_URL}/verify_face',
                files={'image': f}
            )
        
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_users():
    print_header("TEST 4: List Users")
    try:
        response = requests.get(f'{BASE_URL}/users')
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_stats():
    print_header("TEST 5: Get Statistics")
    try:
        response = requests.get(f'{BASE_URL}/stats')
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == '__main__':
    print("\n🧪 FaceShield API Test Suite")
    print("="*60)
    
    results = []
    
    # Run tests
    results.append(("Health Check", test_health()))
    results.append(("Register User 101", test_register('photo1.jpg', '101')))
    results.append(("Verify Face", test_verify('photo1.jpg')))
    results.append(("List Users", test_users()))
    results.append(("Stats", test_stats()))
    
    # Summary
    print_header("TEST SUMMARY")
    for test_name, passed in results:
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{test_name}: {status}")
    
    total = len(results)
    passed = sum(1 for _, p in results if p)
    print(f"\nTotal: {passed}/{total} tests passed")
```

### Run Tests

```bash
python test_all.py
```

---

## 🔧 Batch Testing (Multiple Users)

Save as `batch_register.py`:

```python
import requests
import os
from pathlib import Path

BASE_URL = 'http://127.0.0.1:5000'

# Directory with images
IMAGE_DIR = '.'

# Get all image files
images = list(Path(IMAGE_DIR).glob('*.jpg')) + \
         list(Path(IMAGE_DIR).glob('*.png'))

print(f"Found {len(images)} images\n")

for idx, image_path in enumerate(images, 1):
    user_id = f"user_{idx:03d}"
    
    with open(image_path, 'rb') as f:
        response = requests.post(
            f'{BASE_URL}/register_face',
            files={'image': f},
            data={'user_id': user_id}
        )
    
    result = response.json()
    status = result.get('status', 'error')
    print(f"✅ {user_id}: {status}" if status == 'REGISTERED' else f"❌ {user_id}: {status}")
```

---

## 📊 Performance Test

Save as `performance_test.py`:

```python
import requests
import time
import concurrent.futures

BASE_URL = 'http://127.0.0.1:5000'
IMAGE_PATH = 'photo.jpg'

def verify_face():
    with open(IMAGE_PATH, 'rb') as f:
        start = time.time()
        response = requests.post(
            f'{BASE_URL}/verify_face',
            files={'image': f}
        )
        elapsed = time.time() - start
    return elapsed, response.status_code == 200

# Test 100 verifications concurrently
print("Running performance test (100 concurrent verifications)...")

with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
    futures = [executor.submit(verify_face) for _ in range(100)]
    
    times = []
    success = 0
    
    for future in concurrent.futures.as_completed(futures):
        elapsed, successful = future.result()
        times.append(elapsed)
        if successful:
            success += 1

print(f"\nResults:")
print(f"  Successful: {success}/100")
print(f"  Average time: {sum(times)/len(times):.3f}s")
print(f"  Min time: {min(times):.3f}s")
print(f"  Max time: {max(times):.3f}s")
print(f"  Throughput: {len(times)/sum(times):.1f} req/sec")
```

---

## 🚀 Ready to Test!

### Quick Start
```bash
# Terminal 1
cd AI-engine
python app.py

# Terminal 2
curl http://127.0.0.1:5000/health
```

**OR use Postman with collection above**

---

**Happy Testing! 🎉**

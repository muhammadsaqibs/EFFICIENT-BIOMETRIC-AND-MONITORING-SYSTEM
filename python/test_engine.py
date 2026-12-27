#!/usr/bin/env python3
"""
🤖 FaceShield Python Engine - Local Testing Utility
Test face registration and verification without Postman
"""

import requests
import base64
import sys
import os
from pathlib import Path

# Configuration
PYTHON_API_URL = "http://localhost:5001"
BACKEND_API_URL = "http://localhost:5000"

def encode_image_to_base64(image_path):
    """Convert image file to base64"""
    try:
        with open(image_path, 'rb') as f:
            return base64.b64encode(f.read()).decode('utf-8')
    except FileNotFoundError:
        print(f"❌ Image file not found: {image_path}")
        return None
    except Exception as e:
        print(f"❌ Error encoding image: {str(e)}")
        return None

def test_python_health():
    """Test if Python API is running"""
    print("\n" + "="*60)
    print("🔎 Testing Python API Health")
    print("="*60)
    
    try:
        response = requests.get(f"{PYTHON_API_URL}/api/face/health", timeout=5)
        if response.status_code == 200:
            print("✅ Python API is running!")
            print(f"Response: {response.json()}")
            return True
        else:
            print(f"❌ Python API returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print(f"❌ Cannot connect to Python API at {PYTHON_API_URL}")
        print("   Make sure Python app is running: py app.py")
        return False
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

def test_face_detection(image_path):
    """Test face detection endpoint"""
    print("\n" + "="*60)
    print("🔎 Testing Face Detection")
    print("="*60)
    
    image_base64 = encode_image_to_base64(image_path)
    if not image_base64:
        return False
    
    print(f"📁 Image: {image_path}")
    print(f"📊 Image size (base64): {len(image_base64)} characters")
    
    payload = {"image": image_base64}
    
    try:
        response = requests.post(
            f"{PYTHON_API_URL}/api/face/detect",
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            faces = data.get('data', {}).get('faces', [])
            print(f"✅ Detection successful!")
            print(f"   Faces detected: {len(faces)}")
            
            for i, face in enumerate(faces):
                print(f"\n   Face {i+1}:")
                print(f"   - Position: ({face['x']}, {face['y']})")
                print(f"   - Size: {face['width']}x{face['height']}")
                print(f"   - Confidence: {face.get('confidence', 'N/A')}")
            
            return True
        else:
            print(f"❌ Detection failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

def test_face_encoding(image_path):
    """Test face encoding endpoint"""
    print("\n" + "="*60)
    print("🧠 Testing Face Encoding")
    print("="*60)
    
    image_base64 = encode_image_to_base64(image_path)
    if not image_base64:
        return False
    
    payload = {"image": image_base64}
    
    try:
        response = requests.post(
            f"{PYTHON_API_URL}/api/face/encode",
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            encoding = data.get('data', {}).get('encoding', [])
            print(f"✅ Encoding successful!")
            print(f"   Encoding dimension: {len(encoding)}")
            print(f"   First 5 values: {encoding[:5]}")
            print(f"   Last 5 values: {encoding[-5:]}")
            
            # Save encoding to file for reference
            with open('test_encoding.txt', 'w') as f:
                f.write(str(encoding))
            print(f"   📁 Encoding saved to: test_encoding.txt")
            
            return True
        else:
            print(f"❌ Encoding failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

def test_face_registration(image_path, user_id):
    """Test face registration endpoint"""
    print("\n" + "="*60)
    print("📝 Testing Face Registration")
    print("="*60)
    
    image_base64 = encode_image_to_base64(image_path)
    if not image_base64:
        return False
    
    print(f"📁 Image: {image_path}")
    print(f"👤 User ID: {user_id}")
    
    payload = {
        "image": image_base64,
        "userId": user_id
    }
    
    try:
        response = requests.post(
            f"{PYTHON_API_URL}/api/face/register",
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Registration successful!")
            print(f"   Status: {data['data']['status']}")
            print(f"   Message: {data['message']}")
            return True
        else:
            print(f"❌ Registration failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

def test_face_verification(image_path, user_id):
    """Test face verification endpoint"""
    print("\n" + "="*60)
    print("✅ Testing Face Verification")
    print("="*60)
    
    image_base64 = encode_image_to_base64(image_path)
    if not image_base64:
        return False
    
    print(f"📁 Image: {image_path}")
    print(f"👤 User ID: {user_id}")
    
    payload = {
        "image": image_base64,
        "userId": user_id
    }
    
    try:
        response = requests.post(
            f"{PYTHON_API_URL}/api/face/verify",
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            result_data = data.get('data', {})
            status = result_data.get('status')
            confidence = result_data.get('confidence')
            
            print(f"✅ Verification complete!")
            print(f"   Status: {status}")
            print(f"   Match: {result_data.get('match')}")
            print(f"   Confidence: {confidence}%")
            print(f"   Distance: {result_data.get('distance'):.3f}")
            print(f"   Similarity: {result_data.get('similarity'):.3f}")
            
            if status == 'VALID':
                print(f"\n   🟢 VALID - Face matches!")
            elif status == 'INVALID':
                print(f"\n   🔴 INVALID - Face does not match")
            else:
                print(f"\n   🟡 NO_FACE - No face detected")
            
            return status == 'VALID'
        else:
            print(f"❌ Verification failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

def print_menu():
    """Print test menu"""
    print("\n" + "="*60)
    print("🤖 FaceShield Python Engine - Test Menu")
    print("="*60)
    print("\n1. Health Check")
    print("2. Detect Faces in Image")
    print("3. Get Face Encoding")
    print("4. Register Face")
    print("5. Verify Face")
    print("6. Run Full Test Sequence")
    print("0. Exit")
    print("\n" + "="*60)

def main():
    print("\n" + "="*60)
    print("🤖 FaceShield Python Engine - Local Testing Utility")
    print("="*60)
    
    while True:
        print_menu()
        choice = input("\nEnter your choice (0-6): ").strip()
        
        if choice == '0':
            print("\n👋 Goodbye!")
            sys.exit(0)
        
        elif choice == '1':
            test_python_health()
        
        elif choice == '2':
            image_path = input("\nEnter path to image file: ").strip()
            if image_path:
                test_face_detection(image_path)
        
        elif choice == '3':
            image_path = input("\nEnter path to image file: ").strip()
            if image_path:
                test_face_encoding(image_path)
        
        elif choice == '4':
            image_path = input("\nEnter path to image file: ").strip()
            user_id = input("Enter MongoDB user ID: ").strip()
            if image_path and user_id:
                test_face_registration(image_path, user_id)
        
        elif choice == '5':
            image_path = input("\nEnter path to image file: ").strip()
            user_id = input("Enter MongoDB user ID: ").strip()
            if image_path and user_id:
                test_face_verification(image_path, user_id)
        
        elif choice == '6':
            print("\n⚠️  Full test sequence requires:")
            print("   1. Python API running")
            print("   2. Backend API running")
            print("   3. MongoDB running")
            print("   4. User ID created in database")
            print("   5. Two image files for registration and verification")
            
            ready = input("\nReady to proceed? (yes/no): ").strip().lower()
            if ready == 'yes':
                image_reg = input("\nEnter path to image for registration: ").strip()
                image_ver = input("Enter path to image for verification: ").strip()
                user_id = input("Enter MongoDB user ID: ").strip()
                
                if image_reg and image_ver and user_id:
                    print("\n" + "="*60)
                    print("Starting Full Test Sequence...")
                    print("="*60)
                    
                    # Check health first
                    if not test_python_health():
                        print("\n❌ Python API not running. Aborting.")
                        continue
                    
                    # Detect faces
                    test_face_detection(image_reg)
                    
                    # Register
                    if test_face_registration(image_reg, user_id):
                        # Verify
                        test_face_verification(image_ver, user_id)
                    
                    print("\n" + "="*60)
                    print("✅ Full Test Sequence Complete!")
                    print("="*60)
        
        else:
            print("\n❌ Invalid choice. Please try again.")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Test interrupted by user")
        sys.exit(0)

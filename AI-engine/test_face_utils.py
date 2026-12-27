#!/usr/bin/env python3
"""
🤖 Face Utils - Quick Test Script
Test face registration and verification locally
"""

import cv2
import numpy as np
import sys
import os
from pathlib import Path

# Add parent directory to path so we can import face_utils
sys.path.insert(0, str(Path(__file__).parent))

from face_utils import (
    register_face, verify_face, 
    get_registered_users, get_encoding_stats,
    delete_user_encoding, clear_all_encodings
)

def print_header(title):
    """Print formatted header"""
    print("\n" + "="*60)
    print(f"  {title}")
    print("="*60 + "\n")

def print_result(result):
    """Pretty print result dictionary"""
    for key, value in result.items():
        if isinstance(value, dict):
            print(f"  {key}:")
            for k, v in value.items():
                print(f"    {k}: {v}")
        elif isinstance(value, float):
            print(f"  {key}: {value:.4f}")
        else:
            print(f"  {key}: {value}")

def test_registration(image_path, user_id):
    """Test face registration"""
    print_header(f"TEST 1: Register Face - {user_id}")
    
    if not os.path.exists(image_path):
        print(f"❌ Image file not found: {image_path}")
        return False
    
    # Load image
    image = cv2.imread(image_path)
    
    if image is None:
        print(f"❌ Failed to load image: {image_path}")
        return False
    
    print(f"✅ Image loaded: {image.shape}")
    print(f"📝 Registering user: {user_id}")
    
    # Register face
    result = register_face(image, user_id)
    
    print("\n📊 Registration Result:")
    print_result(result)
    
    success = result['status'] == 'REGISTERED'
    
    if success:
        print(f"\n✅ REGISTRATION SUCCESS")
    else:
        print(f"\n❌ REGISTRATION FAILED")
    
    return success

def test_verification_same_user(image_path, expected_user_id):
    """Test face verification with same user"""
    print_header(f"TEST 2: Verify Face - Same User ({expected_user_id})")
    
    if not os.path.exists(image_path):
        print(f"❌ Image file not found: {image_path}")
        return False
    
    # Load image
    image = cv2.imread(image_path)
    
    if image is None:
        print(f"❌ Failed to load image: {image_path}")
        return False
    
    print(f"✅ Image loaded: {image.shape}")
    print(f"🔍 Verifying face (expected user: {expected_user_id})")
    
    # Verify face
    result = verify_face(image)
    
    print("\n📊 Verification Result:")
    print_result(result)
    
    if result['status'] == 'VALID':
        print(f"\n✅ VERIFICATION SUCCESS - User matched: {result['user_id']}")
        return result['user_id'] == expected_user_id
    elif result['status'] == 'INVALID':
        print(f"\n❌ VERIFICATION FAILED - No match found")
        return False
    else:
        print(f"\n⚠️  NO FACE DETECTED")
        return False

def test_verification_different_user(image_path):
    """Test face verification with different user"""
    print_header("TEST 3: Verify Face - Different User")
    
    if not os.path.exists(image_path):
        print(f"❌ Image file not found: {image_path}")
        return False
    
    # Load image
    image = cv2.imread(image_path)
    
    if image is None:
        print(f"❌ Failed to load image: {image_path}")
        return False
    
    print(f"✅ Image loaded: {image.shape}")
    print(f"🔍 Verifying different user's face")
    
    # Verify face
    result = verify_face(image)
    
    print("\n📊 Verification Result:")
    print_result(result)
    
    if result['status'] == 'INVALID':
        print(f"\n✅ VERIFICATION SUCCESS - Different user correctly rejected")
        return True
    elif result['status'] == 'VALID':
        print(f"\n❌ VERIFICATION FAILED - Should not have matched")
        return False
    else:
        print(f"\n⚠️  NO FACE DETECTED")
        return False

def test_statistics():
    """Test getting statistics"""
    print_header("TEST 4: Get Encoding Statistics")
    
    stats = get_encoding_stats()
    
    print("📊 Statistics:")
    print_result(stats)
    
    print(f"\n✅ Statistics retrieved successfully")
    
    return True

def test_get_users():
    """Test getting registered users"""
    print_header("TEST 5: Get Registered Users")
    
    users = get_registered_users()
    
    print(f"👥 Registered users ({len(users)}):")
    for i, user in enumerate(users, 1):
        print(f"   {i}. {user}")
    
    print(f"\n✅ Retrieved {len(users)} registered users")
    
    return True

def test_delete_user(user_id):
    """Test deleting a user"""
    print_header(f"TEST 6: Delete User - {user_id}")
    
    print(f"🗑️  Deleting user: {user_id}")
    
    success = delete_user_encoding(user_id)
    
    if success:
        print(f"\n✅ User deleted successfully")
    else:
        print(f"\n❌ Failed to delete user")
    
    return success

def interactive_menu():
    """Interactive menu for testing"""
    print("\n" + "="*60)
    print("  🤖 Face Utils - Interactive Test Menu")
    print("="*60)
    print("\n1. Register face from image file")
    print("2. Verify face from image file")
    print("3. Show registered users")
    print("4. Show encoding statistics")
    print("5. Delete user encoding")
    print("6. Run full test sequence")
    print("0. Exit")
    print("\n" + "="*60)
    
    choice = input("\nEnter your choice (0-6): ").strip()
    
    if choice == '0':
        print("\n👋 Goodbye!")
        return False
    
    elif choice == '1':
        image_path = input("\nEnter image file path: ").strip()
        user_id = input("Enter user ID: ").strip()
        
        if image_path and user_id:
            test_registration(image_path, user_id)
    
    elif choice == '2':
        image_path = input("\nEnter image file path: ").strip()
        
        if image_path:
            test_verification_same_user(image_path, "unknown")
    
    elif choice == '3':
        test_get_users()
    
    elif choice == '4':
        test_statistics()
    
    elif choice == '5':
        user_id = input("\nEnter user ID to delete: ").strip()
        
        if user_id:
            test_delete_user(user_id)
    
    elif choice == '6':
        print("\n⚠️  Full test sequence requires:")
        print("   - Two image files with faces")
        print("   - One should be same person, one different")
        print("   - Good lighting and clear faces")
        
        ready = input("\nReady to proceed? (yes/no): ").strip().lower()
        
        if ready == 'yes':
            image1 = input("Enter path to first image (for registration): ").strip()
            image2 = input("Enter path to second image (for verification): ").strip()
            image3 = input("Enter path to third image (different person): ").strip()
            user_id = input("Enter user ID: ").strip()
            
            if image1 and image2 and image3 and user_id:
                print("\n" + "="*60)
                print("  Starting Full Test Sequence...")
                print("="*60)
                
                results = []
                
                # Test 1: Register
                results.append(("Register", test_registration(image1, user_id)))
                
                # Test 2: Verify same user
                results.append(("Verify Same User", test_verification_same_user(image2, user_id)))
                
                # Test 3: Verify different user
                results.append(("Verify Different User", test_verification_different_user(image3)))
                
                # Test 4: Statistics
                results.append(("Statistics", test_statistics()))
                
                # Summary
                print_header("TEST SUMMARY")
                
                for test_name, passed in results:
                    status = "✅ PASS" if passed else "❌ FAIL"
                    print(f"{status} - {test_name}")
                
                total_passed = sum(1 for _, p in results if p)
                total_tests = len(results)
                
                print(f"\n📊 Results: {total_passed}/{total_tests} tests passed")
                
                if total_passed == total_tests:
                    print("\n🎉 ALL TESTS PASSED!")
                else:
                    print(f"\n⚠️  {total_tests - total_passed} test(s) failed")
    
    else:
        print("\n❌ Invalid choice")
    
    return True

def main():
    """Main function"""
    print("\n" + "="*60)
    print("  🤖 Face Utils - Quick Test Script")
    print("="*60)
    print("\nUsage:")
    print("  python test_face_utils.py                    # Interactive menu")
    print("  python test_face_utils.py --register <img> <id>  # Register face")
    print("  python test_face_utils.py --verify <img>    # Verify face")
    print("\nOptions:")
    print("  --register <image_path> <user_id>  Register face from image")
    print("  --verify <image_path>              Verify face from image")
    print("  --stats                            Show encoding statistics")
    print("  --users                            Show registered users")
    print("  --delete <user_id>                 Delete user encoding")
    print("\n" + "="*60)
    
    # Check for command line arguments
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == '--register' and len(sys.argv) >= 4:
            image_path = sys.argv[2]
            user_id = sys.argv[3]
            test_registration(image_path, user_id)
        
        elif command == '--verify' and len(sys.argv) >= 3:
            image_path = sys.argv[2]
            test_verification_same_user(image_path, "unknown")
        
        elif command == '--stats':
            test_statistics()
        
        elif command == '--users':
            test_get_users()
        
        elif command == '--delete' and len(sys.argv) >= 3:
            user_id = sys.argv[2]
            test_delete_user(user_id)
        
        else:
            print("❌ Invalid arguments")
            sys.exit(1)
    
    else:
        # Interactive mode
        while interactive_menu():
            pass

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n👋 Test interrupted by user")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

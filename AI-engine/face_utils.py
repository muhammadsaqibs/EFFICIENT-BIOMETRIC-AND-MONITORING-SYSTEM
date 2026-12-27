"""
🤖 Biometric Monitoring System - Face Recognition Module
Handle face registration and verification using face_recognition and OpenCV.

Functions:
- register_face(image, user_id): Register a user's face encoding
- verify_face(image): Verify incoming face against registered encodings
"""

import face_recognition
import cv2
import numpy as np
import pickle
import os
from pathlib import Path
from typing import Tuple, Dict, Optional

# ════════════════════════════════════════════════════════════
# CONFIGURATION
# ════════════════════════════════════════════════════════════

# Path to store face encodings
ENCODINGS_DIR = Path(__file__).parent / "encodings"
ENCODINGS_FILE = ENCODINGS_DIR / "face_encodings.pickle"

# Create encodings directory if it doesn't exist
ENCODINGS_DIR.mkdir(exist_ok=True)

# Face recognition model ("hog" for CPU, "cnn" for GPU - but slower)
MODEL = "hog"

# Threshold for face matching (lower = stricter)
MATCH_THRESHOLD = 0.6

# ════════════════════════════════════════════════════════════
# UTILITY FUNCTIONS
# ════════════════════════════════════════════════════════════

def _load_encodings() -> Dict:
    """
    Load face encodings from pickle file.
    
    Returns:
        Dictionary with user_id as key and encoding as value
    """
    if ENCODINGS_FILE.exists():
        try:
            with open(ENCODINGS_FILE, 'rb') as f:
                return pickle.load(f)
        except Exception as e:
            print(f"❌ Error loading encodings: {str(e)}")
            return {}
    return {}

def _save_encodings(encodings: Dict) -> bool:
    """
    Save face encodings to pickle file.
    
    Args:
        encodings: Dictionary with user_id as key and encoding as value
        
    Returns:
        True if successful, False otherwise
    """
    try:
        with open(ENCODINGS_FILE, 'wb') as f:
            pickle.dump(encodings, f)
        return True
    except Exception as e:
        print(f"❌ Error saving encodings: {str(e)}")
        return False

def _detect_faces(image: np.ndarray) -> Tuple[list, list]:
    """
    Detect faces in image and return face encodings.
    
    Args:
        image: Numpy array of image (BGR format from OpenCV)
        
    Returns:
        Tuple of (face_locations, face_encodings)
    """
    try:
        # 1. First Pass: Standard Detection
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        # Ensure contiguous 8-bit memory for dlib
        rgb_image = np.ascontiguousarray(rgb_image, dtype=np.uint8)
        face_locations = face_recognition.face_locations(rgb_image, model=MODEL)
        
        # 2. Second Pass: If no face found due to poor lighting, enhance contrast
        if not face_locations:
            print("⚠️ Standard detection missed. Applying contrast enhancement...")
            lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
            l, a, b = cv2.split(lab)
            clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
            cl = clahe.apply(l)
            enhanced_image = cv2.merge((cl, a, b))
            enhanced_bgr = cv2.cvtColor(enhanced_image, cv2.COLOR_LAB2BGR)
            rgb_image = cv2.cvtColor(enhanced_bgr, cv2.COLOR_BGR2RGB)
            rgb_image = np.ascontiguousarray(rgb_image, dtype=np.uint8)
            
            face_locations = face_recognition.face_locations(rgb_image, model=MODEL)
        
        # 3. Third Pass: If still not found, try upsampling
        if not face_locations:
            print("⚠️ Still missing face. Upsampling image...")
            face_locations = face_recognition.face_locations(rgb_image, model=MODEL, number_of_times_to_upsample=2)
            
        if not face_locations:
            print("❌ Exhausted face detection methods. No face found.")
            return [], []
        
        # Generate face encodings for each detected face
        face_encodings = face_recognition.face_encodings(
            rgb_image,
            face_locations,
            model=MODEL
        )
        
        return face_locations, face_encodings
    
    except Exception as e:
        print(f"❌ Error detecting faces: {str(e)}")
        return [], []

def _compare_encodings(encoding1: np.ndarray, encoding2: np.ndarray) -> float:
    """
    Compare two face encodings and return distance.
    
    Args:
        encoding1: First face encoding (128D array)
        encoding2: Second face encoding (128D array)
        
    Returns:
        Euclidean distance between encodings (lower = more similar)
    """
    try:
        distance = np.linalg.norm(encoding1 - encoding2)
        return float(distance)
    except Exception as e:
        print(f"❌ Error comparing encodings: {str(e)}")
        return float('inf')

# ════════════════════════════════════════════════════════════
# MAIN FUNCTIONS (PUBLIC API)
# ════════════════════════════════════════════════════════════

def register_face(image: np.ndarray, user_id: str) -> Dict:
    """
    Register a user's face encoding for future verification.
    
    Process:
    1. Detect face in image
    2. Generate 128D face encoding
    3. Save to pickle file with user_id
    
    Args:
        image: Numpy array of image (BGR format from OpenCV)
               Can be from webcam, video stream, or memory buffer
        user_id: Unique identifier for the user (string)
        
    Returns:
        Dictionary with:
        {
            'status': 'REGISTERED',
            'user_id': user_id,
            'encoding_dimension': 128,
            'message': 'Face registered successfully'
        }
        OR
        {
            'status': 'NO_FACE',
            'message': 'No face detected in image'
        }
        OR
        {
            'status': 'ERROR',
            'message': 'Error details'
        }
    """
    try:
        print(f"\n📝 Registering face for user: {user_id}")
        
        # Validate input
        if image is None or len(image) == 0:
            return {
                'status': 'ERROR',
                'message': 'Invalid image provided'
            }
        
        if not user_id or not isinstance(user_id, str):
            return {
                'status': 'ERROR',
                'message': 'Invalid user_id provided'
            }
        
        # Detect faces
        face_locations, face_encodings = _detect_faces(image)
        
        # Check if face was detected
        if len(face_encodings) == 0:
            return {
                'status': 'NO_FACE',
                'message': 'No face detected in image'
            }
        
        # Check if multiple faces detected
        if len(face_encodings) > 1:
            return {
                'status': 'ERROR',
                'message': f'Multiple faces detected ({len(face_encodings)}). Please provide image with only one face.'
            }
        
        # Get the single face encoding
        face_encoding = face_encodings[0]
        
        # Load existing encodings
        encodings = _load_encodings()
        
        # Check if user already registered
        if user_id in encodings:
            print(f"⚠️  User {user_id} already registered. Updating encoding...")
        
        # Save encoding for this user
        encodings[user_id] = face_encoding.tolist()  # Convert to list for pickle compatibility
        
        # Save to file
        if _save_encodings(encodings):
            print(f"✅ Face registered successfully for user: {user_id}")
            
            return {
                'status': 'REGISTERED',
                'user_id': user_id,
                'encoding_dimension': len(face_encoding),
                'message': 'Face registered successfully',
                'face_location': {
                    'top': face_locations[0][0],
                    'right': face_locations[0][1],
                    'bottom': face_locations[0][2],
                    'left': face_locations[0][3]
                }
            }
        else:
            return {
                'status': 'ERROR',
                'message': 'Failed to save face encoding'
            }
    
    except Exception as e:
        print(f"❌ Error in register_face: {str(e)}")
        return {
            'status': 'ERROR',
            'message': f'Error registering face: {str(e)}'
        }

def verify_face(image: np.ndarray) -> Dict:
    """
    Verify incoming face against registered encodings.
    
    Process:
    1. Detect face in incoming image
    2. Generate 128D face encoding
    3. Compare against all saved encodings
    4. Return match result
    
    Args:
        image: Numpy array of image (BGR format from OpenCV)
               Can be from webcam, video stream, or memory buffer
        
    Returns:
        Dictionary with:
        {
            'status': 'VALID',
            'user_id': 'matched_user_id',
            'confidence': 0.95,  # 0-1 scale
            'distance': 0.35,     # Euclidean distance
            'message': 'Face verified successfully'
        }
        OR
        {
            'status': 'INVALID',
            'best_match_user': 'closest_user_id',
            'closest_distance': 0.85,
            'message': 'No matching face found'
        }
        OR
        {
            'status': 'NO_FACE',
            'message': 'No face detected in image'
        }
    """
    try:
        print("\n🔍 Verifying face...")
        
        # Validate input
        if image is None or len(image) == 0:
            return {
                'status': 'ERROR',
                'message': 'Invalid image provided'
            }
        
        # Detect faces
        face_locations, face_encodings = _detect_faces(image)
        
        # Check if face was detected
        if len(face_encodings) == 0:
            print("⚠️  No face detected in image")
            return {
                'status': 'NO_FACE',
                'message': 'No face detected in image'
            }
        
        # Check if multiple faces detected
        if len(face_encodings) > 1:
            return {
                'status': 'ERROR',
                'message': f'Multiple faces detected ({len(face_encodings)}). Please provide image with only one face.'
            }
        
        # Get the single face encoding
        incoming_encoding = face_encodings[0]
        
        # Load registered encodings
        registered_encodings = _load_encodings()
        
        # Check if any encodings are registered
        if not registered_encodings:
            return {
                'status': 'ERROR',
                'message': 'No registered faces in the system'
            }
        
        # Compare against all registered encodings
        best_match_user = None
        best_distance = float('inf')
        best_confidence = 0.0
        
        print(f"Comparing against {len(registered_encodings)} registered faces...")
        
        for user_id, stored_encoding_list in registered_encodings.items():
            # Convert list back to numpy array
            stored_encoding = np.array(stored_encoding_list)
            
            # Calculate distance
            distance = _compare_encodings(incoming_encoding, stored_encoding)
            
            # Calculate confidence (inverse of distance)
            confidence = 1.0 / (1.0 + distance)
            
            print(f"  {user_id}: distance={distance:.3f}, confidence={confidence:.3f}")
            
            # Update best match if this is closer
            if distance < best_distance:
                best_distance = distance
                best_match_user = user_id
                best_confidence = confidence
        
        # Check if best match is within threshold
        if best_distance < MATCH_THRESHOLD:
            print(f"✅ Face verified successfully! Matched to: {best_match_user}")
            
            return {
                'status': 'VALID',
                'user_id': best_match_user,
                'confidence': float(best_confidence),
                'distance': float(best_distance),
                'message': f'Face verified successfully. User: {best_match_user}',
                'face_location': {
                    'top': face_locations[0][0],
                    'right': face_locations[0][1],
                    'bottom': face_locations[0][2],
                    'left': face_locations[0][3]
                }
            }
        else:
            print(f"❌ Face not recognized. Closest match: {best_match_user} (distance: {best_distance:.3f})")
            
            return {
                'status': 'INVALID',
                'best_match_user': best_match_user,
                'closest_distance': float(best_distance),
                'message': f'No matching face found. Closest match: {best_match_user}',
                'face_location': {
                    'top': face_locations[0][0],
                    'right': face_locations[0][1],
                    'bottom': face_locations[0][2],
                    'left': face_locations[0][3]
                }
            }
    
    except Exception as e:
        print(f"❌ Error in verify_face: {str(e)}")
        return {
            'status': 'ERROR',
            'message': f'Error verifying face: {str(e)}'
        }

# ════════════════════════════════════════════════════════════
# UTILITY FUNCTIONS (FOR TESTING/DEBUGGING)
# ════════════════════════════════════════════════════════════

def get_registered_users() -> list:
    """
    Get list of all registered user IDs.
    
    Returns:
        List of user_id strings
    """
    encodings = _load_encodings()
    return list(encodings.keys())

def delete_user_encoding(user_id: str) -> bool:
    """
    Delete a user's face encoding from storage.
    
    Args:
        user_id: User ID to delete
        
    Returns:
        True if successful, False otherwise
    """
    try:
        encodings = _load_encodings()
        
        if user_id in encodings:
            del encodings[user_id]
            success = _save_encodings(encodings)
            
            if success:
                print(f"✅ Deleted encoding for user: {user_id}")
            
            return success
        else:
            print(f"⚠️  User {user_id} not found in registered encodings")
            return False
    
    except Exception as e:
        print(f"❌ Error deleting user encoding: {str(e)}")
        return False

def clear_all_encodings() -> bool:
    """
    Delete all registered face encodings (DANGEROUS!).
    
    Returns:
        True if successful, False otherwise
    """
    try:
        success = _save_encodings({})
        
        if success:
            print("⚠️  All face encodings cleared!")
        
        return success
    
    except Exception as e:
        print(f"❌ Error clearing encodings: {str(e)}")
        return False

def get_encoding_stats() -> Dict:
    """
    Get statistics about registered encodings.
    
    Returns:
        Dictionary with stats
    """
    encodings = _load_encodings()
    
    return {
        'total_users_registered': len(encodings),
        'user_ids': list(encodings.keys()),
        'encoding_file_path': str(ENCODINGS_FILE),
        'encoding_file_exists': ENCODINGS_FILE.exists(),
        'encoding_file_size_mb': ENCODINGS_FILE.stat().st_size / (1024 * 1024) if ENCODINGS_FILE.exists() else 0
    }

# ════════════════════════════════════════════════════════════
# EXAMPLE USAGE
# ════════════════════════════════════════════════════════════

if __name__ == "__main__":
    """
    Example usage of face_utils module
    """
    
    print("\n" + "="*60)
    print("🤖 Face Recognition Module - Example Usage")
    print("="*60)
    
    # Example 1: Load image from file (convert to numpy array)
    print("\n📸 Example: Loading image from file...")
    
    test_image_path = "test_face.jpg"
    
    if os.path.exists(test_image_path):
        # Load image using OpenCV
        image = cv2.imread(test_image_path)
        
        if image is not None:
            print(f"✅ Image loaded: {image.shape}")
            
            # Register face
            result = register_face(image, "user_001")
            print(f"Registration result: {result}")
            
            # Verify face
            verify_result = verify_face(image)
            print(f"Verification result: {verify_result}")
        else:
            print("❌ Failed to load image")
    else:
        print(f"⚠️  Test image not found: {test_image_path}")
        print("   Create a test image or use webcam to capture images")
    
    # Example 2: Get statistics
    print("\n📊 Encoding Statistics:")
    stats = get_encoding_stats()
    for key, value in stats.items():
        print(f"  {key}: {value}")

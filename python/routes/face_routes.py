from flask import Blueprint, request, jsonify
import cv2
import numpy as np
from models.face_detector import FaceDetector
from models.face_encoder import FaceEncoder
from models.face_verifier import FaceVerifier
from utils.image_utils import (
    decode_base64_image, encode_image_to_base64, 
    cv2_to_rgb, validate_image, resize_image,
    calculate_image_brightness, calculate_image_blur
)
from utils.response import json_response, error_response
from utils.backend_api import backend_api
from datetime import datetime

# Create blueprint
face_bp = Blueprint('face', __name__, url_prefix='/api/face')

# Initialize models
detector = FaceDetector()
encoder = FaceEncoder()

# ╔════════════════════════════════════════════════════════════════════════╗
# ║           🔒 PRODUCTION ENDPOINTS - Register & Verify                 ║
# ╚════════════════════════════════════════════════════════════════════════╝

# ========================
# REGISTER FACE ENDPOINT 🔐
# ========================
@face_bp.route('/register', methods=['POST'])
def register_face():
    """
    Register a user's face by capturing encoding and saving to DB
    
    This is the PRIMARY endpoint for face registration.
    Image is captured from webcam, encoded, and stored in MongoDB.
    
    Expected request body:
    {
        "image": "base64_encoded_image_string",
        "userId": "user_mongodb_id",
        "idCardImage": "base64_encoded_id_card_image" (optional)
    }
    
    Returns:
    {
        "success": true,
        "message": "Face registered successfully",
        "data": {
            "status": "REGISTERED",
            "encoding_dimension": 128,
            "confidence": 95.5,
            "timestamp": "2026-02-23T10:30:00Z"
        }
    }
    
    Errors:
    - 400: No image or userId provided
    - 400: No face detected in image
    - 400: Multiple faces detected (need single face)
    - 500: Backend save failed
    """
    try:
        # Get request data
        data = request.get_json()
        
        if not data:
            return error_response('No data provided', status_code=400)
        
        image_base64 = data.get('image')
        user_id = data.get('userId')
        id_card_image = data.get('idCardImage')
        
        # Validate inputs
        if not image_base64:
            return error_response('No image provided', status_code=400)
        
        if not user_id:
            return error_response('User ID is required', status_code=400)
        
        # Decode image
        image = decode_base64_image(image_base64)
        if image is None:
            return error_response('Failed to decode image', status_code=400)
        
        # Validate image
        is_valid, message = validate_image(image)
        if not is_valid:
            return error_response(message, status_code=400)
        
        # Resize image (smaller = faster processing)
        image = resize_image(image, max_width=640, max_height=480)
        
        # Convert BGR to RGB for face_recognition
        image_rgb = cv2_to_rgb(image)
        
        # Detect and encode ALL faces in image
        # Use 2 jitters for registration (better accuracy)
        results = encoder.detect_and_encode(image_rgb, num_jitters=2)
        
        # Validation: Must have exactly 1 face
        if not results:
            return error_response('No face detected in image', status_code=400)
        
        if len(results) > 1:
            return error_response(
                f'Multiple faces detected ({len(results)}). Please provide image with only one face.',
                status_code=400
            )
        
        # Get the single face encoding
        face_data = results[0]
        encoding = face_data['encoding']
        
        # Save encoding to MongoDB via backend
        backend_response = backend_api.save_facial_encoding(
            user_id=user_id,
            encoding=encoding,
            face_image_path=f'/uploads/faces/{user_id}_face.jpg',
            id_card_image_path=f'/uploads/id-cards/{user_id}_idcard.jpg' if id_card_image else None
        )
        
        if not backend_response['success']:
            return error_response(
                'Failed to save face to database',
                backend_response.get('error', 'Unknown error'),
                status_code=500
            )
        
        # Success!
        return json_response(
            success=True,
            message='Face registered successfully ✅',
            data={
                'status': 'REGISTERED',
                'encoding_dimension': len(encoding),
                'userId': user_id,
                'timestamp': datetime.utcnow().isoformat() + 'Z',
                'backendResponse': backend_response.get('data', {})
            }
        )
    
    except Exception as e:
        print(f"❌ Register face error: {str(e)}")
        return error_response(
            'Error registering face',
            str(e),
            status_code=500
        )


# ========================
# VERIFY FACE ENDPOINT ✅
# ========================
@face_bp.route('/verify', methods=['POST'])
def verify_face_with_db():
    """
    Verify a user's face against their registered encoding in DB
    
    This is the PRIMARY endpoint for face verification/authentication.
    Captures face from image, fetches stored encoding, and compares.
    
    Expected request body:
    {
        "image": "base64_encoded_image_string",
        "userId": "user_mongodb_id"
    }
    
    Returns:
    {
        "success": true,
        "message": "Face verified successfully",
        "data": {
            "status": "VALID",  // or "INVALID" or "NO_FACE"
            "match": true,
            "confidence": 94.5,
            "distance": 0.35,
            "timestamp": "2026-02-23T10:30:00Z"
        }
    }
    
    Status meanings:
    - VALID: Face matches registered encoding
    - INVALID: Face does not match
    - NO_FACE: No face detected in image
    
    Errors:
    - 400: No image or userId provided
    - 400: No face detected in image
    - 404: User has no registered face
    - 500: Verification process error
    """
    try:
        # Get request data
        data = request.get_json()
        
        if not data:
            return error_response('No data provided', status_code=400)
        
        image_base64 = data.get('image')
        user_id = data.get('userId')
        
        # Validate inputs
        if not image_base64:
            return error_response('No image provided', status_code=400)
        
        if not user_id:
            return error_response('User ID is required', status_code=400)
        
        # ─────────────────────────────────────────────────────
        # STEP 1: Decode and validate the incoming image
        # ─────────────────────────────────────────────────────
        image = decode_base64_image(image_base64)
        if image is None:
            return error_response('Failed to decode image', status_code=400)
        
        is_valid, message = validate_image(image)
        if not is_valid:
            return error_response(message, status_code=400)
        
        # Optimize: smaller image = faster processing
        image = resize_image(image, max_width=640, max_height=480)
        image_rgb = cv2_to_rgb(image)
        
        # ─────────────────────────────────────────────────────
        # STEP 2: Detect and encode faces in incoming image
        # OPTIMIZATION: Use 1 jitter for speed during verification
        # (Registration uses 2 jitters for better accuracy)
        # ─────────────────────────────────────────────────────
        current_results = encoder.detect_and_encode(image_rgb, num_jitters=1)
        
        if not current_results:
            # No face detected
            return json_response(
                success=True,
                message='No face detected in image',
                data={
                    'status': 'NO_FACE',
                    'match': False,
                    'confidence': 0,
                    'timestamp': datetime.utcnow().isoformat() + 'Z'
                }
            )
        
        if len(current_results) > 1:
            return error_response(
                f'Multiple faces detected ({len(current_results)}). Please provide image with only one face.',
                status_code=400
            )
        
        current_encoding = current_results[0]['encoding']
        
        # ─────────────────────────────────────────────────────
        # STEP 3: Get stored encoding from MongoDB
        # ─────────────────────────────────────────────────────
        backend_response = backend_api.get_facial_encoding(user_id)
        
        if not backend_response['success']:
            if backend_response.get('status_code') == 404:
                return error_response(
                    'User has no registered face',
                    status_code=404
                )
            else:
                return error_response(
                    'Failed to retrieve stored face encoding',
                    backend_response.get('error', 'Unknown error'),
                    status_code=500
                )
        
        # Extract stored encoding from backend response
        backend_data = backend_response.get('data', {})
        if 'data' in backend_data:
            stored_encoding = backend_data['data'].get('encoding', [])
        else:
            stored_encoding = backend_data.get('encoding', [])
        
        if not stored_encoding:
            return error_response(
                'No encoding found for user',
                status_code=404
            )
        
        # ─────────────────────────────────────────────────────
        # STEP 4: Compare encodings
        # ─────────────────────────────────────────────────────
        verification_result = FaceVerifier.verify_faces(current_encoding, stored_encoding)
        
        match = verification_result.get('match', False)
        confidence = verification_result.get('confidence', 0)
        
        # ─────────────────────────────────────────────────────
        # STEP 5: Determine status and save event
        # ─────────────────────────────────────────────────────
        status = 'VALID' if match else 'INVALID'
        
        # Save verification event to backend
        event_saved = backend_api.save_verification_event(
            user_id=user_id,
            match=match,
            confidence=confidence,
            timestamp=datetime.utcnow().isoformat() + 'Z'
        )
        
        # ─────────────────────────────────────────────────────
        # STEP 6: Return result
        # ─────────────────────────────────────────────────────
        return json_response(
            success=True,
            message=f'Face verification: {status}',
            data={
                'status': status,
                'match': match,
                'confidence': float(confidence),
                'distance': float(verification_result.get('distance', 0)),
                'similarity': float(verification_result.get('similarity', 0)),
                'timestamp': datetime.utcnow().isoformat() + 'Z',
                'eventSaved': event_saved.get('success', False)
            }
        )
    
    except Exception as e:
        print(f"❌ Verify face error: {str(e)}")
        return error_response(
            'Error verifying face',
            str(e),
            status_code=500
        )


# ╔════════════════════════════════════════════════════════════════════════╗
# ║           Low-Level Utility Endpoints (for testing)                   ║
# ╚════════════════════════════════════════════════════════════════════════╝

# ========================
# FACE DETECTION ENDPOINT
# ========================
@face_bp.route('/detect', methods=['POST'])
def detect_face():
    """
    Detect faces in image
    
    Expected request body:
    {
        "image": "base64_encoded_image_string"
    }
    
    Returns:
    {
        "success": true,
        "message": "Faces detected",
        "data": {
            "faces": [
                {"x": 100, "y": 100, "width": 200, "height": 200, "confidence": 0.95}
            ],
            "face_count": 1,
            "image_with_boxes": "base64_string"
        }
    }
    """
    try:
        # Get image from request
        data = request.get_json()
        
        if not data or 'image' not in data:
            return error_response('No image provided', status_code=400)
        
        image_base64 = data.get('image')
        
        # Decode image
        image = decode_base64_image(image_base64)
        
        if image is None:
            return error_response('Failed to decode image', status_code=400)
        
        # Validate image
        is_valid, message = validate_image(image)
        if not is_valid:
            return error_response(message, status_code=400)
        
        # Resize if needed
        image = resize_image(image, max_width=800, max_height=600)
        
        # Detect faces
        faces = detector.detect_faces(image)
        
        # Draw faces on image
        image_with_boxes = detector.draw_faces(image, faces)
        image_with_boxes_b64 = encode_image_to_base64(image_with_boxes)
        
        return json_response(
            success=True,
            message=f'{len(faces)} face(s) detected',
            data={
                'faces': faces,
                'face_count': len(faces),
                'image_with_boxes': image_with_boxes_b64
            }
        )
    
    except Exception as e:
        return error_response(
            'Error detecting faces',
            str(e),
            status_code=500
        )

# ========================
# GET FACE ENCODING ENDPOINT
# ========================
@face_bp.route('/encode', methods=['POST'])
def get_encoding():
    """
    Get face encoding from image
    
    Expected request body:
    {
        "image": "base64_encoded_image_string"
    }
    
    Returns:
    {
        "success": true,
        "message": "Face encoding generated",
        "data": {
            "encoding": [0.123, 0.456, ...],  # 128D array
            "face_location": {"x": 100, "y": 100, "width": 200, "height": 200}
        }
    }
    """
    try:
        # Get image from request
        data = request.get_json()
        
        if not data or 'image' not in data:
            return error_response('No image provided', status_code=400)
        
        image_base64 = data.get('image')
        
        # Decode image
        image = decode_base64_image(image_base64)
        
        if image is None:
            return error_response('Failed to decode image', status_code=400)
        
        # Validate image
        is_valid, message = validate_image(image)
        if not is_valid:
            return error_response(message, status_code=400)
        
        # Resize if needed
        image = resize_image(image, max_width=800, max_height=600)
        
        # Convert BGR to RGB for face_recognition
        image_rgb = cv2_to_rgb(image)
        
        # Detect and encode
        results = encoder.detect_and_encode(image_rgb)
        
        if not results:
            brightness = calculate_image_brightness(image)
            blur = calculate_image_blur(image)
            guidance = {
                'message': 'No face detected. Move closer and face the camera.',
                'issues': ['NO_FACE'],
                'metrics': {
                    'brightness': brightness,
                    'blur': blur,
                    'faceAreaRatio': 0.0
                }
            }
            return json_response(
                success=True,
                message='No face detected',
                data={
                    'encoding': [],
                    'face_location': None,
                    'face_count': 0,
                    'guidance': guidance
                }
            )
        
        if len(results) > 1:
            brightness = calculate_image_brightness(image)
            blur = calculate_image_blur(image)
            guidance = {
                'message': f'Multiple faces detected ({len(results)}). Only one face allowed.',
                'issues': ['MULTIPLE_FACES'],
                'metrics': {
                    'brightness': brightness,
                    'blur': blur,
                    'faceAreaRatio': 0.0
                }
            }
            return json_response(
                success=True,
                message='Multiple faces detected',
                data={
                    'encoding': [],
                    'face_location': None,
                    'face_count': len(results),
                    'guidance': guidance
                }
            )
        
        # Return first face encoding
        first_face = results[0]
        
        brightness = calculate_image_brightness(image)
        blur = calculate_image_blur(image)
        location = first_face['location']
        face_area = location['width'] * location['height']
        image_area = image.shape[0] * image.shape[1]
        face_area_ratio = float(face_area / image_area) if image_area > 0 else 0.0

        issues = []
        if face_area_ratio < 0.08:
            issues.append('FACE_TOO_SMALL')
        elif face_area_ratio > 0.45:
            issues.append('FACE_TOO_LARGE')
        if brightness < 60:
            issues.append('LOW_LIGHT')
        elif brightness > 200:
            issues.append('TOO_BRIGHT')
        if blur < 100:
            issues.append('BLURRY')

        guidance_map = {
            'FACE_TOO_SMALL': 'Move closer to the camera.',
            'FACE_TOO_LARGE': 'Move a bit farther from the camera.',
            'LOW_LIGHT': 'Increase lighting or move to a brighter area.',
            'TOO_BRIGHT': 'Reduce glare or move away from direct light.',
            'BLURRY': 'Hold still and keep the camera steady.',
        }
        primary_message = guidance_map.get(issues[0], 'Face detected.') if issues else 'Face detected.'

        return json_response(
            success=True,
            message='Face encoding generated successfully',
            data={
                'encoding': first_face['encoding'],
                'face_location': location,
                'face_count': len(results),
                'guidance': {
                    'message': primary_message,
                    'issues': issues,
                    'metrics': {
                        'brightness': brightness,
                        'blur': blur,
                        'faceAreaRatio': face_area_ratio
                    }
                }
            }
        )
    
    except Exception as e:
        return error_response(
            'Error generating face encoding',
            str(e),
            status_code=500
        )

# ========================
# VERIFY FACE ENDPOINT
# ========================
@face_bp.route('/verify', methods=['POST'])
def verify_faces():
    """
    Verify if two faces belong to same person
    
    Expected request body:
    {
        "encoding1": [0.123, 0.456, ...],
        "encoding2": [0.123, 0.456, ...]
    }
    
    Returns:
    {
        "success": true,
        "message": "Faces verified",
        "data": {
            "match": true,
            "confidence": 95.5,
            "distance": 0.3,
            "similarity": 0.95
        }
    }
    """
    try:
        # Get encodings from request
        data = request.get_json()
        
        if not data:
            return error_response('No data provided', status_code=400)
        
        encoding1 = data.get('encoding1')
        encoding2 = data.get('encoding2')
        
        if not encoding1 or not encoding2:
            return error_response('Both encodings are required', status_code=400)
        
        # Verify faces
        result = FaceVerifier.verify_faces(encoding1, encoding2)
        
        message = 'Same person detected!' if result['match'] else 'Different persons detected'
        
        return json_response(
            success=True,
            message=message,
            data=result
        )
    
    except Exception as e:
        return error_response(
            'Error verifying faces',
            str(e),
            status_code=500
        )

# ========================
# FACE CAPTURE FROM IMAGE ENDPOINT
# ========================
@face_bp.route('/capture-and-encode', methods=['POST'])
def capture_and_encode():
    """
    Capture face from image and return encoding
    
    Expected request body:
    {
        "image": "base64_encoded_image_string"
    }
    
    Returns:
    {
        "success": true,
        "message": "Face captured and encoded",
        "data": {
            "encoding": [0.123, 0.456, ...],
            "face_location": {...},
            "image_with_face": "base64_string"
        }
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'image' not in data:
            return error_response('No image provided', status_code=400)
        
        image_base64 = data.get('image')
        
        # Decode image
        image = decode_base64_image(image_base64)
        
        if image is None:
            return error_response('Failed to decode image', status_code=400)
        
        # Validate image
        is_valid, message = validate_image(image)
        if not is_valid:
            return error_response(message, status_code=400)
        
        # Resize if needed
        image = resize_image(image, max_width=800, max_height=600)
        
        # Convert BGR to RGB
        image_rgb = cv2_to_rgb(image)
        
        # Detect and encode
        results = encoder.detect_and_encode(image_rgb)
        
        if not results:
            return error_response('No face detected in image', status_code=400)
        
        # Get first face
        first_face = results[0]
        location = first_face['location']
        
        # Draw rectangle on image
        image_with_face = image.copy()
        cv2.rectangle(
            image_with_face,
            (location['x'], location['y']),
            (location['x'] + location['width'], location['y'] + location['height']),
            (0, 255, 0),
            2
        )
        
        image_b64 = encode_image_to_base64(image_with_face)
        
        return json_response(
            success=True,
            message='Face captured and encoded successfully',
            data={
                'encoding': first_face['encoding'],
                'face_location': location,
                'image_with_face': image_b64,
                'face_count': len(results)
            }
        )
    
    except Exception as e:
        return error_response(
            'Error capturing and encoding face',
            str(e),
            status_code=500
        )

# ========================
# HEALTH CHECK ENDPOINT
# ========================
@face_bp.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return json_response(
        success=True,
        message='Python Facial Recognition API is running'
    )

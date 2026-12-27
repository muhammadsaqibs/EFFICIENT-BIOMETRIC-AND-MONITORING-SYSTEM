"""
🤖 Flask App - AI Engine with Face Recognition
Uses face_utils module for face registration and verification
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import cv2
import numpy as np
import os
from dotenv import load_dotenv

# Import face_utils
from face_utils import (
    register_face, verify_face,
    get_registered_users, get_encoding_stats,
    delete_user_encoding
)

# Load environment variables
load_dotenv()

# Create Flask app
app = Flask(__name__)

# Enable CORS
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "http://localhost:5173"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

print('\n')
print('╔════════════════════════════════════════════════════════════╗')
print('║        🤖 FaceShield AI Engine - Flask App                 ║')
print('║          Face Recognition Module Active                   ║')
print('╚════════════════════════════════════════════════════════════╝\n')

# ════════════════════════════════════════════════════════════
# UTILITY FUNCTIONS
# ════════════════════════════════════════════════════════════

def decode_base64_image(image_base64: str) -> np.ndarray:
    """
    Decode base64 image string to numpy array.
    
    Args:
        image_base64: Base64 encoded image string (with or without data URI prefix)
        
    Returns:
        Numpy array of image in BGR format
    """
    try:
        # Handle data URI format
        if ',' in image_base64:
            image_base64 = image_base64.split(',')[1]
        
        # Decode base64
        image_data = base64.b64decode(image_base64)
        
        # Convert to numpy array
        image_array = np.frombuffer(image_data, dtype=np.uint8)
        
        # Decode image
        image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)
        
        return image
    
    except Exception as e:
        print(f"❌ Error decoding base64 image: {str(e)}")
        return None

def create_response(success: bool, message: str, data: dict = None, status_code: int = 200):
    """
    Create standardized JSON response.
    
    Args:
        success: Whether operation was successful
        message: Response message
        data: Additional data (optional)
        status_code: HTTP status code
        
    Returns:
        Tuple of (response_dict, status_code)
    """
    response = {
        'success': success,
        'message': message
    }
    
    if data:
        response['data'] = data
    
    return jsonify(response), status_code

# ════════════════════════════════════════════════════════════
# HEALTH CHECK ENDPOINTS
# ════════════════════════════════════════════════════════════

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return create_response(
        success=True,
        message='AI Engine is running ✅',
        data={
            'service': 'FaceShield AI Engine',
            'version': '1.0.0',
            'status': 'operational'
        }
    )

@app.route('/', methods=['GET'])
def home():
    """Home endpoint with API information"""
    return create_response(
        success=True,
        message='Welcome to FaceShield AI Engine',
        data={
            'name': 'FaceShield AI Engine',
            'version': '1.0.0',
            'endpoints': {
                'GET /health': 'Health check',
                'POST /api/face/register': 'Register face',
                'POST /api/face/verify': 'Verify face',
                'GET /api/face/users': 'Get registered users',
                'GET /api/face/stats': 'Get encoding statistics',
                'DELETE /api/face/users/<user_id>': 'Delete user encoding'
            }
        }
    )

# ════════════════════════════════════════════════════════════
# FACE RECOGNITION ENDPOINTS
# ════════════════════════════════════════════════════════════

@app.route('/api/face/register', methods=['POST'])
def api_register_face():
    """
    Register a user's face.
    
    Expected request body:
    {
        "image": "base64_encoded_image_string",
        "user_id": "user_identifier"
    }
    
    Returns:
    {
        "success": true,
        "message": "Face registered successfully",
        "data": { ... }
    }
    """
    try:
        # Get request data
        data = request.get_json()
        
        if not data:
            return create_response(
                success=False,
                message='No data provided',
                status_code=400
            )
        
        image_base64 = data.get('image')
        user_id = data.get('user_id')
        
        # Validate inputs
        if not image_base64:
            return create_response(
                success=False,
                message='No image provided',
                status_code=400
            )
        
        if not user_id:
            return create_response(
                success=False,
                message='user_id is required',
                status_code=400
            )
        
        # Decode image
        image = decode_base64_image(image_base64)
        
        if image is None:
            return create_response(
                success=False,
                message='Failed to decode image',
                status_code=400
            )
        
        # Register face
        result = register_face(image, str(user_id))
        
        if result['status'] == 'REGISTERED':
            return create_response(
                success=True,
                message='Face registered successfully ✅',
                data=result
            )
        
        elif result['status'] == 'NO_FACE':
            return create_response(
                success=False,
                message='No face detected in image',
                status_code=400,
                data=result
            )
        
        else:  # ERROR
            return create_response(
                success=False,
                message=result.get('message', 'Error registering face'),
                status_code=500,
                data=result
            )
    
    except Exception as e:
        print(f"❌ Error in /api/face/register: {str(e)}")
        return create_response(
            success=False,
            message='Error registering face',
            data={'error': str(e)},
            status_code=500
        )

@app.route('/api/face/verify', methods=['POST'])
def api_verify_face():
    """
    Verify a user's face.
    
    Expected request body:
    {
        "image": "base64_encoded_image_string"
    }
    
    Returns:
    {
        "success": true,
        "message": "Face verified",
        "data": {
            "status": "VALID" | "INVALID" | "NO_FACE",
            "user_id": "matched_user_id",
            "confidence": 0.95,
            ...
        }
    }
    """
    try:
        # Get request data
        data = request.get_json()
        
        if not data:
            return create_response(
                success=False,
                message='No data provided',
                status_code=400
            )
        
        image_base64 = data.get('image')
        
        if not image_base64:
            return create_response(
                success=False,
                message='No image provided',
                status_code=400
            )
        
        # Decode image
        image = decode_base64_image(image_base64)
        
        if image is None:
            return create_response(
                success=False,
                message='Failed to decode image',
                status_code=400
            )
        
        # Verify face
        result = verify_face(image)
        
        if result['status'] == 'VALID':
            return create_response(
                success=True,
                message=f"Face verified! User: {result['user_id']}",
                data=result
            )
        
        elif result['status'] == 'INVALID':
            return create_response(
                success=True,
                message='Face not recognized',
                data=result
            )
        
        elif result['status'] == 'NO_FACE':
            return create_response(
                success=True,
                message='No face detected',
                data=result
            )
        
        else:  # ERROR
            return create_response(
                success=False,
                message=result.get('message', 'Error verifying face'),
                status_code=500,
                data=result
            )
    
    except Exception as e:
        print(f"❌ Error in /api/face/verify: {str(e)}")
        return create_response(
            success=False,
            message='Error verifying face',
            data={'error': str(e)},
            status_code=500
        )

@app.route('/api/face/users', methods=['GET'])
def api_get_users():
    """
    Get list of registered users.
    
    Returns:
    {
        "success": true,
        "message": "Retrieved users",
        "data": {
            "count": 3,
            "users": ["user_001", "user_002", "user_003"]
        }
    }
    """
    try:
        users = get_registered_users()
        
        return create_response(
            success=True,
            message=f'Retrieved {len(users)} registered users',
            data={
                'count': len(users),
                'users': users
            }
        )
    
    except Exception as e:
        print(f"❌ Error in /api/face/users: {str(e)}")
        return create_response(
            success=False,
            message='Error retrieving users',
            data={'error': str(e)},
            status_code=500
        )

@app.route('/api/face/stats', methods=['GET'])
def api_get_stats():
    """
    Get encoding statistics.
    
    Returns:
    {
        "success": true,
        "message": "Retrieved statistics",
        "data": {
            "total_users_registered": 3,
            "encoding_file_size_mb": 0.042,
            ...
        }
    }
    """
    try:
        stats = get_encoding_stats()
        
        return create_response(
            success=True,
            message='Retrieved encoding statistics',
            data=stats
        )
    
    except Exception as e:
        print(f"❌ Error in /api/face/stats: {str(e)}")
        return create_response(
            success=False,
            message='Error retrieving statistics',
            data={'error': str(e)},
            status_code=500
        )

@app.route('/api/face/users/<user_id>', methods=['DELETE'])
def api_delete_user(user_id):
    """
    Delete a user's face encoding.
    
    Returns:
    {
        "success": true,
        "message": "User deleted"
    }
    """
    try:
        if not user_id:
            return create_response(
                success=False,
                message='user_id is required',
                status_code=400
            )
        
        success = delete_user_encoding(user_id)
        
        if success:
            return create_response(
                success=True,
                message=f'User {user_id} deleted successfully'
            )
        else:
            return create_response(
                success=False,
                message=f'User {user_id} not found or error occurred',
                status_code=404
            )
    
    except Exception as e:
        print(f"❌ Error in /api/face/users/<user_id>: {str(e)}")
        return create_response(
            success=False,
            message='Error deleting user',
            data={'error': str(e)},
            status_code=500
        )

# ════════════════════════════════════════════════════════════
# ERROR HANDLERS
# ════════════════════════════════════════════════════════════

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return create_response(
        success=False,
        message='Endpoint not found',
        status_code=404
    )

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return create_response(
        success=False,
        message='Internal server error',
        data={'error': str(error)},
        status_code=500
    )

# ════════════════════════════════════════════════════════════
# MAIN
# ════════════════════════════════════════════════════════════

if __name__ == '__main__':
    # Get configuration
    port = int(os.getenv('FLASK_PORT', 5001))
    debug = os.getenv('FLASK_ENV', 'development') == 'development'
    
    print(f"✅ Starting Flask app on port {port}...")
    print(f"📌 Debug mode: {debug}")
    print(f"🌐 Base URL: http://localhost:{port}")
    print(f"📍 Endpoints:")
    print(f"   - Health: http://localhost:{port}/health")
    print(f"   - Register: POST http://localhost:{port}/api/face/register")
    print(f"   - Verify: POST http://localhost:{port}/api/face/verify")
    print(f"   - Users: GET http://localhost:{port}/api/face/users")
    print(f"   - Stats: GET http://localhost:{port}/api/face/stats")
    print()
    
    app.run(
        host='0.0.0.0',
        port=port,
        debug=debug
    )

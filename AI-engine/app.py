
# FaceShield Face Recognition API
# Flask API for face registration and verification
# ═══════════════════════════════════════════════════════════════════════

from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import cv2
import numpy as np
import io
from face_utils import register_face, verify_face, get_registered_users, get_encoding_stats

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=["http://localhost:5000"])

def create_app():
    """Factory function for tests"""
    return app

# Configuration
app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024  # 5MB max file size
app.config['JSON_SORT_KEYS'] = False

# Allowed image extensions
ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'bmp', 'gif'}


# ═══════════════════════════════════════════════════════════════════════
# UTILITY FUNCTIONS
# ═══════════════════════════════════════════════════════════════════════

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def read_image_from_file(file):
    """Read image from uploaded file object into memory (no disk storage)"""
    try:
        # Read file bytes into memory
        file_bytes = file.read()
        
        # Convert bytes to numpy array
        nparr = np.frombuffer(file_bytes, np.uint8)
        
        # Decode image
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            return None, "Invalid image format"
        
        return image, None
    except Exception as e:
        return None, f"Error reading image: {str(e)}"


def create_response(status, data=None, message=None):
    """Create standardized JSON response"""
    response = {
        'status': status,
        'timestamp': __import__('datetime').datetime.utcnow().isoformat(),
    }
    
    if data:
        response.update(data)
    
    if message:
        response['message'] = message
    
    return response


# ═══════════════════════════════════════════════════════════════════════
# HEALTH & INFO ENDPOINTS
# ═══════════════════════════════════════════════════════════════════════

@app.route('/', methods=['GET'])
def home():
    """Home / Endpoints list"""
    return jsonify({
        'name': 'FaceShield Python AI Engine',
        'status': 'Running',
        'endpoints': ['/api/face/verify', '/api/face/encode', '/health', '/api/health']
    }), 200

@app.route('/health', methods=['GET'])
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'Running - FaceShield API is healthy',
        'service': 'FaceShield Face Recognition API',
        'version': '1.0.0',
        'timestamp': __import__('datetime').datetime.utcnow().isoformat()
    }), 200


# ═══════════════════════════════════════════════════════════════════════
# FACE REGISTRATION ENDPOINT
# ═══════════════════════════════════════════════════════════════════════

@app.route('/register_face', methods=['POST'])
@app.route('/api/register-face', methods=['POST'])
def register_face_endpoint():
    """
    Register a user's face
    
    Parameters:
    - image: Image file (form-data, required)
    - user_id: User identifier (form-data, required)
    
    Returns:
    - JSON with registration status and details
    """
    try:
        # Check if request has file part
        if 'image' not in request.files:
            return jsonify(create_response(
                'error',
                message='No image provided. Please upload an image file.'
            )), 400
        
        image_file = request.files['image']
        
        # Check if file is selected
        if image_file.filename == '':
            return jsonify(create_response(
                'error',
                message='No file selected. Please choose an image file.'
            )), 400
        
        # Check if file extension is allowed
        if not allowed_file(image_file.filename):
            return jsonify(create_response(
                'error',
                message=f'Invalid file format. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'
            )), 400
        
        # Check if user_id is provided
        user_id = request.form.get('user_id', '').strip()
        if not user_id:
            return jsonify(create_response(
                'error',
                message='user_id is required in form-data'
            )), 400
        
        # Read image from file into memory (no disk storage)
        image, error = read_image_from_file(image_file)
        if error:
            return jsonify(create_response(
                'error',
                message=error
            )), 400
        
        # Register face using face_utils
        result = register_face(image, user_id)
        
        # Return response based on result
        if result['status'] == 'REGISTERED':
            return jsonify(create_response(
                'success',
                data={
                    'user_id': result['user_id'],
                    'status': result['status'],
                    'encoding_dimension': result['encoding_dimension'],
                    'face_location': result.get('face_location')
                },
                message=f'Face registered successfully for user {user_id}'
            )), 200
        
        elif result['status'] == 'NO_FACE':
            return jsonify(create_response(
                'warning',
                data={'status': result['status']},
                message='No face detected in the image. Please provide a clear image with a visible face.'
            )), 400
        
        else:  # ERROR
            return jsonify(create_response(
                'error',
                data={'status': result['status']},
                message=result.get('message', 'Face registration failed')
            )), 500
    
    except Exception as e:
        return jsonify(create_response(
            'error',
            message=f'Server error: {str(e)}'
        )), 500


# ═══════════════════════════════════════════════════════════════════════
# FACE VERIFICATION ENDPOINT
# ═══════════════════════════════════════════════════════════════════════

@app.route('/verify_face', methods=['POST'])
@app.route('/api/verify-face', methods=['POST'])
def verify_face_endpoint():
    """
    Verify a user's face against registered faces
    
    Parameters:
    - image: Image file (form-data, required)
    
    Returns:
    - JSON with verification result: VALID, INVALID, or NO_FACE
    """
    try:
        # Check if request has file part
        if 'image' not in request.files:
            return jsonify(create_response(
                'error',
                data={'result': 'NO_FACE'},
                message='No image provided. Please upload an image file.'
            )), 400
        
        image_file = request.files['image']
        
        # Check if file is selected
        if image_file.filename == '':
            return jsonify(create_response(
                'error',
                data={'result': 'NO_FACE'},
                message='No file selected. Please choose an image file.'
            )), 400
        
        # Check if file extension is allowed
        if not allowed_file(image_file.filename):
            return jsonify(create_response(
                'error',
                data={'result': 'NO_FACE'},
                message=f'Invalid file format. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'
            )), 400
        
        # Read image from file into memory (no disk storage)
        image, error = read_image_from_file(image_file)
        if error:
            return jsonify(create_response(
                'error',
                data={'result': 'NO_FACE'},
                message=error
            )), 400
        
        # Verify face using face_utils
        result = verify_face(image)
        
        # Return response based on result
        if result['status'] == 'VALID':
            return jsonify(create_response(
                'success',
                data={
                    'result': 'VALID',
                    'user_id': result['user_id'],
                    'confidence': round(result['confidence'], 4),
                    'distance': round(result['distance'], 4),
                    'face_location': result.get('face_location')
                },
                message=f'Face verified successfully. User: {result["user_id"]}'
            )), 200
        
        elif result['status'] == 'INVALID':
            return jsonify(create_response(
                'success',
                data={
                    'result': 'INVALID',
                    'confidence': round(result.get('confidence', 0), 4),
                    'distance': round(result.get('distance', 1.0), 4)
                },
                message='Face does not match any registered user'
            )), 200
        
        elif result['status'] == 'NO_FACE':
            return jsonify(create_response(
                'warning',
                data={'result': 'NO_FACE'},
                message='No face detected in the image. Please provide a clear image with a visible face.'
            )), 400
        
        else:  # ERROR
            return jsonify(create_response(
                'error',
                data={'result': 'ERROR'},
                message=result.get('message', 'Face verification failed')
            )), 500
    
    except Exception as e:
        return jsonify(create_response(
            'error',
            data={'result': 'ERROR'},
            message=f'Server error: {str(e)}'
        )), 500


# ═══════════════════════════════════════════════════════════════════════
# ENCODING ENDPOINTS (For Node.js Backend Integration)
# ═══════════════════════════════════════════════════════════════════════

@app.route('/api/face/encode', methods=['POST'])
def api_face_encode():
    try:
        if not request.is_json:
            return jsonify({'success': False, 'message': 'JSON payload expected'}), 400
        data = request.get_json(silent=True)
        if not data or 'image' not in data:
            return jsonify({'success': False, 'message': 'No image provided'}), 400
            
        import base64
        from face_utils import _detect_faces
        
        image_base64 = data['image']
        if ',' in image_base64:
            image_base64 = image_base64.split(',')[1]
            
        image_data = base64.b64decode(image_base64)
        nparr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({'success': False, 'message': 'Invalid image'}), 400
            
        # DEBUG: Save received image to disk to see what we're actually getting
        cv2.imwrite("debug_received_image.jpg", image)
        print(f"DEBUG: Saved received image of shape {image.shape}")
            
        # Ensure it's explicitly an 8-bit contiguous array format (fixes dlib errors)
        image = np.ascontiguousarray(image, dtype=np.uint8)
        
        face_locations, face_encodings = _detect_faces(image)
        
        if not face_encodings:
            return jsonify({'success': True, 'data': {'encoding': [], 'guidance': 'No face detected'}}), 200
            
        return jsonify({
            'success': True,
            'data': {
                'encoding': face_encodings[0].tolist(),
                'guidance': 'Face detected'
            }
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/face/verify', methods=['POST'])
def api_face_verify_encodings():
    try:
        data = request.get_json()
        if not data or 'encoding1' not in data or 'encoding2' not in data:
            return jsonify({'success': False, 'message': 'Both encoding1 and encoding2 are required'}), 400
            
        from face_utils import _compare_encodings, MATCH_THRESHOLD
            
        encoding1 = np.array(data['encoding1'])
        encoding2 = np.array(data['encoding2'])
        
        if encoding1.shape[0] != 128 or encoding2.shape[0] != 128:
            return jsonify({'success': False, 'message': 'Encodings must be 128-dimensional'}), 400
            
        distance = _compare_encodings(encoding1, encoding2)
        match = bool(distance < MATCH_THRESHOLD)
        
        # Calculate confidence 0-100
        confidence = max(0.0, (1.0 - distance) * 100.0)
        
        return jsonify({
            'success': True,
            'data': {
                'match': match,
                'confidence': confidence,
                'distance': float(distance)
            }
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ═══════════════════════════════════════════════════════════════════════
# USER MANAGEMENT ENDPOINTS
# ═══════════════════════════════════════════════════════════════════════

@app.route('/users', methods=['GET'])
@app.route('/api/users', methods=['GET'])
def get_users():
    """Get list of registered users"""
    try:
        users = get_registered_users()
        return jsonify(create_response(
            'success',
            data={'users': users, 'count': len(users)},
            message=f'Found {len(users)} registered users'
        )), 200
    except Exception as e:
        return jsonify(create_response(
            'error',
            message=f'Failed to retrieve users: {str(e)}'
        )), 500


@app.route('/stats', methods=['GET'])
@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get face encoding statistics"""
    try:
        stats = get_encoding_stats()
        return jsonify(create_response(
            'success',
            data=stats,
            message='Statistics retrieved successfully'
        )), 200
    except Exception as e:
        return jsonify(create_response(
            'error',
            message=f'Failed to retrieve statistics: {str(e)}'
        )), 500


# ═══════════════════════════════════════════════════════════════════════
# ERROR HANDLERS
# ═══════════════════════════════════════════════════════════════════════

@app.errorhandler(400)
def bad_request(error):
    """Handle bad request errors"""
    return jsonify(create_response(
        'error',
        message='Bad request'
    )), 400


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify(create_response(
        'error',
        message='Endpoint not found'
    )), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle internal server errors"""
    return jsonify(create_response(
        'error',
        message='Internal server error'
    )), 500


# ═══════════════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════════════

if __name__ == '__main__':
    print("\n╔════════════════════════════════════════════════════════════╗")
    print("║    FaceShield Face Recognition API - Starting...          ║")
    print("╚════════════════════════════════════════════════════════════╝\n")
    
    print("📚 API Endpoints:")
    print("   GET    /health              - Health check")
    print("   POST   /register_face       - Register a face")
    print("   POST   /verify_face         - Verify a face")
    print("   GET    /users               - Get registered users")
    print("   GET    /stats               - Get statistics\n")
    
    print("🌐 Server: http://localhost:5000")
    print("📝 Documentation: See QUICK_START.md or FACE_UTILS_GUIDE.md\n")
    
    # Railway sets PORT. Local runs stay on 5001.
    port = int(os.environ.get('PORT', 5001))
    app.run(
        host='0.0.0.0',
        port=port,
        debug=False,
        threaded=True
    )

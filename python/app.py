from flask import Flask
from flask_cors import CORS
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def create_app():
    """Create and configure Flask app"""
    app = Flask(__name__)
    
    # Enable CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:5176", "http://localhost:5000"],
            "methods": ["GET", "POST", "OPTIONS"],
            "allow_headers": ["Content-Type"]
        }
    })
    
    print('\n')
    print('╔════════════════════════════════════════════════════════════╗')
    print('║        🤖 FaceShield Python AI Engine - Flask App         ║')
    print('╚════════════════════════════════════════════════════════════╝\n')
    
    # Import routes
    from routes.face_routes import face_bp
    
    # Register blueprints
    app.register_blueprint(face_bp)
    
    # Health check route
    @app.route('/health', methods=['GET'])
    def health():
        return {
            'status': 'Python AI Engine Running ✅',
            'port': os.getenv('PYTHON_PORT', 5001),
            'environment': os.getenv('NODE_ENV', 'development')
        }
    
    # Home route
    @app.route('/', methods=['GET'])
    def home():
        return {
            'name': 'FaceShield Python AI Engine',
            'version': '1.0.0',
            'status': 'Running',
            'endpoints': {
                '/api/face/detect': 'Detect faces in image',
                '/api/face/encode': 'Get face encoding',
                '/api/face/verify': 'Verify two faces',
                '/api/face/capture-and-encode': 'Capture and encode face',
                '/api/face/health': 'Health check'
            }
        }
    
    return app

if __name__ == '__main__':
    app = create_app()
    
    PORT = int(os.getenv('PYTHON_PORT', 5001))
    DEBUG = os.getenv('NODE_ENV', 'development') == 'development'
    
    print(f'\n📡 Server Status: RUNNING ✅')
    print(f'🔗 URL: http://localhost:{PORT}')
    print(f'📊 Environment: {os.getenv("NODE_ENV", "development")}')
    print(f'💾 Backend: http://localhost:5000')
    print(f'\n✨ API Endpoints:')
    print(f'   - POST /api/face/detect')
    print(f'   - POST /api/face/encode')
    print(f'   - POST /api/face/verify')
    print(f'   - POST /api/face/capture-and-encode')
    print(f'\n🌐 Visit http://localhost:{PORT}/ for more information\n')
    
    app.run(
        host='0.0.0.0',
        port=PORT,
        debug=DEBUG,
        threaded=True
    )

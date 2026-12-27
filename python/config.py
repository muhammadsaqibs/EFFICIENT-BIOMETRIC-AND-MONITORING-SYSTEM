import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Base configuration"""
    DEBUG = False
    TESTING = False
    JSON_SORT_KEYS = False

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    PORT = int(os.getenv('PYTHON_PORT', 5001))
    BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:5000')

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    PORT = int(os.getenv('PYTHON_PORT', 5001))
    BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:5000')

class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    DEBUG = True

# Select config based on environment
config = DevelopmentConfig() if os.getenv('NODE_ENV') == 'development' else ProductionConfig()

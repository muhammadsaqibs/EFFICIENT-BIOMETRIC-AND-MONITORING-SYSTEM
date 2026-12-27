"""
Backend API Communication Module
Handles all communication between Python AI Engine and Node.js Backend
"""

import requests
import os
from dotenv import load_dotenv
from typing import Dict, List, Optional, Any
import json

load_dotenv()

class BackendAPI:
    """
    Handles communication with Node.js backend
    """
    
    def __init__(self):
        self.backend_url = os.getenv('BACKEND_URL', 'http://localhost:5000')
        self.timeout = 10  # 10 second timeout
        
        print(f"✅ BackendAPI initialized: {self.backend_url}")
    
    def save_facial_encoding(self, user_id: str, encoding: List[float], 
                            face_image_path: str, id_card_image_path: str = None) -> Dict[str, Any]:
        """
        Save facial encoding to MongoDB via backend
        
        Args:
            user_id: MongoDB ObjectId of user
            encoding: 128-dimensional face encoding array
            face_image_path: Path to face image
            id_card_image_path: Path to ID card image (optional)
            
        Returns:
            Response from backend with saved encoding data
        """
        try:
            payload = {
                'userId': user_id,
                'encoding': encoding,
                'faceImagePath': face_image_path,
                'idCardImagePath': id_card_image_path,
                'modelVersion': 'facenet_v1.0'
            }
            
            response = requests.post(
                f"{self.backend_url}/api/face/register-encoding",
                json=payload,
                timeout=self.timeout,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code in [200, 201]:
                return {
                    'success': True,
                    'data': response.json(),
                    'status_code': response.status_code
                }
            else:
                return {
                    'success': False,
                    'error': response.text,
                    'status_code': response.status_code
                }
        
        except requests.exceptions.Timeout:
            return {
                'success': False,
                'error': 'Backend connection timeout'
            }
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def get_facial_encoding(self, user_id: str) -> Dict[str, Any]:
        """
        Get stored facial encoding from MongoDB via backend
        
        Args:
            user_id: MongoDB ObjectId of user
            
        Returns:
            Facial encoding data from backend
        """
        try:
            response = requests.get(
                f"{self.backend_url}/api/face/encoding/{user_id}",
                timeout=self.timeout,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code == 200:
                return {
                    'success': True,
                    'data': response.json(),
                    'status_code': 200
                }
            elif response.status_code == 404:
                return {
                    'success': False,
                    'error': 'User encoding not found',
                    'status_code': 404
                }
            else:
                return {
                    'success': False,
                    'error': response.text,
                    'status_code': response.status_code
                }
        
        except requests.exceptions.Timeout:
            return {
                'success': False,
                'error': 'Backend connection timeout'
            }
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def save_verification_event(self, user_id: str, match: bool, confidence: float, 
                               timestamp: str = None) -> Dict[str, Any]:
        """
        Save verification event to backend
        
        Args:
            user_id: MongoDB ObjectId of user
            match: Whether verification was successful
            confidence: Confidence score (0-100)
            timestamp: Event timestamp (ISO format)
            
        Returns:
            Response from backend
        """
        try:
            payload = {
                'userId': user_id,
                'verificationResult': match,
                'confidence': confidence,
                'timestamp': timestamp,
                'eventType': 'FACE_VERIFICATION'
            }
            
            response = requests.post(
                f"{self.backend_url}/api/face/verify-event",
                json=payload,
                timeout=self.timeout,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code in [200, 201]:
                return {
                    'success': True,
                    'data': response.json()
                }
            else:
                return {
                    'success': False,
                    'error': response.text
                }
        
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def save_suspicious_face(self, image_path: str, confidence: float, 
                            location_data: Dict = None) -> Dict[str, Any]:
        """
        Save suspicious face detection to backend
        
        Args:
            image_path: Path to suspicious face image
            confidence: Detection confidence
            location_data: Location/metadata of suspicious face
            
        Returns:
            Response from backend
        """
        try:
            payload = {
                'imagePath': image_path,
                'confidence': confidence,
                'locationData': location_data,
                'detectionTime': None  # Will be set by backend
            }
            
            response = requests.post(
                f"{self.backend_url}/api/face/suspicious-face",
                json=payload,
                timeout=self.timeout,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code in [200, 201]:
                return {
                    'success': True,
                    'data': response.json()
                }
            else:
                return {
                    'success': False,
                    'error': response.text
                }
        
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    def health_check(self) -> bool:
        """Check if backend is reachable"""
        try:
            response = requests.get(
                f"{self.backend_url}/health",
                timeout=5
            )
            return response.status_code == 200
        except:
            return False


# Initialize global backend API instance
backend_api = BackendAPI()

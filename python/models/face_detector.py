import cv2
import numpy as np
from typing import Tuple, List, Dict
import face_recognition

class FaceDetector:
    """
    Detects faces in images using multiple methods (face_recognition library + Haar Cascade)
    Prioritizes more accurate face_recognition library (dlib-based CNN)
    """
    
    def __init__(self):
        # Load pre-trained Haar Cascade classifier as fallback
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        
        if self.face_cascade.empty():
            print("⚠️  Warning: Haar Cascade not found, will use face_recognition only")
        
        print("✅ FaceDetector initialized with face_recognition (dlib) + Haar Cascade fallback")
    
    def detect_faces(self, image: np.ndarray) -> List[Dict]:
        """
        Detect faces in an image using face_recognition library (more accurate)
        
        Args:
            image: numpy array of image (BGR format from OpenCV)
            
        Returns:
            List of face dictionaries with coordinates and confidence
        """
        try:
            # Convert BGR to RGB for face_recognition
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB) if len(image.shape) == 3 else image
            
            # Use face_recognition library (dlib-based, more accurate)
            # Returns: List of tuples (top, right, bottom, left)
            face_locations = face_recognition.face_locations(image_rgb, model='hog')
            
            detected_faces = []
            for (top, right, bottom, left) in face_locations:
                width = right - left
                height = bottom - top
                
                detected_faces.append({
                    'x': int(left),
                    'y': int(top),
                    'width': int(width),
                    'height': int(height),
                    'top': int(top),
                    'right': int(right),
                    'bottom': int(bottom),
                    'left': int(left),
                    'confidence': 0.98  # face_recognition is highly confident
                })
            
            return detected_faces
        
        except Exception as e:
            print(f"❌ Error detecting faces with face_recognition: {str(e)}")
            print("   Falling back to Haar Cascade...")
            return self._detect_faces_haar_cascade(image)
    
    def _detect_faces_haar_cascade(self, image: np.ndarray) -> List[Dict]:
        """
        Fallback face detection using Haar Cascade
        """
        try:
            # Convert to grayscale for detection
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Detect faces with optimized parameters
            faces = self.face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.05,  # Smaller scale factor = more accurate but slower
                minNeighbors=6,    # Stricter: fewer false positives
                minSize=(40, 40),  # Minimum face size
                maxSize=(400, 400),
                flags=cv2.CASCADE_SCALE_IMAGE
            )
            
            detected_faces = []
            for (x, y, w, h) in faces:
                detected_faces.append({
                    'x': int(x),
                    'y': int(y),
                    'width': int(w),
                    'height': int(h),
                    'confidence': 0.85  # Lower confidence for Haar Cascade
                })
            
            return detected_faces
        
        except Exception as e:
            print(f"❌ Error detecting faces with Haar Cascade: {str(e)}")
            return []
    
    def get_face_region(self, image: np.ndarray, x: int, y: int, w: int, h: int) -> np.ndarray:
        """
        Extract face region from image
        
        Args:
            image: Original image
            x, y, w, h: Face coordinates and dimensions
            
        Returns:
            Face region image
        """
        try:
            return image[y:y+h, x:x+w]
        except Exception as e:
            print(f"Error extracting face region: {str(e)}")
            return None
    
    def draw_faces(self, image: np.ndarray, faces: List[Dict]) -> np.ndarray:
        """
        Draw face rectangles on image
        
        Args:
            image: Original image
            faces: List of face dictionaries
            
        Returns:
            Image with drawn rectangles
        """
        result = image.copy()
        
        for face in faces:
            x = face['x']
            y = face['y']
            w = face['width']
            h = face['height']
            
            # Draw rectangle
            cv2.rectangle(result, (x, y), (x+w, y+h), (0, 255, 0), 2)
            
            # Draw label
            cv2.putText(result, 'Face', (x, y-10),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
        
        return result

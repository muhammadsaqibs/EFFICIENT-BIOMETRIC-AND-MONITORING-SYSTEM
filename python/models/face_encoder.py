import face_recognition
import numpy as np
from typing import List, Tuple, Optional
import cv2

class FaceEncoder:
    """
    Generates 128D face encodings using face_recognition library (dlib-based)
    Optimized for accuracy with multiple jitters for better matching
    """
    
    def __init__(self):
        # Use HOG model by default (fast), but can switch to CNN for GPU
        self.model = "hog"  # "hog" for CPU, "cnn" for GPU (slower but more accurate)
        self.num_jitters = 2  # Increased for better accuracy (1 = fast, 2-5 = more accurate)
        print(f"✅ FaceEncoder initialized with {self.model} model (jitters={self.num_jitters})")
    
    def get_face_encoding(self, image: np.ndarray, face_location: Tuple, num_jitters: Optional[int] = None) -> Optional[np.ndarray]:
        """
        Get 128D encoding for a face with multiple jitters for improved accuracy
        
        Args:
            image: Image array (RGB format, not BGR)
            face_location: Tuple of (top, right, bottom, left)
            num_jitters: Number of times to re-detect face (higher = more accurate but slower)
            
        Returns:
            128D encoding array or None if no face found
        """
        try:
            jitters = num_jitters or self.num_jitters
            
            # Generate encoding with multiple jitters for improved accuracy
            encodings = face_recognition.face_encodings(
                image,
                [face_location],
                model=self.model,
                num_jitters=jitters
            )
            
            if len(encodings) > 0:
                return encodings[0]
            return None
        
        except Exception as e:
            print(f"❌ Error getting face encoding: {str(e)}")
            return None
    
    def detect_and_encode(self, image: np.ndarray, num_jitters: Optional[int] = None) -> List[dict]:
        """
        Detect all faces and get encodings in one call with improved accuracy
        
        Args:
            image: Image array (must be RGB, not BGR)
            num_jitters: Number of times to re-detect and encode (higher = more accurate)
            
        Returns:
            List of dicts with face locations and encodings
        """
        try:
            jitters = num_jitters or self.num_jitters
            
            # Find all faces and their locations
            face_locations = face_recognition.face_locations(image, model=self.model)
            
            if not face_locations:
                return []
            
            # Get encoding for each face with multiple jitters
            face_encodings = face_recognition.face_encodings(
                image, 
                face_locations,
                model=self.model,
                num_jitters=jitters
            )
            
            results = []
            for (top, right, bottom, left), encoding in zip(face_locations, face_encodings):
                results.append({
                    'location': {
                        'top': int(top),
                        'right': int(right),
                        'bottom': int(bottom),
                        'left': int(left),
                        'x': int(left),
                        'y': int(top),
                        'width': int(right - left),
                        'height': int(bottom - top)
                    },
                    'encoding': encoding.tolist()  # Convert to list for JSON serialization
                })
            
            return results
        
        except Exception as e:
            print(f"❌ Error in detect_and_encode: {str(e)}")
            return []
    
    def encode_face_from_file(self, image_path: str) -> Optional[np.ndarray]:
        """
        Load image from file and get encoding
        
        Args:
            image_path: Path to image file
            
        Returns:
            Encoding array or None
        """
        try:
            image = face_recognition.load_image_file(image_path)
            results = self.detect_and_encode(image)
            
            if len(results) > 0:
                return np.array(results[0]['encoding'])
            return None
        
        except Exception as e:
            print(f"Error loading and encoding face: {str(e)}")
            return None
    
    def compare_encodings(self, encoding1: List[float], encoding2: List[float]) -> float:
        """
        Compare two encodings and return similarity score
        
        Args:
            encoding1: First face encoding (as list)
            encoding2: Second face encoding (as list)
            
        Returns:
            Similarity score (0.0 to 1.0, higher = more similar)
        """
        try:
            enc1 = np.array(encoding1)
            enc2 = np.array(encoding2)
            
            # Calculate Euclidean distance
            distance = np.linalg.norm(enc1 - enc2)
            
            # Convert distance to similarity score (0-1 range)
            # Distance < 0.6 means same person (typical threshold)
            similarity = 1 / (1 + distance)
            
            return float(similarity)
        
        except Exception as e:
            print(f"Error comparing encodings: {str(e)}")
            return 0.0

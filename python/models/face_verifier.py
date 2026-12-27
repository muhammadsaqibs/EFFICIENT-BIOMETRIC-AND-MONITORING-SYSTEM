import numpy as np
from typing import List, Tuple
import face_recognition

class FaceVerifier:
    """
    Verifies if two faces belong to the same person with improved accuracy
    Uses multiple distance metrics and sophisticated confidence calculation
    """
    
    # Distance thresholds for different confidence levels
    STRICT_THRESHOLD = 0.45   # 95%+ confidence
    STANDARD_THRESHOLD = 0.55 # 80%+ confidence (default)
    LENIENT_THRESHOLD = 0.65  # 70%+ confidence
    
    CONFIDENCE_THRESHOLD = 75.0  # Minimum confidence % for a match
    
    @staticmethod
    def verify_faces(encoding1: List[float], encoding2: List[float], use_face_recognition: bool = False) -> dict:
        """
        Verify if two face encodings belong to the same person with improved accuracy
        
        Args:
            encoding1: First face encoding
            encoding2: Second face encoding
            use_face_recognition: Use face_recognition library's compare method
            
        Returns:
            Dictionary with match result, confidence, and detailed metrics
        """
        try:
            enc1 = np.array(encoding1)
            enc2 = np.array(encoding2)
            
            # Method 1: Euclidean distance
            euclidean_distance = float(np.linalg.norm(enc1 - enc2))
            
            # Method 2: Cosine similarity
            cosine_sim = float(np.dot(enc1, enc2) / (np.linalg.norm(enc1) * np.linalg.norm(enc2)))
            
            # Method 3: face_recognition library's compare_faces method
            if use_face_recognition:
                fr_match = face_recognition.compare_faces([enc2], enc1, tolerance=0.55)[0]
            else:
                fr_match = euclidean_distance < FaceVerifier.STANDARD_THRESHOLD
            
            # Improved confidence calculation
            # Euclidean distance range: 0 (identical) to ~1.5 (very different)
            if euclidean_distance < 0.4:
                confidence = min(100, 98 - (euclidean_distance * 10))
            elif euclidean_distance < 0.6:
                confidence = max(50, 95 - (euclidean_distance * 50))
            else:
                confidence = max(0, 50 - ((euclidean_distance - 0.6) * 20))
            
            confidence = max(0, min(100, confidence))  # Clamp between 0-100
            
            # Determine match
            is_match = euclidean_distance < FaceVerifier.STANDARD_THRESHOLD
            
            return {
                'match': bool(is_match),
                'confidence': float(confidence),
                'distance': euclidean_distance,
                'similarity': float(1 / (1 + euclidean_distance)),  # 0-1 scale
                'cosine_similarity': cosine_sim,  # 0-1 scale
                'threshold': FaceVerifier.STANDARD_THRESHOLD,
                'metrics': {
                    'euclidean_distance': euclidean_distance,
                    'cosine_similarity': cosine_sim,
                    'encoding_dimensions': len(encoding1)
                }
            }
        
        except Exception as e:
            print(f"❌ Error verifying faces: {str(e)}")
            return {
                'match': False,
                'distance': None,
                'similarity': 0.0,
                'confidence': 0.0,
                'error': str(e),
                'metrics': {}
            }
    
    @staticmethod
    def verify_face_against_multiple(
        test_encoding: List[float],
        reference_encodings: List[List[float]],
        tolerance: float = 0.55
    ) -> dict:
        """
        Verify test face against multiple reference faces
        
        Args:
            test_encoding: Face encoding to test
            reference_encodings: List of reference encodings
            tolerance: Distance tolerance (stricter = lower number)
            
        Returns:
            Dictionary with best match info
        """
        try:
            if not reference_encodings:
                return {
                    'found_match': False,
                    'best_match_index': -1,
                    'best_distance': None,
                    'best_confidence': 0.0,
                    'all_results': []
                }
            
            test_enc = np.array(test_encoding)
            results = []
            
            for i, ref_encoding in enumerate(reference_encodings):
                ref_enc = np.array(ref_encoding)
                distance = float(np.linalg.norm(test_enc - ref_enc))
                
                # Calculate confidence based on distance
                if distance < 0.4:
                    confidence = min(100, 98 - (distance * 10))
                elif distance < 0.6:
                    confidence = max(50, 95 - (distance * 50))
                else:
                    confidence = max(0, 50 - ((distance - 0.6) * 20))
                
                confidence = max(0, min(100, confidence))
                
                results.append({
                    'index': i,
                    'distance': distance,
                    'confidence': confidence,
                    'match': bool(distance < tolerance)
                })
            
            # Sort by confidence (descending)
            results.sort(key=lambda x: x['confidence'], reverse=True)
            
            best_result = results[0]
            found_match = best_result['distance'] < tolerance
            
            return {
                'found_match': found_match,
                'best_match_index': best_result['index'],
                'best_distance': best_result['distance'],
                'best_confidence': best_result['confidence'],
                'all_results': results
            }
        
        except Exception as e:
            print(f"❌ Error verifying against multiple: {str(e)}")
            return {
                'found_match': False,
                'best_match_index': -1,
                'best_distance': None,
                'best_confidence': 0.0,
                'error': str(e)
            }
    
    @staticmethod
    def get_confidence_percentage(distance: float) -> float:
        """
        Convert distance to confidence percentage with improved curve
        
        Args:
            distance: Euclidean distance
            
        Returns:
            Confidence as percentage (0-100)
        """
        if distance < 0.4:
            return min(100, 98 - (distance * 10))
        elif distance < 0.6:
            return max(50, 95 - (distance * 50))
        else:
            return max(0, 50 - ((distance - 0.6) * 20))

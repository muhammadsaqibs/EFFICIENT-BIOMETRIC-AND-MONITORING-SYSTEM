import base64
import cv2
import numpy as np
from io import BytesIO
from PIL import Image
import os
from typing import Tuple, Optional

def decode_base64_image(image_data: str) -> Optional[np.ndarray]:
    """
    Decode base64 image string to numpy array
    
    Args:
        image_data: Base64 encoded image string
        
    Returns:
        Numpy array of image (BGR format)
    """
    try:
        # Handle data URI format (data:image/jpeg;base64,...)
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        # Decode base64
        image_bytes = base64.b64decode(image_data)
        
        # Convert bytes to numpy array
        image_array = np.frombuffer(image_bytes, dtype=np.uint8)
        
        # Decode image
        image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)
        
        return image
    
    except Exception as e:
        print(f"Error decoding base64 image: {str(e)}")
        return None

def encode_image_to_base64(image: np.ndarray) -> str:
    """
    Encode numpy array image to base64 string
    
    Args:
        image: Numpy array of image
        
    Returns:
        Base64 encoded string
    """
    try:
        # Encode image to bytes
        _, buffer = cv2.imencode('.jpg', image)
        
        # Convert to base64
        image_base64 = base64.b64encode(buffer).decode('utf-8')
        
        return image_base64
    
    except Exception as e:
        print(f"Error encoding image to base64: {str(e)}")
        return ""

def cv2_to_rgb(image: np.ndarray) -> np.ndarray:
    """
    Convert BGR image (OpenCV) to RGB format
    
    Args:
        image: BGR image array
        
    Returns:
        RGB image array
    """
    return cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

def rgb_to_cv2(image: np.ndarray) -> np.ndarray:
    """
    Convert RGB image to BGR format (OpenCV)
    
    Args:
        image: RGB image array
        
    Returns:
        BGR image array
    """
    return cv2.cvtColor(image, cv2.COLOR_RGB2BGR)

def resize_image(image: np.ndarray, max_width: int = 800, max_height: int = 600) -> np.ndarray:
    """
    Resize image while maintaining aspect ratio
    
    Args:
        image: Image array
        max_width: Maximum width
        max_height: Maximum height
        
    Returns:
        Resized image
    """
    try:
        height, width = image.shape[:2]
        
        # Calculate scaling factor
        scale = min(max_width / width, max_height / height)
        
        if scale < 1:
            new_width = int(width * scale)
            new_height = int(height * scale)
            image = cv2.resize(image, (new_width, new_height))
        
        return image
    
    except Exception as e:
        print(f"Error resizing image: {str(e)}")
        return image

def validate_image(image: np.ndarray) -> Tuple[bool, str]:
    """
    Validate if image is suitable for facial recognition
    
    Args:
        image: Image array
        
    Returns:
        Tuple (is_valid, message)
    """
    if image is None:
        return False, "Image is None"
    
    if image.size == 0:
        return False, "Image is empty"
    
    if len(image.shape) < 2:
        return False, "Invalid image dimensions"
    
    return True, "Image is valid"

def save_image(image: np.ndarray, filepath: str) -> bool:
    """
    Save image to file
    
    Args:
        image: Image array
        filepath: Path to save image
        
    Returns:
        True if successful
    """
    try:
        # Create directory if it doesn't exist
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        
        # Save image
        cv2.imwrite(filepath, image)
        return True
    
    except Exception as e:
        print(f"Error saving image: {str(e)}")
        return False

def calculate_image_brightness(image: np.ndarray) -> float:
    """
    Calculate image brightness (0-255 scale)
    
    Args:
        image: Image array
        
    Returns:
        Brightness value
    """
    try:
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Calculate mean brightness
        brightness = np.mean(gray)
        
        return float(brightness)
    
    except:
        return 0.0

def calculate_image_blur(image: np.ndarray) -> float:
    """
    Calculate image blur using variance of Laplacian
    
    Args:
        image: Image array
        
    Returns:
        Blur score (higher is sharper)
    """
    try:
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        variance = cv2.Laplacian(gray, cv2.CV_64F).var()
        return float(variance)
    except:
        return 0.0

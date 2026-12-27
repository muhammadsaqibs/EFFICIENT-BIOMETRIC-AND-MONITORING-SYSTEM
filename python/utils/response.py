import json
from typing import Any, Dict

def json_response(success: bool, message: str, data: Any = None, status_code: int = 200) -> Dict:
    """
    Create standardized JSON response
    
    Args:
        success: Whether operation was successful
        message: Response message
        data: Response data (optional)
        status_code: HTTP status code
        
    Returns:
        Dictionary with formatted response
    """
    response = {
        'success': success,
        'message': message
    }
    
    if data is not None:
        response['data'] = data
    
    return response, status_code

def error_response(message: str, error: str = None, status_code: int = 400) -> Dict:
    """
    Create error response
    
    Args:
        message: Error message
        error: Technical error details (optional)
        status_code: HTTP status code
        
    Returns:
        Dictionary with error response
    """
    response = {
        'success': False,
        'message': message
    }
    
    if error:
        response['error'] = error
    
    return response, status_code

import pytest
import numpy as np
import sys
import os
from pathlib import Path

# Add current directory to path
sys.path.insert(0, str(Path(__file__).parent))

from face_utils import (
    register_face,
    verify_face,
    get_registered_users,
    get_encoding_stats
)


def test_ai_engine_initialization():
    """UT-01: Verify AI Engine modules and directories are properly initialized"""
    users = get_registered_users()
    assert isinstance(users, list)


def test_encoding_statistics():
    """UT-02: Verify facial encoding statistics structure"""
    stats = get_encoding_stats()
    assert isinstance(stats, dict)
    assert 'total_users_registered' in stats or 'user_ids' in stats


def test_no_face_detection_on_blank_image():
    """UT-03: Verify system correctly detects NO_FACE condition on blank canvas"""
    # Create black synthetic image (no face)
    blank_image = np.zeros((300, 300, 3), dtype=np.uint8)
    result = verify_face(blank_image)
    
    assert isinstance(result, dict)
    assert result.get('status') == 'NO_FACE' or result.get('confidence') == 0


def test_registration_validation_empty_user():
    """UT-04: Verify rejection when registering with invalid user ID"""
    blank_image = np.zeros((200, 200, 3), dtype=np.uint8)
    result = register_face(blank_image, "")
    assert result.get('status') in ['ERROR', 'NO_FACE'] or result.get('success') is False

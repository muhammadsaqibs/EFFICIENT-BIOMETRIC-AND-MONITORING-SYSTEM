const express = require('express');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const upload = require('../middleware/upload');
const { verifyToken, asyncHandler } = require('../middleware/auth');
const User = require('../models/User');
const FacialEncoding = require('../models/FacialEncoding');
const Event = require('../models/Event');
const SuspiciousFace = require('../models/SuspiciousFace');
const Alert = require('../models/Alert');
const Incident = require('../models/Incident');
const MonitoringLog = require('../models/MonitoringLog');
const { getIo } = require('../socket');

const router = express.Router();

// ========================
// VERIFY FACE (Main endpoint - called every 5-10 seconds)
// ========================
router.post(
  ['/verify-face', '/face/verify-face'],
  verifyToken,
  upload.single('image'),
  asyncHandler(async (req, res) => {
    console.log('=== VERIFY-FACE REQUEST ===');
    console.log('File:', req.file ? `${req.file.filename} (${req.file.size} bytes)` : 'NO FILE');
    console.log('Body:', req.body);
    console.log('User ID (from token):', req.userId);
    console.log('User ID (from body):', req.body.userId);
    
    if (!req.file) {
      console.log('ERROR: No file provided');
      return res.status(400).json({
        success: false,
        message: 'No image provided',
        status: 'NO_FACE',
      });
    }

    const userId = req.userId || req.body.userId;
    console.log('Using userId:', userId);

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID missing',
        status: 'ERROR',
      });
    }

    // Get user and their facial encoding
    const user = await User.findById(userId);
    if (!user) {
      return res.status(200).json({
        success: false,
        message: 'User not found',
        status: 'ERROR',
      });
    }

    if (!user.isFaceRegistered) {
      return res.status(200).json({
        success: false,
        message: 'Face not registered',
        status: 'NO_FACE',
      });
    }

    const facialEncoding = await FacialEncoding.findOne({ userId });
    if (!facialEncoding) {
      return res.status(200).json({
        success: false,
        message: 'Facial encoding not found',
        status: 'NO_FACE',
      });
    }

    try {
      const pythonResponse = await verifyFaceWithPython(req.file, facialEncoding);

      const { confidence, match, guidance, noFace } = pythonResponse;
      // ✅ NEW LOGIC: 45% confidence threshold (corresponds to distance ~0.55)
      const status = noFace ? 'NO_FACE' : (match && confidence >= 45 ? 'VALID' : 'INVALID');
      console.log(`📊 Confidence: ${confidence}%, Threshold: 45%, Status: ${status}`);

      // Update facial encoding stats
      if (status === 'VALID') {
        facialEncoding.successfulVerifications += 1;
      } else if (status === 'INVALID') {
        facialEncoding.failedVerifications += 1;
      }
      facialEncoding.lastVerificationTime = new Date();
      await facialEncoding.save();

      // Clean up: delete uploaded image after verification
      // (Images are temporary unless they're suspicious)
      if (req.file && req.file.path) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error deleting temp file:', err);
        });
      }

      // If face verification failed or no face detected, trigger auto-logout / lock
      let forceLogout = false;
      if (status === 'INVALID' || status === 'NO_FACE') {
        forceLogout = true;
        
        // Emit socket event to force logout / lock
        try {
          const io = getIo();
          const isNoFace = status === 'NO_FACE';
          io.to(`user:${userId}`).emit(`user:forceLogout:${userId}`, {
            userId: userId,
            message: isNoFace 
              ? '⚠️ Warning: No face detected! Session has been locked immediately.' 
              : 'Unauthorized face detected - Session terminated',
            reason: isNoFace ? 'NO_FACE_DETECTED' : 'UNAUTHORIZED_FACE_DETECTED',
            confidence: confidence,
            timestamp: new Date().toISOString()
          });
          if (!isNoFace) {
            // Also notify admin about suspicious face
            io.to('admin:dashboard').emit('suspiciousFaces:new', {
              userId: userId,
              confidence: confidence,
              timestamp: new Date().toISOString()
            });
            console.log(`🚨 Socket event emitted for user ${userId}: INVALID face detected (${confidence}%)`);
          } else {
            console.log(`⚠️ Socket event emitted for user ${userId}: NO_FACE detected - Session locked immediately`);
          }
        } catch (err) {
          console.error('Error emitting logout event:', err);
        }
      }

      res.status(200).json({
        success: true,
        status: status,
        confidence: Math.round(confidence * 10) / 10,  // Round to 1 decimal for display
        guidance: guidance || null,
        forceLogout: forceLogout,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Face verification error:', { message: error.message, code: error.code, status: error.response?.status, url: error.config?.url });

      // Clean up uploaded file on error
      if (req.file && req.file.path) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error deleting temp file:', err);
        });
      }

      res.status(500).json({
        success: false,
        message: 'Face verification failed',
        status: 'ERROR',
        error: error.message,
      });
    }
  })
);

// ========================
// REGISTER FACE (First-time registration after signup)
// ========================
router.post(
  '/register-face',
  verifyToken,
  upload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No face image provided',
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    try {
      const pythonResponse = await generateFacialEncoding(req.file);
      const { encoding, guidance } = pythonResponse;

      if (!encoding || encoding.length === 0) {
        return res.status(200).json({
          success: false,
          message: 'No face detected',
          status: 'NO_FACE',
          guidance: guidance || null,
        });
      }

      // Check if facial encoding already exists
      let facialEncoding = await FacialEncoding.findOne({ userId: req.userId });

      if (!facialEncoding) {
        // Create new facial encoding
        facialEncoding = new FacialEncoding({
          userId: req.userId,
          encoding: encoding,
          faceImagePath: req.file.path,
          isVerified: true,
          registrationDate: new Date(),
        });
      } else {
        // Update existing encoding
        facialEncoding.encoding = encoding;
        facialEncoding.faceImagePath = req.file.path;
        facialEncoding.lastVerificationTime = new Date();
      }

      await facialEncoding.save();

      // Update user
      user.isFaceRegistered = true;
      user.facialEncodingId = facialEncoding._id;
      user.registrationDate = new Date();
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Face registered successfully',
        encoding: encoding.slice(0, 5), // Return only first 5 dimensions as sample
        guidance: guidance || null,
      });
    } catch (error) {
      console.error('Face registration error:', { message: error.message, code: error.code, status: error.response?.status, url: error.config?.url });

      // Clean up uploaded file on error
      if (req.file && req.file.path) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      }

      res.status(500).json({
        success: false,
        message: 'Face registration failed',
        error: error.message,
      });
    }
  })
);

// ========================
// REPORT SUSPICIOUS FACE (Called on failed verification)
// ========================
router.post(
  '/report-suspicious-face',
  verifyToken,
  upload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No suspicious face image provided',
      });
    }

    const { userId, confidence } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    try {
      // Create suspicious face record
      const suspiciousFace = new SuspiciousFace({
        userId: userId,
        username: user.username,
        imagePath: req.file.path,
        imageSize: req.file.size,
        confidenceScore: Math.min(parseFloat(confidence) || 0, 100),
        detectionTime: new Date(),
        threatLevel: confidence < 30 ? 'HIGH' : 'MEDIUM',
      });

      await suspiciousFace.save();

      const alertEntry = await Alert.create({
        type: 'SUSPICIOUS_FACE',
        severity: suspiciousFace.threatLevel === 'HIGH' ? 'HIGH' : 'MEDIUM',
        message: `Suspicious face detected for user ${user.username}`,
        userId: userId,
        username: user.username,
        metadata: {
          confidence: suspiciousFace.confidenceScore,
          attemptNumber: suspiciousFace.attemptNumber,
        },
      });

      const incidentEntry = await Incident.create({
        status: 'THREAT',
        detail: `Suspicious face detected for ${user.username}`,
        action: 'Blocked & Logged',
        severity: suspiciousFace.threatLevel === 'HIGH' ? 'high' : 'medium',
        userId: userId,
        username: user.username,
      });

      const logEntry = await MonitoringLog.create({
        level: 'THREAT',
        message: `Suspicious face reported for ${user.username}`,
        userId: userId,
        username: user.username,
        metadata: {
          confidence: suspiciousFace.confidenceScore,
          reportId: suspiciousFace._id,
        },
      });

      try {
        const io = getIo();
        io.emit('alerts:new', alertEntry);
        io.emit('incidents:new', incidentEntry);
        io.emit('logs:new', logEntry);
        io.emit('suspiciousFaces:new', {
          id: suspiciousFace._id,
          userId: suspiciousFace.userId,
          username: suspiciousFace.username,
          imageUrl: `/uploads/suspicious-faces/${path.basename(suspiciousFace.imagePath)}`,
          confidenceScore: suspiciousFace.confidenceScore,
          attemptNumber: suspiciousFace.attemptNumber,
          detectionTime: suspiciousFace.detectionTime,
          threatLevel: suspiciousFace.threatLevel,
          isReviewed: suspiciousFace.isReviewed,
        });
      } catch (err) {
        console.error('Socket emit error:', err.message);
      }

      res.status(201).json({
        success: true,
        message: 'Suspicious face reported',
        reportId: suspiciousFace._id,
      });
    } catch (error) {
      console.error('Suspicious face reporting error:', error);

      // Clean up uploaded file on error
      if (req.file && req.file.path) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to report suspicious face',
        error: error.message,
      });
    }
  })
);

// ========================
// HELPER: Call Python AI Engine for Verification
// ========================
async function verifyFaceWithPython(file, facialEncoding) {
  const baseUrl = process.env.PYTHON_ENGINE_URL || (process.env.NODE_ENV === 'production' ? 'https://faceshield-ai-engine.onrender.com' : 'http://localhost:5001');
  const imageBase64 = fs.readFileSync(file.path, { encoding: 'base64' });

  const encodeResponse = await axios.post(
    `${baseUrl}/api/face/encode`,
    { image: imageBase64 },
    { timeout: 90000 }
  );

  const encodeData = encodeResponse?.data?.data || {};
  const encoding = encodeData.encoding;
  const guidance = encodeData.guidance || null;

  if (!encoding || encoding.length === 0) {
    return {
      confidence: 0,
      match: false,
      guidance: guidance,
      noFace: true,
    };
  }

  const verifyResponse = await axios.post(
    `${baseUrl}/api/face/verify`,
    { encoding1: encoding, encoding2: facialEncoding.encoding },
    { timeout: 90000 }
  );

  const verifyData = verifyResponse?.data?.data || {};

  return {
    confidence: verifyData.confidence || 0,
    match: !!verifyData.match,
    guidance: guidance,
    noFace: false,
  };
}

// ========================
// HELPER: Generate Facial Encoding (Python AI)
// ========================
async function generateFacialEncoding(file) {
  const baseUrl = process.env.PYTHON_ENGINE_URL || (process.env.NODE_ENV === 'production' ? 'https://faceshield-ai-engine.onrender.com' : 'http://localhost:5001');
  const imageBase64 = fs.readFileSync(file.path, { encoding: 'base64' });

  const encodeResponse = await axios.post(
    `${baseUrl}/api/face/encode`,
    { image: imageBase64 },
    { timeout: 90000 }
  );

  const encodeData = encodeResponse?.data?.data || {};

  return {
    encoding: encodeData.encoding || [],
    guidance: encodeData.guidance || null,
  };
}

module.exports = router;

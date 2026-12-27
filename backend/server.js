// ========================
// FaceShield Backend Server
// ========================

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const http = require('http');
const connectDB = require('./config/db');
const { initSocket } = require('./socket');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const server = http.createServer(app);

// ========================
// MIDDLEWARE
// ========================

// CORS configuration
app.use(cors({
  origin: (origin, callback) => {
    // Allow localhost on any port during development
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      callback(null, true);
    } else if (process.env.NODE_ENV === 'production') {
      // In production, use environment variable
      const allowedOrigin = process.env.FRONTEND_URL;
      if (origin === allowedOrigin) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    } else {
      callback(null, true);
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
}));

// Body parser middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ========================
// DATABASE CONNECTION
// ========================

connectDB();

// ========================
// ROUTES
// ========================

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'Backend Server is Running ✅', timestamp: new Date().toISOString() });
});

// Auth routes
app.use('/api/auth', require('./routes/auth.routes'));

// Face verification routes
app.use('/api', require('./routes/face.routes'));

// Event logging routes
app.use('/api', require('./routes/event.routes'));

// Monitoring routes (admin)
app.use('/api/monitoring', require('./routes/monitoring.routes'));

// AI Virtual Agent Chat route (Supports Grok / OpenAI / Fallback)
app.use('/api/ai', require('./routes/ai.routes'));

// ========================
// ERROR HANDLING MIDDLEWARE
// ========================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {},
    timestamp: new Date().toISOString()
  });
});

// ========================
// SOCKET.IO
// ========================
initSocket(server);

// ========================
// SERVER STARTUP
// ========================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║    🛡️  FaceShield Backend Server      ║
╚════════════════════════════════════════╝

📡 Server Status: RUNNING ✅
🔗 URL: http://localhost:${PORT}
📊 Environment: ${process.env.NODE_ENV || 'development'}
🐍 Python Engine: ${process.env.PYTHON_ENGINE_URL || 'http://localhost:5001'}

💾 MongoDB: Connecting...
📁 Uploads: ./uploads/suspicious-faces

Visit http://localhost:${PORT}/api/health to check status
  `);
});

module.exports = app;

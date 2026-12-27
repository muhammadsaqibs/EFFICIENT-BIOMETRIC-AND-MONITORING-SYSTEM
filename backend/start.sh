#!/bin/bash
# FaceShield Startup Script

echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                  🛡️ FaceShield Backend Startup                ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

echo "🔍 Checking MongoDB connection..."
node scripts/testConnection.js

if [ $? -eq 0 ]; then
    echo ""
    echo "═══════════════════════════════════════════════════════════════"
    echo "✅ DATABASE READY - Starting Backend Server"
    echo "═══════════════════════════════════════════════════════════════"
    echo ""
    npm run dev
else
    echo ""
    echo "❌ Failed to connect to database"
    exit 1
fi

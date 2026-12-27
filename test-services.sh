#!/bin/bash
# Quick Test Script - Copy & Run in Terminal

echo "🚀 FaceShield Quick Test"
echo "========================"
echo ""

# Check Python backend
echo "1️⃣  Testing Python Backend..."
curl -s http://localhost:5001/api/face/health 2>/dev/null | grep -q "Running"
if [ $? -eq 0 ]; then
  echo "✅ Python engine running on http://localhost:5001"
else
  echo "❌ Python engine NOT running. Start it: cd python && python app.py"
fi
echo ""

# Check Node backend
echo "2️⃣  Testing Node Backend..."
curl -s http://localhost:5000/api/health 2>/dev/null | grep -q "Running"
if [ $? -eq 0 ]; then
  echo "✅ Backend running on http://localhost:5000"
else
  echo "❌ Backend NOT running. Start it: cd backend && npm start"
fi
echo ""

# Check React frontend
echo "3️⃣  Testing React Frontend..."
curl -s http://localhost:5176 2>/dev/null > /dev/null
if [ $? -eq 0 ]; then
  echo "✅ Frontend running on http://localhost:5176"
else
  echo "❌ Frontend NOT running. Start it: cd frontend && npm run dev"
fi
echo ""

echo "🧪 NEXT: Open http://localhost:5176 and check browser console (F12)"
echo "=========================================="
echo ""
echo "Expected Console Messages:"
echo "  ✓ 'REQUEST LOG:' for each API call"
echo "  ✓ '📊 Real-time confidence update:' (every 10 seconds)"
echo "  ✓ '🚨 Socket event emitted for user:' (on invalid face)"
echo "  ✓ No red ❌ errors"
echo ""

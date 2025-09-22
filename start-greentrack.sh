#!/bin/bash
echo "🌱 Starting GreenTrack for Linux..."
echo

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python not found. Please install Python from https://python.org/"
    exit 1
fi

echo "✅ System requirements satisfied"
echo

# Start backend in background
echo "🚀 Starting backend server..."
cd backend
python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start frontend in background
echo "🎨 Starting frontend server..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

# Cleanup function
cleanup() {
    echo
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Register cleanup for Ctrl+C
trap cleanup INT TERM

echo
echo "🌍 GreenTrack is running!"
echo
echo "📱 Access your app at:"
echo "  - Frontend: http://localhost:3000"
echo "  - Backend API: http://localhost:8000"
echo "  - API Documentation: http://localhost:8000/docs"
echo
echo "💡 Press Ctrl+C to stop all servers"
echo

# Keep script running
wait

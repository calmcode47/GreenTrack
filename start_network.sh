#!/bin/bash
# start_network.sh - Start GreenTrack with network access and fresh cache

set -e

echo "🚀 Starting GreenTrack with Network Access & Fresh Cache..."

# Get current directory
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$BASE_DIR/backend"
FRONTEND_DIR="$BASE_DIR/frontend"

# Get current IP address
LOCAL_IP=$(ifconfig | grep 'inet ' | grep -v '127.0.0.1' | awk '{print $2}' | head -1)
echo "🌐 Detected IP: $LOCAL_IP"

# Clear frontend cache completely
echo "🧹 Clearing all caches..."
cd "$FRONTEND_DIR"
rm -rf .next
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .next/cache 2>/dev/null || true

# Copy network environment
cp .env.network .env.local

# Start backend with network access
echo "🔧 Starting backend server..."
cd "$BACKEND_DIR"
source .venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend with network access
echo "🎨 Starting frontend server..."
cd "$FRONTEND_DIR"
HOSTNAME=0.0.0.0 PORT=3000 npm run dev &
FRONTEND_PID=$!

# Function to handle script termination
cleanup() {
  echo "🛑 Shutting down servers..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
  exit 0
}

# Register the cleanup function
trap cleanup INT TERM

echo ""
echo "✅ Both servers are running with fresh cache!"
echo ""
echo "📱 Local Access:"
echo "- Frontend: http://localhost:3000"
echo "- Backend: http://localhost:8000"
echo ""
echo "🌐 Network Access (from Windows/other devices):"
echo "- Frontend: http://$LOCAL_IP:3000"
echo "- Backend: http://$LOCAL_IP:8000"
echo ""
echo "💡 Windows users should use: http://$LOCAL_IP:3000"
echo "⚠️  Make sure Windows devices are on the same network!"
echo "🔄 Cache has been cleared - UI changes should now be visible!"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for both processes
wait
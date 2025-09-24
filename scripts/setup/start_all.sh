#!/bin/bash
# start_all.sh
# Usage:
#   ./start_all.sh
# Notes:
#   - Starts both frontend and backend servers
#   - Cross-platform compatible script for macOS/Linux

set -e

echo "Starting GreenTrack (Frontend + Backend)..."

# Get base directory (go up two levels from scripts/setup)
BASE_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
BACKEND_DIR="$BASE_DIR/backend"
FRONTEND_DIR="$BASE_DIR/frontend"

# Start backend in background
echo "Starting backend server..."
if [ ! -d "$BACKEND_DIR" ]; then
  echo "Error: Backend directory not found at $BACKEND_DIR"
  exit 1
fi
cd "$BACKEND_DIR" || { echo "Error: Cannot access backend directory"; exit 1; }
python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# Start frontend
echo "Starting frontend server..."
if [ ! -d "$FRONTEND_DIR" ]; then
  echo "Error: Frontend directory not found at $FRONTEND_DIR"
  exit 1
fi
cd "$FRONTEND_DIR" || { echo "Error: Cannot access frontend directory"; exit 1; }
npm run dev &
FRONTEND_PID=$!

# Function to handle script termination
cleanup() {
  echo "Shutting down servers..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
  exit 0
}

# Register the cleanup function for these signals
trap cleanup INT TERM

echo "Both servers are running!"
echo ""
echo "📱 Local Access:"
echo "- Frontend: http://localhost:3000"
echo "- Backend: http://localhost:8000"
echo "- API docs: http://localhost:8000/docs"
echo ""
echo "🌐 Network Access (from other devices):"
echo "- Frontend: http://10.184.35.141:3000"
echo "- Backend: http://10.184.35.141:8000"
echo "- API docs: http://10.184.35.141:8000/docs"
echo ""
echo "💡 Note: For network access, make sure to use the network environment:"
echo "Press Ctrl+C to stop both servers"

# Wait for both processes
wait
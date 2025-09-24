#!/bin/bash
# Backend startup script for macOS
# Usage: ./start_backend_macos.sh

echo "🚀 Starting GreenTrack Backend Server..."
echo "======================================="

# Check if Python3 is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 is not installed or not in PATH"
    echo "Please install Python3 and try again"
    exit 1
fi

echo "✅ Python3 found: $(python3 --version)"

# Check if pip3 is available
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 is not installed or not in PATH"
    echo "Please install pip3 and try again"
    exit 1
fi

echo "✅ pip3 found"

# Install required packages
echo "📦 Installing required packages..."
pip3 install --user fastapi uvicorn[standard] sqlalchemy aiosqlite python-jose[cryptography] passlib[bcrypt] python-multipart pydantic-settings orjson opentelemetry-api opentelemetry-sdk prometheus-client

# Check if installation was successful
if [ $? -eq 0 ]; then
    echo "✅ Packages installed successfully"
else
    echo "⚠️  Some packages may already be installed or there were warnings"
fi

# Initialize database
echo "🗄️  Initializing database..."
python3 -c "
import asyncio
from db import init_db

async def setup_db():
    await init_db(create=True)
    print('✅ Database initialized successfully')

try:
    asyncio.run(setup_db())
except Exception as e:
    print(f'⚠️  Database initialization: {e}')
    print('Database will be created on first request')
"

# Start the server
echo "🌟 Starting FastAPI server..."
echo "Backend will be available at: http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo "Press Ctrl+C to stop the server"
echo ""

# Add the user's Python bin to PATH temporarily
export PATH="$HOME/Library/Python/3.9/bin:$PATH"

# Try to start with uvicorn
if command -v uvicorn &> /dev/null; then
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
else
    # Fallback to python module execution
    python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
fi
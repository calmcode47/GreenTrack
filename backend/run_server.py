# run_server.py
import os
import uvicorn
import asyncio
import signal
from pathlib import Path

# Ensure we're in the backend directory
os.chdir(Path(__file__).parent)

async def main():
    config = uvicorn.Config(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=False,
        workers=1,
        loop="asyncio",
        log_level="info"
    )
    
    server = uvicorn.Server(config)
    
    # Handle shutdown gracefully
    def signal_handler(signum, frame):
        print("\nShutting down gracefully...")
        asyncio.create_task(server.shutdown())
    
    signal.signal(signal.SIGINT, signal_handler)
    
    try:
        await server.serve()
    except KeyboardInterrupt:
        print("\nReceived interrupt signal, shutting down...")
    finally:
        print("Server shutdown complete")

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nServer stopped by user")
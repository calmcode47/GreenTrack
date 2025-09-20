# run_server.py
import os
import uvicorn
import asyncio
from pathlib import Path

# Ensure we're in the backend directory
os.chdir(Path(__file__).parent)

if __name__ == "__main__":
    # Configure uvicorn with settings known to work
    config = uvicorn.Config(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=False,  # Disable reload to prevent shutdown
        workers=1,
        loop="asyncio"
    )
    
    # Run the server
    server = uvicorn.Server(config)
    asyncio.run(server.serve())
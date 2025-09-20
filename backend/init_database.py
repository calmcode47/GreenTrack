import asyncio
from db import init_db

async def main():
    await init_db(create=True)
    print("Database initialized successfully!")

if __name__ == "__main__":
    asyncio.run(main())
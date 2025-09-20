import asyncio
from sqlalchemy import text
from db import init_db, session_scope

async def verify_database():
    # Initialize the database
    await init_db(create=True)
    print("Database initialized successfully!")
    
    # Test database connection
    async with session_scope() as session:
        try:
            # Simple query to test connection
            result = await session.execute(text("SELECT 1"))
            test = result.scalar()
            if test == 1:
                print("Database connection test successful!")
            
            # Check if users table exists
            result = await session.execute(text(
                "SELECT name FROM sqlite_master WHERE type='table' AND name='users'"
            ))
            if result.scalar():
                print("Users table exists!")
                
                # Count users
                result = await session.execute(text("SELECT COUNT(*) FROM users"))
                count = result.scalar()
                print(f"Number of users in database: {count}")
                
                # List all users
                result = await session.execute(text("SELECT id, email FROM users"))
                users = result.fetchall()
                print("\nExisting users:")
                for user in users:
                    print(f"ID: {user[0]}, Email: {user[1]}")
            
        except Exception as e:
            print(f"Error during database verification: {str(e)}")

if __name__ == "__main__":
    asyncio.run(verify_database())
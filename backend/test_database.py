import asyncio
from sqlalchemy import text
from db import init_db, session_scope
from database_service import DatabaseService
from models import User

async def test_user_operations():
    # Initialize the database
    await init_db(create=True)
    print("Database initialized successfully!")

    # Create a test user using DatabaseService
    async with session_scope() as session:
        db_service = DatabaseService(session)
        
        try:
            # Create a test user
            test_user = await db_service.create_user(
                email="test@example.com",
                password="testpassword123",
                full_name="Test User"
            )
            print(f"Test user created successfully! ID: {test_user.id}")

            # Verify user can be retrieved
            retrieved_user = await db_service.get_user_by_email("test@example.com")
            if retrieved_user:
                print(f"Successfully retrieved user: {retrieved_user.email}")
            
            # Test authentication
            authenticated_user = await db_service.authenticate_user(
                email="test@example.com",
                password="testpassword123"
            )
            if authenticated_user:
                print("User authentication successful!")
            
            # List all users to verify persistence
            async with session.begin():
                result = await session.execute(text("SELECT * FROM users"))
                users = result.all()
                print(f"\nTotal users in database: {len(users)}")
                for user in users:
                    print(f"User ID: {user.id}, Email: {user.email}")

        except Exception as e:
            print(f"Error during testing: {str(e)}")

if __name__ == "__main__":
    asyncio.run(test_user_operations())
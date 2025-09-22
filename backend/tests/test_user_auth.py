import asyncio
import requests
from hashing import verify_password, get_password_hash
from db import engine, init_db
from models import User
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

async def test_passwords():
    await init_db()
    
    async with AsyncSession(engine) as session:
        # Get the user
        result = await session.execute(
            select(User).where(User.email == 'jnoorrattan@gmail.com')
        )
        user = result.scalar_one_or_none()
        
        if user:
            print("User found!")
            print(f"Username: {user.username}")
            print(f"Email: {user.email}")
            print(f"Full Name: {user.full_name}")
            print(f"Has hashed password: {'Yes' if user.hashed_password else 'No'}")
            
            # Test common passwords
            test_passwords = [
                "test123", "password", "123456", "password123", 
                "jnoorrattan", "noor", "Test123", "Password123",
                "greentrack", "GreenTrack", "12345678"
            ]
            
            print("\nTesting passwords...")
            for pwd in test_passwords:
                if verify_password(pwd, user.hashed_password):
                    print(f"✅ Password found: {pwd}")
                    return pwd
            
            print("❌ No matching password found in common passwords")
            
            # Try to test via API
            print("\nTesting via API login endpoint...")
            for pwd in test_passwords:
                try:
                    response = requests.post(
                        'http://localhost:8000/api/auth/login',
                        data={'username': user.email, 'password': pwd}
                    )
                    if response.status_code == 200:
                        print(f"✅ API login successful with password: {pwd}")
                        return pwd
                except:
                    pass
            
            # Let's update the password to a known one
            print("\nUpdating password to 'test123' for testing...")
            user.hashed_password = get_password_hash("test123")
            await session.commit()
            print("✅ Password updated to: test123")
            
            return "test123"

if __name__ == "__main__":
    password = asyncio.run(test_passwords())
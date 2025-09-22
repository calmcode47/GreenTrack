#!/usr/bin/env python3
"""
Interactive setup script for cloud database
Run this after creating your cloud database account
"""

import os
import asyncio
from pathlib import Path

def create_env_file(database_url, secret_key=None):
    """Create .env file with cloud database configuration"""
    
    if not secret_key:
        import secrets
        secret_key = secrets.token_urlsafe(32)
    
    env_content = f"""# GreenTrack Cloud Database Configuration
DATABASE_URL={database_url}

# Security
SECRET_KEY={secret_key}
JWT_SECRET_KEY={secret_key}
ACCESS_TOKEN_EXPIRE_MINUTES=43200

# CORS
FRONTEND_ORIGIN=http://localhost:3000

# Database Connection Pool
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
DB_POOL_RECYCLE_S=1800
DB_ECHO=0

# Optional: AI Integration
# AI_PROVIDER=openai
# AI_API_KEY=your-openai-api-key-here
"""
    
    env_path = Path('.env')
    env_path.write_text(env_content)
    print(f"✅ Created {env_path.absolute()}")

def setup_railway():
    """Guide for Railway setup"""
    print("\n🚂 RAILWAY SETUP")
    print("================")
    print("1. Go to https://railway.app")
    print("2. Sign up with GitHub (free account)")
    print("3. Create new project")
    print("4. Click 'Provision PostgreSQL'")
    print("5. Go to your database → Variables tab")
    print("6. Copy the DATABASE_URL value")
    print("\nExample URL format:")
    print("postgresql://postgres:password@containers-us-west-123.railway.app:5432/railway")

def setup_supabase():
    """Guide for Supabase setup"""
    print("\n🚀 SUPABASE SETUP")
    print("=================")
    print("1. Go to https://supabase.com")
    print("2. Create free account")
    print("3. Create new project")
    print("4. Wait for project to initialize (2-3 minutes)")
    print("5. Go to Settings → Database")
    print("6. Use these details to build your URL:")
    print("   Host: db.projectref.supabase.co")
    print("   Database: postgres")
    print("   Port: 5432")
    print("   User: postgres")
    print("   Password: [your-project-password]")
    print("\nYour URL format:")
    print("postgresql+asyncpg://postgres:your-password@db.projectref.supabase.co:5432/postgres")

def setup_planetscale():
    """Guide for PlanetScale setup"""
    print("\n🌍 PLANETSCALE SETUP")
    print("====================")
    print("1. Go to https://planetscale.com")
    print("2. Create free account")
    print("3. Create database")
    print("4. Create branch (main)")
    print("5. Click 'Connect' → Choose 'General'")
    print("6. Copy connection string")
    print("\nNote: You'll need to install MySQL driver:")
    print("pip install aiomysql")
    print("\nURL format:")
    print("mysql+aiomysql://username:password@host:3306/database")

async def test_connection(database_url):
    """Test database connection"""
    print(f"\n🔍 Testing connection to: {database_url.split('@')[0]}@***")
    
    # Set environment variable temporarily
    original_url = os.environ.get('DATABASE_URL')
    os.environ['DATABASE_URL'] = database_url
    
    try:
        from db import engine
        from sqlalchemy import text
        
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        
        print("✅ Connection successful!")
        return True
        
    except Exception as e:
        print(f"❌ Connection failed: {str(e)}")
        return False
    
    finally:
        # Restore original URL
        if original_url:
            os.environ['DATABASE_URL'] = original_url
        elif 'DATABASE_URL' in os.environ:
            del os.environ['DATABASE_URL']

def main():
    """Interactive setup"""
    print("🌐 GreenTrack Cloud Database Setup")
    print("===================================")
    
    print("\nChoose your cloud database provider:")
    print("1. Railway (Recommended - Easiest)")
    print("2. Supabase (Popular)")
    print("3. PlanetScale (MySQL)")
    print("4. I already have a database URL")
    
    choice = input("\nEnter your choice (1-4): ").strip()
    
    if choice == "1":
        setup_railway()
    elif choice == "2":
        setup_supabase()
    elif choice == "3":
        setup_planetscale()
    elif choice == "4":
        pass
    else:
        print("Invalid choice. Please run the script again.")
        return
    
    print(f"\n📝 Once you have your database URL, enter it below:")
    print("Example: postgresql+asyncpg://postgres:password@host:5432/database")
    
    while True:
        database_url = input("\nDatabase URL: ").strip()
        
        if not database_url:
            print("❌ Please enter a database URL")
            continue
        
        if not any(db in database_url for db in ['postgresql', 'mysql']):
            print("⚠️  URL should start with postgresql+asyncpg:// or mysql+aiomysql://")
            continue
        
        # Test connection
        print("\nTesting connection...")
        try:
            if asyncio.run(test_connection(database_url)):
                break
            else:
                retry = input("Connection failed. Try again? (y/n): ").strip().lower()
                if retry != 'y':
                    return
        except Exception as e:
            print(f"Error testing connection: {e}")
            return
    
    # Create .env file
    create_env_file(database_url)
    
    print(f"\n🎉 Setup complete!")
    print(f"✅ Cloud database configured")
    print(f"✅ Environment file created")
    print(f"\n🚀 Next steps:")
    print(f"1. Run migration: python migrate_to_cloud.py")
    print(f"2. Start backend: python -m uvicorn main:app --reload")
    print(f"3. Your data will now sync across all devices!")
    
    print(f"\n👥 To share with friends:")
    print(f"1. Push code to GitHub (without .env file)")
    print(f"2. They create their own .env with same DATABASE_URL")
    print(f"3. You can login on their device and access your data!")

if __name__ == "__main__":
    main()
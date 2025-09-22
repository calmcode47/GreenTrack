#!/usr/bin/env python3
"""
Supabase setup script - secure way to configure cloud database
This script will ask for your Supabase details and set up the connection
"""

import os
import asyncio
import getpass
from pathlib import Path

def create_supabase_env(project_ref, password):
    """Create .env file with Supabase configuration"""
    
    # Generate secure secret key
    import secrets
    secret_key = secrets.token_urlsafe(32)
    
    # Build database URL
    database_url = f"postgresql+asyncpg://postgres:{password}@db.{project_ref}.supabase.co:5432/postgres"
    
    env_content = f"""# GreenTrack Supabase Configuration
DATABASE_URL={database_url}

# Security Keys
SECRET_KEY={secret_key}
JWT_SECRET_KEY={secret_key}
ACCESS_TOKEN_EXPIRE_MINUTES=43200

# CORS Configuration
FRONTEND_ORIGIN=http://localhost:3000

# Database Connection Pool
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
DB_POOL_RECYCLE_S=1800
DB_ECHO=0

# Optional: AI Integration
# AI_PROVIDER=openai
# AI_API_KEY=your-openai-api-key-here

# Supabase Project Details (for reference)
SUPABASE_PROJECT_REF={project_ref}
SUPABASE_URL=https://{project_ref}.supabase.co
"""
    
    # Create backend/.env file
    backend_dir = Path('backend')
    backend_dir.mkdir(exist_ok=True)
    
    env_path = backend_dir / '.env'
    env_path.write_text(env_content)
    
    print(f"✅ Created {env_path.absolute()}")
    return database_url

async def test_supabase_connection(database_url):
    """Test connection to Supabase database"""
    print(f"\n🔍 Testing Supabase connection...")
    
    # Set environment variable temporarily
    original_url = os.environ.get('DATABASE_URL')
    os.environ['DATABASE_URL'] = database_url
    
    try:
        # Import after setting environment variable
        from backend.db import engine
        from sqlalchemy import text
        
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT version()"))
            version = result.scalar()
            print(f"✅ Connected to PostgreSQL!")
            print(f"   Version: {version.split(',')[0]}")
        
        return True
        
    except Exception as e:
        print(f"❌ Connection failed: {str(e)}")
        print("\nPossible issues:")
        print("• Check your project reference ID")
        print("• Verify your database password")
        print("• Make sure your Supabase project is active")
        return False
    
    finally:
        # Restore original URL
        if original_url:
            os.environ['DATABASE_URL'] = original_url
        elif 'DATABASE_URL' in os.environ:
            del os.environ['DATABASE_URL']

def get_supabase_info():
    """Interactive prompt for Supabase information"""
    print("\n📋 Enter your Supabase project details:")
    print("(You can find these in Settings → Database)")
    
    # Get project reference
    while True:
        project_ref = input("\n🔗 Project Reference ID (from your Supabase URL): ").strip()
        
        if not project_ref:
            print("❌ Please enter your project reference ID")
            continue
        
        if len(project_ref) < 10:
            print("⚠️  Project reference should be longer (usually ~20 characters)")
            continue
        
        # Validate format (basic check)
        if not project_ref.replace('-', '').replace('_', '').isalnum():
            print("⚠️  Project reference should only contain letters, numbers, hyphens, and underscores")
            continue
        
        break
    
    # Get password securely
    while True:
        password = getpass.getpass("\n🔐 Database Password (hidden input): ").strip()
        
        if not password:
            print("❌ Please enter your database password")
            continue
        
        # Confirm password
        confirm_password = getpass.getpass("🔐 Confirm Password: ").strip()
        
        if password != confirm_password:
            print("❌ Passwords don't match. Please try again.")
            continue
        
        break
    
    return project_ref, password

def install_dependencies():
    """Install required PostgreSQL driver"""
    print("\n📦 Installing PostgreSQL driver...")
    
    try:
        import subprocess
        result = subprocess.run(['pip', 'install', 'asyncpg'], 
                              capture_output=True, text=True, check=True)
        print("✅ asyncpg installed successfully!")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install asyncpg: {e.stderr}")
        print("Please run manually: pip install asyncpg")
        return False
    except Exception as e:
        print(f"⚠️  Could not auto-install asyncpg: {e}")
        print("Please run manually: pip install asyncpg")
        return False

def main():
    """Main setup function"""
    print("🚀 GreenTrack Supabase Setup")
    print("============================")
    
    print("\n📝 This script will:")
    print("• Connect your GreenTrack app to Supabase")
    print("• Create secure environment configuration")
    print("• Test the database connection")
    print("• Prepare for data migration")
    
    # Install dependencies
    install_dependencies()
    
    # Get Supabase credentials
    project_ref, password = get_supabase_info()
    
    # Create configuration
    print(f"\n⚙️  Creating configuration...")
    database_url = create_supabase_env(project_ref, password)
    
    # Test connection
    print(f"\n🔍 Testing connection to your Supabase database...")
    
    try:
        success = asyncio.run(test_supabase_connection(database_url))
        
        if success:
            print(f"\n🎉 SUCCESS! Supabase is connected!")
            print(f"✅ Database URL configured")
            print(f"✅ Environment file created")
            print(f"✅ Connection tested successfully")
            
            print(f"\n🚀 Next steps:")
            print(f"1. Run migration: python backend/migrate_to_cloud.py")
            print(f"2. Start backend: cd backend && python -m uvicorn main:app --reload")
            print(f"3. Your data will sync across all devices!")
            
            print(f"\n🌐 Your Supabase details:")
            print(f"   Project: https://{project_ref}.supabase.co")
            print(f"   Database: db.{project_ref}.supabase.co:5432")
            
            print(f"\n🔒 Security notes:")
            print(f"   • Password is stored securely in backend/.env")
            print(f"   • .env file is ignored by Git (private)")
            print(f"   • Use same .env on other devices for sync")
            
        else:
            print(f"\n❌ Setup failed. Please check your Supabase credentials.")
            print(f"   You can run this script again to retry.")
            
    except Exception as e:
        print(f"\n❌ Error during setup: {e}")
        print(f"   Please check your Supabase project is running.")

if __name__ == "__main__":
    main()
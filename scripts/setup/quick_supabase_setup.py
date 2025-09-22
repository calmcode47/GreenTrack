#!/usr/bin/env python3
"""
Quick Supabase setup - just provide your password and we'll configure everything
"""

import os
import sys
from pathlib import Path

def setup_supabase_config(password):
    """Create .env file with Supabase configuration"""
    
    project_ref = "irpyvwrroqtzlhihkney"
    database_url = f"postgresql+asyncpg://postgres:{password}@db.{project_ref}.supabase.co:5432/postgres"
    
    env_content = f"""# GreenTrack Supabase Configuration
DATABASE_URL={database_url}

# Security Keys
SECRET_KEY=super-secure-jwt-key-for-greentrack-cloud-sync-2025
JWT_SECRET_KEY=super-secure-jwt-key-for-greentrack-cloud-sync-2025
ACCESS_TOKEN_EXPIRE_MINUTES=43200

# CORS Configuration
FRONTEND_ORIGIN=http://localhost:3000

# Database Connection Pool
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
DB_POOL_RECYCLE_S=1800
DB_ECHO=0

# Supabase Project Details
SUPABASE_PROJECT_REF={project_ref}
SUPABASE_URL=https://{project_ref}.supabase.co
"""
    
    backend_dir = Path('backend')
    backend_dir.mkdir(exist_ok=True)
    
    env_path = backend_dir / '.env'
    env_path.write_text(env_content)
    
    print(f"✅ Created {env_path.absolute()}")
    return database_url

def install_driver():
    """Install PostgreSQL driver"""
    try:
        import subprocess
        print("📦 Installing PostgreSQL driver...")
        result = subprocess.run(['pip', 'install', 'asyncpg'], 
                              capture_output=True, text=True, check=True)
        print("✅ asyncpg installed!")
        return True
    except Exception:
        print("⚠️  Please run manually: pip install asyncpg")
        return False

def main():
    print("🚀 Quick Supabase Setup for GreenTrack")
    print("======================================")
    print(f"Project ID: irpyvwrroqtzlhihkney ✅")
    
    if len(sys.argv) > 1:
        password = sys.argv[1]
    else:
        password = input("Enter your Supabase database password: ").strip()
    
    if not password:
        print("❌ Password cannot be empty")
        return
    
    # Install driver
    install_driver()
    
    # Create config
    print("⚙️  Creating configuration...")
    database_url = setup_supabase_config(password)
    
    print(f"\n🎉 Supabase configured!")
    print(f"✅ Project: irpyvwrroqtzlhihkney")
    print(f"✅ Database URL: postgresql://postgres:***@db.irpyvwrroqtzlhihkney.supabase.co:5432/postgres")
    print(f"✅ Config file: backend/.env")
    
    print(f"\n🚀 Next steps:")
    print(f"1. Test connection: python -c \"import asyncio; from backend.db import ping_db; print('✅ Connected!' if asyncio.run(ping_db()) else '❌ Failed')\"")
    print(f"2. Migrate data: python backend/migrate_to_cloud.py")
    print(f"3. Start backend: cd backend && python -m uvicorn main:app --reload")

if __name__ == "__main__":
    main()
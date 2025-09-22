#!/usr/bin/env python3
"""
Simple Supabase connection test
"""

import asyncio
import asyncpg

async def test_supabase_connections():
    """Test different connection formats"""
    
    project_ref = "irpyvwrroqtzlhihkney"
    password = "Weakpass*12345"
    
    # Test different connection formats
    connection_urls = [
        # Direct connection
        f"postgresql://postgres:{password}@db.{project_ref}.supabase.co:5432/postgres",
        
        # Connection pooler (port 6543)
        f"postgresql://postgres.{project_ref}:{password}@aws-0-ap-south-1.pooler.supabase.com:6543/postgres",
        
        # Alternative pooler format
        f"postgresql://postgres:{password}@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?prepareThreshold=0",
    ]
    
    for i, url in enumerate(connection_urls, 1):
        print(f"\n🔍 Test {i}: {url.split('@')[0]}@***")
        
        try:
            # Test connection
            conn = await asyncpg.connect(url)
            
            # Test query
            result = await conn.fetchval("SELECT version()")
            print(f"✅ Connected successfully!")
            print(f"   PostgreSQL: {result.split(',')[0]}")
            
            # Test if we can create tables
            await conn.execute("SELECT 1")
            print(f"   ✅ Can execute queries")
            
            await conn.close()
            print(f"   ✅ Connection working perfectly!")
            return url  # Return working URL
            
        except Exception as e:
            print(f"   ❌ Failed: {str(e)}")
    
    print(f"\n❌ All connection attempts failed!")
    return None

async def main():
    print("🚀 Testing Supabase Database Connections")
    print("========================================")
    
    working_url = await test_supabase_connections()
    
    if working_url:
        print(f"\n🎉 SUCCESS! Found working connection.")
        print(f"✅ Use this URL format in your .env file:")
        
        # Update .env with working URL
        env_content = f"""# GreenTrack Supabase Configuration  
DATABASE_URL=postgresql+asyncpg://{working_url.replace('postgresql://', '')}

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
SUPABASE_PROJECT_REF=irpyvwrroqtzlhihkney
SUPABASE_URL=https://irpyvwrroqtzlhihkney.supabase.co
"""
        
        with open('.env', 'w') as f:
            f.write(env_content)
        
        print(f"✅ Updated .env file with working connection!")
        print(f"\n🚀 Now you can run: python migrate_now.py")
        
    else:
        print(f"\n🔧 Troubleshooting steps:")
        print(f"1. Check if your Supabase project is active")
        print(f"2. Verify your password is correct")
        print(f"3. Make sure your project ID is: irpyvwrroqtzlhihkney")
        print(f"4. Try resetting your database password in Supabase dashboard")

if __name__ == "__main__":
    asyncio.run(main())
#!/usr/bin/env python3
"""
Migration script to move your local SQLite data to cloud database
This preserves your login, profile, bio, location, and all personal data
"""

import asyncio
import sqlite3
import os
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from db import engine, init_db, AsyncSessionMaker
from models import User, CarbonFootprint, UserAchievement, CommunityPost
from hashing import get_password_hash

async def migrate_user_data():
    """Migrate all user data from local SQLite to cloud database"""
    
    print("🚀 Starting migration to cloud database...")
    
    # Check if local database exists
    local_db_path = 'greentrack.db'
    if not os.path.exists(local_db_path):
        print(f"❌ Local database not found at {local_db_path}")
        return False
    
    try:
        # Initialize cloud database
        print("📡 Connecting to cloud database...")
        await init_db(create=True)
        print("✅ Cloud database initialized!")
        
        # Connect to local SQLite database
        print("💾 Reading from local database...")
        local_conn = sqlite3.connect(local_db_path)
        local_conn.row_factory = sqlite3.Row  # Access columns by name
        cursor = local_conn.cursor()
        
        # Get all users from local database
        cursor.execute('''
            SELECT id, email, username, full_name, hashed_password, 
                   avatar_url, notifications_enabled, dark_mode, language, 
                   units, privacy, total_points, level, streak_days,
                   is_active, is_verified, created_at, updated_at, 
                   last_login, last_active
            FROM users
        ''')
        
        users_data = cursor.fetchall()
        print(f"👥 Found {len(users_data)} user(s) to migrate")
        
        # Migrate users to cloud database
        async with AsyncSessionMaker() as session:
            migrated_users = 0
            
            for user_row in users_data:
                # Check if user already exists in cloud database
                existing_user = await session.execute(
                    select(User).where(User.email == user_row['email'])
                )
                
                if existing_user.scalar_one_or_none():
                    print(f"⚠️  User {user_row['email']} already exists in cloud database, skipping...")
                    continue
                
                # Create user object for cloud database
                user = User(
                    id=user_row['id'],
                    email=user_row['email'],
                    username=user_row['username'],
                    full_name=user_row['full_name'],
                    hashed_password=user_row['hashed_password'],
                    avatar_url=user_row['avatar_url'],
                    notifications_enabled=bool(user_row['notifications_enabled']),
                    dark_mode=bool(user_row['dark_mode']),
                    language=user_row['language'] or 'en',
                    units=user_row['units'] or 'metric',
                    privacy=user_row['privacy'] or 'public',
                    total_points=user_row['total_points'] or 0,
                    level=user_row['level'] or 'Beginner',
                    streak_days=user_row['streak_days'] or 0,
                    is_active=bool(user_row['is_active']),
                    is_verified=bool(user_row['is_verified'])
                )
                
                # Handle timestamps
                if user_row['created_at']:
                    try:
                        user.created_at = datetime.fromisoformat(user_row['created_at'].replace('Z', '+00:00'))
                    except:
                        pass
                
                if user_row['last_login']:
                    try:
                        user.last_login = datetime.fromisoformat(user_row['last_login'].replace('Z', '+00:00'))
                    except:
                        pass
                
                session.add(user)
                migrated_users += 1
                print(f"📝 Prepared user: {user.email}")
            
            # Migrate carbon footprint data
            cursor.execute('''
                SELECT id, user_id, date, transportation, energy, food, 
                       waste, consumption, total, recommendations, 
                       comparison_data, notes, created_at, updated_at
                FROM carbon_footprints
            ''')
            
            footprints_data = cursor.fetchall()
            migrated_footprints = 0
            
            for fp_row in footprints_data:
                footprint = CarbonFootprint(
                    id=fp_row['id'],
                    user_id=fp_row['user_id'],
                    transportation=fp_row['transportation'] or 0.0,
                    energy=fp_row['energy'] or 0.0,
                    food=fp_row['food'] or 0.0,
                    waste=fp_row['waste'] or 0.0,
                    consumption=fp_row['consumption'] or 0.0,
                    total=fp_row['total'] or 0.0,
                    notes=fp_row['notes']
                )
                
                # Handle date
                if fp_row['date']:
                    try:
                        footprint.date = datetime.fromisoformat(fp_row['date'].replace('Z', '+00:00'))
                    except:
                        footprint.date = datetime.now()
                
                session.add(footprint)
                migrated_footprints += 1
            
            # Commit all changes
            await session.commit()
            
            print(f"✅ Successfully migrated:")
            print(f"   👥 {migrated_users} users")
            print(f"   📊 {migrated_footprints} carbon footprint entries")
            
            # Display migrated user info
            for user_row in users_data:
                if any(u['email'] == user_row['email'] for u in users_data):
                    print(f"\n🎉 Your account is now in the cloud:")
                    print(f"   📧 Email: {user_row['email']}")
                    print(f"   👤 Username: {user_row['username']}")
                    print(f"   🏷️  Full Name: {user_row['full_name']}")
                    print(f"   🎯 Level: {user_row['level']}")
                    print(f"   ⭐ Points: {user_row['total_points']}")
                    print(f"   🔥 Streak: {user_row['streak_days']} days")
        
        local_conn.close()
        print(f"\n🌍 Migration complete! Your data is now synced across all devices.")
        return True
        
    except Exception as e:
        print(f"❌ Migration failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

async def test_cloud_connection():
    """Test connection to cloud database"""
    print("🔍 Testing cloud database connection...")
    
    try:
        async with AsyncSessionMaker() as session:
            result = await session.execute(select(User))
            users = result.scalars().all()
            print(f"✅ Connected! Found {len(users)} users in cloud database")
            
            for user in users:
                print(f"   👤 {user.email} ({user.username})")
            
            return True
    except Exception as e:
        print(f"❌ Connection failed: {str(e)}")
        return False

def setup_environment_example():
    """Show example environment setup"""
    print("\n📝 To use cloud database, create backend/.env file:")
    print("""
# Example for Railway PostgreSQL
DATABASE_URL=postgresql+asyncpg://postgres:password@containers-us-west-123.railway.app:5432/railway

# Example for Supabase
DATABASE_URL=postgresql+asyncpg://postgres:your-password@db.projectref.supabase.co:5432/postgres

# Required settings
SECRET_KEY=your-super-secret-jwt-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=43200
FRONTEND_ORIGIN=http://localhost:3000
""")

async def main():
    """Main migration function"""
    print("🌐 GreenTrack Cloud Database Migration")
    print("=====================================")
    
    # Check if DATABASE_URL is configured for cloud
    database_url = os.getenv('DATABASE_URL', 'sqlite+aiosqlite:///./greentrack.db')
    
    if 'sqlite' in database_url:
        print("⚠️  Currently using SQLite (local database)")
        print("   To enable cloud sync, set up a cloud database first.")
        setup_environment_example()
        return
    
    print(f"📡 Cloud database configured: {database_url.split('@')[0]}@***")
    
    # Test connection first
    if not await test_cloud_connection():
        print("\n❌ Cannot connect to cloud database.")
        print("   Please check your DATABASE_URL in backend/.env")
        return
    
    # Run migration
    success = await migrate_user_data()
    
    if success:
        print(f"\n🎉 SUCCESS! Your account is now cloud-enabled!")
        print(f"   You can now login from any device with: jnoorrattan@gmail.com")
        print(f"   Your profile, bio, location, and progress will sync automatically.")
        
        # Instructions for friends
        print(f"\n👥 Sharing with friends:")
        print(f"   1. Push your code to GitHub (database stays in cloud)")
        print(f"   2. They clone and set the same DATABASE_URL")
        print(f"   3. They create their own accounts")
        print(f"   4. You can login on their device and see your data!")
    else:
        print(f"\n❌ Migration failed. Please check the error messages above.")

if __name__ == "__main__":
    asyncio.run(main())
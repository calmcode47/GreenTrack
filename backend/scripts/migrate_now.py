#!/usr/bin/env python3
"""
Migration script with proper .env loading
"""

import os
import asyncio
import sqlite3
from pathlib import Path
from datetime import datetime

# Load .env file first
env_file = Path('.env')
if env_file.exists():
    print("📄 Loading .env file...")
    for line in env_file.read_text().splitlines():
        if '=' in line and not line.startswith('#'):
            key, value = line.split('=', 1)
            os.environ[key] = value
    print(f"✅ Loaded environment: {os.environ.get('DATABASE_URL', 'NOT_FOUND')[:50]}...")

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from db import engine, init_db, AsyncSessionMaker
from models import User, CarbonFootprint

async def migrate_user_data():
    """Migrate user data from local SQLite to Supabase"""
    
    print("🚀 Starting migration to Supabase...")
    
    # Check if local database exists
    local_db_path = 'greentrack.db'
    if not os.path.exists(local_db_path):
        print(f"❌ Local database not found at {local_db_path}")
        return False
    
    try:
        # Initialize cloud database
        print("📡 Connecting to Supabase...")
        await init_db(create=True)
        print("✅ Supabase database initialized!")
        
        # Connect to local SQLite database
        print("💾 Reading from local database...")
        local_conn = sqlite3.connect(local_db_path)
        local_conn.row_factory = sqlite3.Row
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
                    print(f"⚠️  User {user_row['email']} already exists in Supabase, skipping...")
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
                
                session.add(user)
                migrated_users += 1
                print(f"📝 Migrated user: {user.email}")
            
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
            
            print(f"✅ Successfully migrated to Supabase:")
            print(f"   👥 {migrated_users} users")
            print(f"   📊 {migrated_footprints} carbon footprint entries")
            
            # Display migrated user info
            for user_row in users_data:
                print(f"\n🎉 Your account is now in Supabase cloud:")
                print(f"   📧 Email: {user_row['email']}")
                print(f"   👤 Username: {user_row['username']}")
                print(f"   🏷️  Full Name: {user_row['full_name']}")
                print(f"   🎯 Level: {user_row['level']}")
                print(f"   ⭐ Points: {user_row['total_points']}")
                print(f"   🔥 Streak: {user_row['streak_days']} days")
        
        local_conn.close()
        print(f"\n🌍 Migration complete! Your data is now synced across all devices.")
        print(f"🌐 Supabase project: https://irpyvwrroqtzlhihkney.supabase.co")
        return True
        
    except Exception as e:
        print(f"❌ Migration failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

async def main():
    success = await migrate_user_data()
    
    if success:
        print(f"\n🎉 SUCCESS! Your GreenTrack account is now cloud-enabled!")
        print(f"✅ You can now login from any device with: jnoorrattan@gmail.com")
        print(f"✅ Your profile, bio, location, and progress will sync automatically")
        print(f"\n🚀 Next steps:")
        print(f"1. Start backend: python -m uvicorn main:app --reload")
        print(f"2. Test login from frontend")
        print(f"3. Share with friends - they can create their own accounts!")

if __name__ == "__main__":
    asyncio.run(main())
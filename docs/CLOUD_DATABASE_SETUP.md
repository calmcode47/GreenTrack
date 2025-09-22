# 🌐 Cloud Database Setup for Cross-Device Sync

This guide shows you how to set up a cloud database so your login, profile, location, bio, and all personal data syncs across any device you login from.

## 🎯 What This Achieves

- ✅ Login from any laptop/device worldwide
- ✅ Your profile, bio, location automatically loads
- ✅ Carbon footprint history follows you
- ✅ Achievements, challenges, and progress sync
- ✅ Friends can see your public data when they visit

## 🔧 Option 1: PostgreSQL on Railway (Recommended - Free)

### Step 1: Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub (free plan gives you $5/month credit)
3. Create new project → "Provision PostgreSQL"

### Step 2: Get Database URL
Railway will give you a connection string like:
```
postgresql://postgres:password@containers-us-west-123.railway.app:5432/railway
```

### Step 3: Update Environment
Create `.env` in the backend directory:

```bash
# Copy this to backend/.env
DATABASE_URL=postgresql+asyncpg://postgres:YOUR_PASSWORD@YOUR_HOST:5432/YOUR_DATABASE
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
```

## 🔧 Option 2: Supabase (Free PostgreSQL)

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create free account
3. Create new project
4. Note your database password

### Step 2: Get Connection Details
From Settings → Database:
```
Host: db.projectref.supabase.co
Database: postgres
Port: 5432
User: postgres
Password: [your-password]
```

### Step 3: Configure Backend
```bash
# backend/.env
DATABASE_URL=postgresql+asyncpg://postgres:your-password@db.projectref.supabase.co:5432/postgres
```

## 🔧 Option 3: PlanetScale (MySQL - Free)

### Step 1: Create PlanetScale Database
1. Go to [planetscale.com](https://planetscale.com)
2. Create free account
3. Create database
4. Create branch (main)
5. Get connection string

### Step 2: Install MySQL Driver
```bash
pip install aiomysql
```

### Step 3: Configure
```bash
# backend/.env
DATABASE_URL=mysql+aiomysql://username:password@host:3306/database?ssl=true
```

## 🚀 Quick Setup (Railway - Easiest)

I'll help you set up Railway in 5 minutes:

### 1. Create Railway Account
```bash
# Install Railway CLI (optional)
npm install -g @railway/cli
railway login
```

### 2. One-Click Deploy
```bash
railway add --database postgresql
```

### 3. Get Your Database URL
```bash
railway variables
# Copy the DATABASE_URL value
```

## 📝 Environment Configuration

Create `backend/.env` with your cloud database:

```env
# Cloud Database Configuration
DATABASE_URL=postgresql+asyncpg://user:password@host:port/database

# App Configuration
SECRET_KEY=your-super-secret-jwt-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=43200
FRONTEND_ORIGIN=http://localhost:3000

# Database Tuning
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
DB_POOL_RECYCLE_S=1800
DB_ECHO=0

# Optional: AI Integration
AI_PROVIDER=openai
AI_API_KEY=your-openai-api-key
```

## 🔄 Migration Script

Run this to move your current data to the cloud:

```python
# migrate_to_cloud.py
import asyncio
import sqlite3
from sqlalchemy.ext.asyncio import AsyncSession
from db import engine, init_db
from models import User
from database_service import DatabaseService

async def migrate_user_data():
    # Initialize cloud database
    await init_db(create=True)
    
    # Read from local SQLite
    local_conn = sqlite3.connect('backend/greentrack.db')
    cursor = local_conn.execute('''
        SELECT id, email, username, full_name, hashed_password, 
               total_points, level, streak_days, notifications_enabled,
               dark_mode, language, units, privacy
        FROM users
    ''')
    
    # Insert into cloud database
    async with AsyncSession(engine) as session:
        db_service = DatabaseService(session)
        
        for row in cursor.fetchall():
            user = User(
                id=row[0], email=row[1], username=row[2], full_name=row[3],
                hashed_password=row[4], total_points=row[5], level=row[6],
                streak_days=row[7], notifications_enabled=bool(row[8]),
                dark_mode=bool(row[9]), language=row[10], units=row[11],
                privacy=row[12]
            )
            session.add(user)
        
        await session.commit()
        print("✅ User data migrated to cloud!")
    
    local_conn.close()

if __name__ == "__main__":
    asyncio.run(migrate_user_data())
```

## 🌟 Enhanced User Profile Model

Your data will include:

```python
# What gets synced across devices:
- Email & Username
- Full Name & Bio
- Profile Picture/Avatar
- Location (City, Country)
- Preferences (Dark mode, Language, Units)
- Privacy Settings
- Carbon Footprint History
- Achievements & Badges
- Challenge Progress
- Community Posts & Comments
- Friend Connections
- Streak Days & Points
- Personal Goals & Targets
```

## 📱 Cross-Device Usage

Once set up:

1. **Your Laptop**: Login with jnoorrattan@gmail.com
2. **Friend's Laptop**: You login with your email
3. **Any Device**: Your complete profile loads automatically
4. **Updates Sync**: Changes save to cloud instantly

## 🔐 Security Features

- Passwords remain hashed with bcrypt
- JWT tokens expire for security
- Database connections are encrypted (SSL)
- Environment variables keep secrets safe
- CORS configured for secure access

## 🚀 Quick Start Commands

```bash
# 1. Set up cloud database (choose one method above)
# 2. Create backend/.env with DATABASE_URL
# 3. Install any new dependencies
pip install asyncpg  # for PostgreSQL
# or
pip install aiomysql  # for MySQL

# 4. Run migration (optional)
python migrate_to_cloud.py

# 5. Start backend with cloud database
cd backend
python -m uvicorn main:app --reload

# 6. Test login from any device!
```

## ❓ FAQ

**Q: Will this cost money?**
A: Free tiers available: Railway ($5/month credit), Supabase (free), PlanetScale (free)

**Q: Is my data secure?**
A: Yes! Encrypted connections, hashed passwords, same security as big apps

**Q: What if the free service shuts down?**
A: Easy to migrate - just change DATABASE_URL to another provider

**Q: Can multiple people use the same database?**
A: Yes! Each user has their own account, completely separate data

Ready to set up cloud sync? Let me know which option you prefer and I'll help configure it!
"""
Database Structure and Content Checker
"""

import sqlite3
import os

def check_database():
    db_path = 'greentrack.db'
    
    if not os.path.exists(db_path):
        print(f"❌ Database file not found: {db_path}")
        return False
    
    print(f"📁 Database file found: {db_path}")
    print(f"   Size: {os.path.getsize(db_path)} bytes")
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = cursor.fetchall()
        
        print(f"\n📋 Database Tables ({len(tables)} found):")
        for table in tables:
            print(f"  - {table[0]}")
        
        # Check users table specifically
        if ('users',) in tables:
            print(f"\n👤 Users Table Structure:")
            cursor.execute("PRAGMA table_info(users);")
            columns = cursor.fetchall()
            
            for col in columns:
                print(f"  {col[1]} ({col[2]}) {'NOT NULL' if col[3] else ''} {'PRIMARY KEY' if col[5] else ''}")
            
            # Check users count
            cursor.execute("SELECT COUNT(*) FROM users;")
            user_count = cursor.fetchone()[0]
            print(f"\n📊 Users in database: {user_count}")
            
            if user_count > 0:
                cursor.execute("SELECT email, full_name, created_at FROM users ORDER BY created_at DESC LIMIT 5;")
                recent_users = cursor.fetchall()
                print(f"\n🔍 Recent Users:")
                for i, user in enumerate(recent_users, 1):
                    print(f"  {i}. {user[0]} ({user[1]}) - {user[2]}")
        else:
            print("⚠️  Users table not found")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Database error: {e}")
        return False

if __name__ == "__main__":
    check_database()

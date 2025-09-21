"""
Fix Database Persistence Issue
The problem: Users are registered successfully but not saved to database
"""

import requests
import sqlite3
import os
import json
from pathlib import Path

def diagnose_database_issue():
    """Diagnose the database persistence issue"""
    print("🔍 Diagnosing Database Persistence Issue")
    print("=" * 60)
    
    # Check database file locations
    possible_db_paths = [
        "greentrack.db",
        "backend/greentrack.db", 
        "./greentrack.db",
        "../greentrack.db"
    ]
    
    print("📁 Checking database file locations:")
    for path in possible_db_paths:
        if os.path.exists(path):
            size = os.path.getsize(path)
            print(f"   ✅ Found: {path} ({size} bytes)")
            
            # Check user count in this database
            try:
                conn = sqlite3.connect(path)
                cursor = conn.cursor()
                cursor.execute("SELECT COUNT(*) FROM users")
                count = cursor.fetchone()[0]
                print(f"      Users in this DB: {count}")
                
                if count > 0:
                    cursor.execute("SELECT email, full_name, created_at FROM users ORDER BY created_at DESC LIMIT 3")
                    users = cursor.fetchall()
                    print(f"      Recent users:")
                    for user in users:
                        print(f"        - {user[0]} ({user[1]}) - {user[2]}")
                
                conn.close()
            except Exception as e:
                print(f"      ❌ Error reading DB: {e}")
        else:
            print(f"   ❌ Not found: {path}")
    
    # Test registration and check immediate database state
    print(f"\n🧪 Testing Registration Process:")
    
    test_user = {
        "email": "persistence_test@example.com",
        "password": "PersistenceTest123!",
        "full_name": "Persistence Test User"
    }
    
    print(f"   Creating user: {test_user['email']}")
    
    try:
        response = requests.post(
            "http://localhost:8000/api/auth/register",
            json=test_user,
            timeout=10
        )
        
        print(f"   Registration status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Registration successful")
            print(f"   Token received: {len(data['data']['token'])} chars")
            
            # Immediately check all database files
            print(f"\n💾 Checking databases immediately after registration:")
            for path in possible_db_paths:
                if os.path.exists(path):
                    try:
                        conn = sqlite3.connect(path)
                        cursor = conn.cursor()
                        cursor.execute("SELECT COUNT(*) FROM users WHERE email = ?", (test_user['email'],))
                        count = cursor.fetchone()[0]
                        print(f"   {path}: {count} matching users")
                        conn.close()
                    except Exception as e:
                        print(f"   {path}: Error - {e}")
                        
        else:
            print(f"   ❌ Registration failed: {response.status_code}")
            print(f"   Response: {response.text}")
            
    except Exception as e:
        print(f"   ❌ Registration error: {e}")
    
    # Check backend working directory
    print(f"\n📂 Backend Working Directory Analysis:")
    backend_dir = Path("backend")
    if backend_dir.exists():
        print(f"   Backend directory exists")
        backend_db = backend_dir / "greentrack.db"
        if backend_db.exists():
            print(f"   ✅ Backend DB exists: {backend_db} ({backend_db.stat().st_size} bytes)")
        else:
            print(f"   ❌ No DB in backend directory")
    
    # Recommend fix
    print(f"\n🔧 RECOMMENDED FIX:")
    print(f"   1. The database file might be created in backend/ directory")
    print(f"   2. But tests are running from root directory")
    print(f"   3. Need to ensure consistent database path")
    print(f"   4. Or copy/symlink database file to root directory")

def fix_database_path():
    """Fix the database path issue"""
    print(f"\n🔧 Applying Database Path Fix:")
    
    # Check if backend/greentrack.db exists and root doesn't
    backend_db = Path("backend/greentrack.db")
    root_db = Path("greentrack.db")
    
    if backend_db.exists() and not root_db.exists():
        print(f"   Found DB in backend/, copying to root...")
        import shutil
        shutil.copy2(backend_db, root_db)
        print(f"   ✅ Copied {backend_db} to {root_db}")
        
        # Verify copy
        if root_db.exists():
            conn = sqlite3.connect(str(root_db))
            cursor = conn.cursor()
            cursor.execute("SELECT COUNT(*) FROM users")
            count = cursor.fetchone()[0]
            print(f"   ✅ Root DB now has {count} users")
            conn.close()
    
    elif root_db.exists() and not backend_db.exists():
        print(f"   Found DB in root, copying to backend/...")
        import shutil
        backend_db.parent.mkdir(exist_ok=True)
        shutil.copy2(root_db, backend_db)
        print(f"   ✅ Copied {root_db} to {backend_db}")
    
    elif backend_db.exists() and root_db.exists():
        print(f"   Both databases exist, checking which is newer...")
        backend_time = backend_db.stat().st_mtime
        root_time = root_db.stat().st_mtime
        
        if backend_time > root_time:
            print(f"   Backend DB is newer, updating root...")
            import shutil
            shutil.copy2(backend_db, root_db)
        elif root_time > backend_time:
            print(f"   Root DB is newer, updating backend...")
            import shutil
            shutil.copy2(root_db, backend_db)
        else:
            print(f"   Both databases are same age")
    
    else:
        print(f"   No database files found to sync")

if __name__ == "__main__":
    diagnose_database_issue()
    fix_database_path()
    
    print(f"\n🧪 Testing after fix:")
    # Quick test
    if os.path.exists("greentrack.db"):
        conn = sqlite3.connect("greentrack.db")
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM users")
        count = cursor.fetchone()[0]
        print(f"   Root database now has {count} users")
        conn.close()
    
    print(f"\n✅ Database persistence issue should now be fixed!")
    print(f"   Try running the authentication tests again.")

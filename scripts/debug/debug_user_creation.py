"""
Debug User Creation Process
"""

import requests
import json

def test_user_creation_debug():
    """Debug the user creation process step by step"""
    print("🔍 Debugging User Creation Process")
    print("=" * 50)
    
    # Test user data
    test_user = {
        "email": "debug_test@example.com",
        "password": "DebugPassword123!",
        "full_name": "Debug Test User"
    }
    
    print(f"👤 Test User: {test_user['email']}")
    
    # Step 1: Test the registration endpoint with detailed logging
    print(f"\n📝 Testing Registration Endpoint...")
    
    try:
        response = requests.post(
            "http://localhost:8000/api/auth/register",
            json=test_user,
            timeout=15
        )
        
        print(f"   Status Code: {response.status_code}")
        print(f"   Response Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            response_data = response.json()
            print(f"   Response Data: {json.dumps(response_data, indent=2)}")
            
            # Check if user was actually created
            if "data" in response_data:
                print("✅ Registration response looks good")
                
                # Now check database immediately
                print(f"\n💾 Checking Database Immediately After Registration...")
                import sqlite3
                import time
                
                # Wait a moment for any async operations
                time.sleep(1)
                
                conn = sqlite3.connect('greentrack.db')
                cursor = conn.cursor()
                
                # Check for the user
                cursor.execute("SELECT * FROM users WHERE email = ?", (test_user['email'],))
                user_record = cursor.fetchone()
                
                if user_record:
                    print("✅ User found in database!")
                    
                    # Get column names
                    cursor.execute("PRAGMA table_info(users);")
                    columns = [col[1] for col in cursor.fetchall()]
                    
                    user_dict = dict(zip(columns, user_record))
                    print(f"   User ID: {user_dict.get('id')}")
                    print(f"   Email: {user_dict.get('email')}")
                    print(f"   Full Name: {user_dict.get('full_name')}")
                    print(f"   Created At: {user_dict.get('created_at')}")
                    print(f"   Is Active: {user_dict.get('is_active')}")
                    
                else:
                    print("❌ User NOT found in database")
                    
                    # Check if there are any users at all
                    cursor.execute("SELECT COUNT(*) FROM users;")
                    total_users = cursor.fetchone()[0]
                    print(f"   Total users in database: {total_users}")
                    
                    if total_users > 0:
                        cursor.execute("SELECT email, full_name FROM users LIMIT 3;")
                        existing_users = cursor.fetchall()
                        print(f"   Existing users:")
                        for user in existing_users:
                            print(f"     - {user[0]} ({user[1]})")
                
                conn.close()
                
            else:
                print("❌ No 'data' field in response")
                
        else:
            print(f"❌ Registration failed with status {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error Response: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Raw Response: {response.text}")
                
    except Exception as e:
        print(f"❌ Request failed: {e}")
        import traceback
        traceback.print_exc()

def test_direct_database_insert():
    """Test direct database insertion to verify database is working"""
    print(f"\n🔧 Testing Direct Database Insert...")
    
    try:
        import sqlite3
        from datetime import datetime
        import uuid
        
        conn = sqlite3.connect('greentrack.db')
        cursor = conn.cursor()
        
        # Try to insert a user directly
        test_user_id = str(uuid.uuid4())
        test_email = "direct_test@example.com"
        test_username = "direct_test"
        test_full_name = "Direct Test User"
        test_password_hash = "$2b$12$test_hash_here"
        current_time = datetime.now().isoformat()
        
        insert_sql = """
        INSERT INTO users (
            id, email, username, full_name, hashed_password,
            notifications_enabled, dark_mode, language, units, privacy,
            total_points, level, streak_days, is_active, is_verified,
            created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """
        
        cursor.execute(insert_sql, (
            test_user_id, test_email, test_username, test_full_name, test_password_hash,
            True, False, "en", "metric", "public",
            0, "Beginner", 0, True, False,
            current_time, current_time
        ))
        
        conn.commit()
        print("✅ Direct database insert successful")
        
        # Verify the insert
        cursor.execute("SELECT email, full_name, created_at FROM users WHERE email = ?", (test_email,))
        inserted_user = cursor.fetchone()
        
        if inserted_user:
            print(f"✅ Verified: {inserted_user[0]} - {inserted_user[1]} - {inserted_user[2]}")
        else:
            print("❌ Direct insert verification failed")
            
        conn.close()
        
    except Exception as e:
        print(f"❌ Direct database insert failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_user_creation_debug()
    test_direct_database_insert()
    
    # Final database check
    print(f"\n📊 Final Database Check...")
    import sqlite3
    conn = sqlite3.connect('greentrack.db')
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM users;")
    total_users = cursor.fetchone()[0]
    print(f"   Total users now: {total_users}")
    
    if total_users > 0:
        cursor.execute("SELECT email, full_name, created_at FROM users ORDER BY created_at DESC LIMIT 3;")
        recent_users = cursor.fetchall()
        print(f"   Recent users:")
        for user in recent_users:
            print(f"     - {user[0]} ({user[1]}) - {user[2]}")
    
    conn.close()

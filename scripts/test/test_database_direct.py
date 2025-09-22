#!/usr/bin/env python3
"""
Direct Database Testing
Check what's actually happening in the database during user operations
"""

import sqlite3
import os
import requests
import json
import time

def find_database():
    """Find the database file"""
    possible_paths = [
        "d:/GreenTrack-Hackathon-1/backend/greentrack.db",
        "d:/GreenTrack-Hackathon-1/greentrack.db"
    ]
    
    for path in possible_paths:
        if os.path.exists(path):
            return path
    return None

def check_database_structure():
    """Check database tables and structure"""
    print("🔍 Checking Database Structure...")
    
    db_path = find_database()
    if not db_path:
        print("   ❌ Database file not found")
        return False
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Get all tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = [row[0] for row in cursor.fetchall()]
        
        print(f"   📊 Found {len(tables)} tables:")
        for table in tables:
            print(f"      - {table}")
        
        # Check users table structure
        if 'users' in tables:
            cursor.execute("PRAGMA table_info(users);")
            user_columns = cursor.fetchall()
            print(f"\n   👤 Users table structure:")
            for col in user_columns:
                print(f"      - {col[1]} ({col[2]})")
        
        # Check carbon_footprints table structure
        if 'carbon_footprints' in tables:
            cursor.execute("PRAGMA table_info(carbon_footprints);")
            footprint_columns = cursor.fetchall()
            print(f"\n   🌱 Carbon footprints table structure:")
            for col in footprint_columns:
                print(f"      - {col[1]} ({col[2]})")
        
        # Count records
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        print(f"\n   📊 Current data:")
        print(f"      Users: {user_count}")
        
        cursor.execute("SELECT COUNT(*) FROM carbon_footprints")
        footprint_count = cursor.fetchone()[0]
        print(f"      Footprints: {footprint_count}")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"   ❌ Database check failed: {str(e)}")
        return False

def test_simple_user_creation():
    """Test creating a user and checking if it appears in database"""
    print("\n🧪 Testing Simple User Creation...")
    
    backend_url = "http://localhost:8000"
    test_user = {
        "email": f"dbtest_{int(time.time())}@test.com",
        "password": "TestPass123!",
        "full_name": "Database Test User"
    }
    
    try:
        # Register user
        response = requests.post(
            f"{backend_url}/api/auth/register",
            json=test_user,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"   Registration status: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            print("   ✅ User registered successfully")
            print(f"   Response keys: {list(data.keys())}")
            
            # Check database immediately
            db_path = find_database()
            if db_path:
                conn = sqlite3.connect(db_path)
                cursor = conn.cursor()
                
                cursor.execute("SELECT id, email, full_name, created_at FROM users WHERE email = ?", 
                              (test_user["email"],))
                user_record = cursor.fetchone()
                
                if user_record:
                    print("   ✅ User found in database:")
                    print(f"      ID: {user_record[0]}")
                    print(f"      Email: {user_record[1]}")
                    print(f"      Name: {user_record[2]}")
                    print(f"      Created: {user_record[3]}")
                    
                    # Clean up
                    cursor.execute("DELETE FROM users WHERE id = ?", (user_record[0],))
                    conn.commit()
                    print("   🧹 Test user cleaned up")
                    
                else:
                    print("   ❌ User NOT found in database")
                
                conn.close()
            
        else:
            print(f"   ❌ Registration failed: {response.text}")
            
    except Exception as e:
        print(f"   ❌ Test failed: {str(e)}")

def test_footprint_api_directly():
    """Test the footprint API endpoint directly"""
    print("\n🌱 Testing Footprint API Directly...")
    
    backend_url = "http://localhost:8000"
    
    # First create and login a user
    test_user = {
        "email": f"footprinttest_{int(time.time())}@test.com",
        "password": "TestPass123!",
        "full_name": "Footprint Test User"
    }
    
    try:
        # Register
        response = requests.post(
            f"{backend_url}/api/auth/register",
            json=test_user,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code != 201:
            print(f"   ❌ Registration failed: {response.status_code}")
            return
        
        data = response.json()
        token = data["data"]["access_token"]
        print("   ✅ User registered and token obtained")
        
        # Submit footprint data
        footprint_data = {
            "transportation": {
                "car_km": 30.0,
                "bus_km": 10.0,
                "train_km": 5.0,
                "flight_km": 0.0
            },
            "energy": {
                "electricity_kwh": 100.0,
                "gas_kwh": 50.0
            },
            "consumption": {
                "meat_meals": 3,
                "dairy_servings": 5,
                "local_food_percentage": 60.0
            },
            "date": "2025-01-20T10:00:00Z"
        }
        
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        response = requests.post(
            f"{backend_url}/api/footprint",
            json=footprint_data,
            headers=headers
        )
        
        print(f"   Footprint submission status: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            print("   ✅ Footprint submitted successfully")
            print(f"   Response keys: {list(data.keys())}")
            if "data" in data:
                print(f"   Data keys: {list(data['data'].keys())}")
                print(f"   Total CO2: {data['data'].get('total_co2', 'Not found')}")
        else:
            print(f"   ❌ Footprint submission failed")
            print(f"   Response: {response.text}")
        
        # Check database for footprint record
        db_path = find_database()
        if db_path:
            conn = sqlite3.connect(db_path)
            cursor = conn.cursor()
            
            # Find user ID
            cursor.execute("SELECT id FROM users WHERE email = ?", (test_user["email"],))
            user_record = cursor.fetchone()
            
            if user_record:
                user_id = user_record[0]
                print(f"   User ID: {user_id}")
                
                # Check for footprint records
                cursor.execute("SELECT * FROM carbon_footprints WHERE user_id = ?", (user_id,))
                footprint_records = cursor.fetchall()
                
                print(f"   Found {len(footprint_records)} footprint records")
                
                if footprint_records:
                    for record in footprint_records:
                        print(f"   Record: {record}")
                
                # Clean up
                cursor.execute("DELETE FROM carbon_footprints WHERE user_id = ?", (user_id,))
                cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
                conn.commit()
                print("   🧹 Test data cleaned up")
            
            conn.close()
        
    except Exception as e:
        print(f"   ❌ Footprint test failed: {str(e)}")

def main():
    print("🔍 Direct Database Testing for GreenTrack")
    print("=" * 50)
    print("This will check what's actually happening in the database")
    print()
    
    # Check database structure
    if not check_database_structure():
        print("❌ Cannot proceed - database issues")
        return
    
    # Test simple user creation
    test_simple_user_creation()
    
    # Test footprint API
    test_footprint_api_directly()
    
    print("\n✅ Direct database testing complete!")

if __name__ == "__main__":
    main()

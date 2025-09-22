#!/usr/bin/env python3
"""
Data Persistence Testing for GreenTrack
Tests if user data gets saved during login/signup and remains available for future use
"""

import requests
import sqlite3
import json
import time
import os
from datetime import datetime

class DataPersistenceTest:
    def __init__(self):
        self.backend_url = "http://localhost:8000"
        self.db_path = self.find_database()
        self.test_user = {
            "email": f"persistence_test_{int(time.time())}@greentrack.com",
            "password": "TestPersistence123!",
            "full_name": "Data Persistence Test User"
        }
        self.auth_token = None
        self.user_id = None
    
    def find_database(self):
        """Find the database file"""
        possible_paths = [
            "d:/GreenTrack-Hackathon-1/backend/greentrack.db",
            "d:/GreenTrack-Hackathon-1/greentrack.db"
        ]
        
        for path in possible_paths:
            if os.path.exists(path):
                return path
        return None
    
    def check_database_before_test(self):
        """Check database state before testing"""
        print("🗄️  Checking Database State Before Test...")
        
        if not self.db_path:
            print("   ❌ Database file not found")
            return False
        
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Count existing users
            cursor.execute("SELECT COUNT(*) FROM users")
            user_count = cursor.fetchone()[0]
            print(f"   📊 Existing users in database: {user_count}")
            
            # Count existing footprint records
            cursor.execute("SELECT COUNT(*) FROM carbon_footprints")
            footprint_count = cursor.fetchone()[0]
            print(f"   📊 Existing footprint records: {footprint_count}")
            
            conn.close()
            return True
            
        except Exception as e:
            print(f"   ❌ Database check failed: {str(e)}")
            return False
    
    def test_user_registration_persistence(self):
        """Test if user registration data persists in database"""
        print("\n1️⃣ Testing User Registration Data Persistence...")
        
        try:
            # Register new user
            response = requests.post(
                f"{self.backend_url}/api/auth/register",
                json=self.test_user,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code != 201:
                print(f"   ❌ Registration failed: {response.status_code}")
                print(f"   Response: {response.text}")
                return False
            
            data = response.json()
            self.auth_token = data["data"]["access_token"]
            print("   ✅ User registered successfully")
            
            # Check if user exists in database
            if not self.db_path:
                print("   ❌ Cannot verify database - file not found")
                return False
            
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute("SELECT id, email, full_name, created_at FROM users WHERE email = ?", 
                          (self.test_user["email"],))
            user_record = cursor.fetchone()
            
            if user_record:
                self.user_id = user_record[0]
                print("   ✅ User data found in database")
                print(f"      User ID: {user_record[0]}")
                print(f"      Email: {user_record[1]}")
                print(f"      Full Name: {user_record[2]}")
                print(f"      Created At: {user_record[3]}")
                conn.close()
                return True
            else:
                print("   ❌ User data NOT found in database")
                conn.close()
                return False
                
        except Exception as e:
            print(f"   ❌ Registration test failed: {str(e)}")
            return False
    
    def test_login_with_persisted_data(self):
        """Test if we can login with the persisted user data"""
        print("\n2️⃣ Testing Login with Persisted Data...")
        
        try:
            # Clear token to simulate fresh login
            self.auth_token = None
            
            # Attempt login
            login_data = {
                "email": self.test_user["email"],
                "password": self.test_user["password"]
            }
            
            response = requests.post(
                f"{self.backend_url}/api/auth/login",
                json=login_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code != 200:
                print(f"   ❌ Login failed: {response.status_code}")
                print(f"   Response: {response.text}")
                return False
            
            data = response.json()
            self.auth_token = data["data"]["access_token"]
            print("   ✅ Login successful with persisted user data")
            print(f"   Token received: {self.auth_token[:30]}...")
            return True
            
        except Exception as e:
            print(f"   ❌ Login test failed: {str(e)}")
            return False
    
    def test_user_profile_retrieval(self):
        """Test if user profile can be retrieved from persisted data"""
        print("\n3️⃣ Testing User Profile Retrieval...")
        
        if not self.auth_token:
            print("   ❌ No auth token available")
            return False
        
        try:
            headers = {
                "Authorization": f"Bearer {self.auth_token}",
                "Content-Type": "application/json"
            }
            
            response = requests.get(
                f"{self.backend_url}/api/auth/me",
                headers=headers
            )
            
            if response.status_code != 200:
                print(f"   ❌ Profile retrieval failed: {response.status_code}")
                return False
            
            data = response.json()
            user_data = data["data"]["user"]
            
            print("   ✅ User profile retrieved successfully")
            print(f"      Email: {user_data.get('email', 'Not found')}")
            print(f"      Name: {user_data.get('name', 'Not found')}")
            print(f"      ID: {user_data.get('id', 'Not found')}")
            
            # Verify it matches our test user
            if user_data.get('email') == self.test_user['email']:
                print("   ✅ Profile data matches registered user")
                return True
            else:
                print("   ❌ Profile data doesn't match registered user")
                return False
                
        except Exception as e:
            print(f"   ❌ Profile retrieval test failed: {str(e)}")
            return False
    
    def test_carbon_footprint_data_persistence(self):
        """Test if carbon footprint data gets saved and persists"""
        print("\n4️⃣ Testing Carbon Footprint Data Persistence...")
        
        if not self.auth_token:
            print("   ❌ No auth token available")
            return False
        
        try:
            # Submit carbon footprint data
            footprint_data = {
                "transportation": {
                    "car_km": 45.5,
                    "bus_km": 15.0,
                    "train_km": 8.0,
                    "flight_km": 0.0
                },
                "energy": {
                    "electricity_kwh": 180.0,
                    "gas_kwh": 90.0
                },
                "consumption": {
                    "meat_meals": 4,
                    "dairy_servings": 8,
                    "local_food_percentage": 75.0
                },
                "date": datetime.now().isoformat()
            }
            
            headers = {
                "Authorization": f"Bearer {self.auth_token}",
                "Content-Type": "application/json"
            }
            
            response = requests.post(
                f"{self.backend_url}/api/footprint",
                json=footprint_data,
                headers=headers
            )
            
            if response.status_code != 201:
                print(f"   ❌ Footprint submission failed: {response.status_code}")
                print(f"   Response: {response.text}")
                return False
            
            data = response.json()
            total_co2 = data["data"]["total_co2"]
            print(f"   ✅ Footprint data submitted successfully")
            print(f"      Total CO2: {total_co2} kg")
            
            # Check if data exists in database
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT id, user_id, total_co2, transportation_co2, energy_co2, created_at 
                FROM carbon_footprints 
                WHERE user_id = ? 
                ORDER BY created_at DESC 
                LIMIT 1
            """, (self.user_id,))
            
            footprint_record = cursor.fetchone()
            
            if footprint_record:
                print("   ✅ Footprint data found in database")
                print(f"      Record ID: {footprint_record[0]}")
                print(f"      User ID: {footprint_record[1]}")
                print(f"      Total CO2: {footprint_record[2]} kg")
                print(f"      Transportation CO2: {footprint_record[3]} kg")
                print(f"      Energy CO2: {footprint_record[4]} kg")
                print(f"      Created At: {footprint_record[5]}")
                conn.close()
                return True
            else:
                print("   ❌ Footprint data NOT found in database")
                conn.close()
                return False
                
        except Exception as e:
            print(f"   ❌ Footprint data test failed: {str(e)}")
            return False
    
    def test_data_retrieval_after_new_login(self):
        """Test if data can be retrieved after a fresh login session"""
        print("\n5️⃣ Testing Data Retrieval After Fresh Login...")
        
        try:
            # Clear token to simulate new session
            self.auth_token = None
            
            # Login again
            login_data = {
                "email": self.test_user["email"],
                "password": self.test_user["password"]
            }
            
            response = requests.post(
                f"{self.backend_url}/api/auth/login",
                json=login_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code != 200:
                print(f"   ❌ Fresh login failed: {response.status_code}")
                return False
            
            data = response.json()
            self.auth_token = data["data"]["access_token"]
            print("   ✅ Fresh login successful")
            
            # Try to retrieve footprint history
            headers = {
                "Authorization": f"Bearer {self.auth_token}",
                "Content-Type": "application/json"
            }
            
            response = requests.get(
                f"{self.backend_url}/api/footprint?page=1&limit=10",
                headers=headers
            )
            
            if response.status_code != 200:
                print(f"   ❌ History retrieval failed: {response.status_code}")
                return False
            
            data = response.json()
            entries = data["data"]["entries"]
            
            if len(entries) > 0:
                print(f"   ✅ Retrieved {len(entries)} footprint entries")
                latest_entry = entries[0]
                print(f"      Latest entry CO2: {latest_entry.get('total_co2', 'Unknown')} kg")
                print(f"      Entry date: {latest_entry.get('date', 'Unknown')}")
                return True
            else:
                print("   ❌ No footprint entries found")
                return False
                
        except Exception as e:
            print(f"   ❌ Fresh login data retrieval test failed: {str(e)}")
            return False
    
    def test_long_term_persistence(self):
        """Test if data persists across time (simulate app restart)"""
        print("\n6️⃣ Testing Long-term Data Persistence...")
        
        try:
            # Simulate time passing and app restart by clearing all session data
            self.auth_token = None
            
            # Check if user still exists in database
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute("SELECT id, email, full_name FROM users WHERE email = ?", 
                          (self.test_user["email"],))
            user_record = cursor.fetchone()
            
            if not user_record:
                print("   ❌ User data lost from database")
                conn.close()
                return False
            
            print("   ✅ User data still exists in database")
            
            # Check if footprint data still exists
            cursor.execute("SELECT COUNT(*) FROM carbon_footprints WHERE user_id = ?", 
                          (user_record[0],))
            footprint_count = cursor.fetchone()[0]
            
            if footprint_count > 0:
                print(f"   ✅ {footprint_count} footprint records still exist")
                conn.close()
                return True
            else:
                print("   ❌ Footprint data lost from database")
                conn.close()
                return False
                
        except Exception as e:
            print(f"   ❌ Long-term persistence test failed: {str(e)}")
            return False
    
    def cleanup_test_data(self):
        """Clean up test data"""
        print("\n🧹 Cleaning up test data...")
        
        try:
            if self.db_path and self.user_id:
                conn = sqlite3.connect(self.db_path)
                cursor = conn.cursor()
                
                # Delete footprint records
                cursor.execute("DELETE FROM carbon_footprints WHERE user_id = ?", (self.user_id,))
                deleted_footprints = cursor.rowcount
                
                # Delete user
                cursor.execute("DELETE FROM users WHERE id = ?", (self.user_id,))
                deleted_users = cursor.rowcount
                
                conn.commit()
                conn.close()
                
                print(f"   🗑️  Deleted {deleted_users} user record")
                print(f"   🗑️  Deleted {deleted_footprints} footprint records")
                
        except Exception as e:
            print(f"   ⚠️  Cleanup failed: {str(e)}")
    
    def run_all_tests(self):
        """Run all data persistence tests"""
        print("🚀 Testing Data Persistence in GreenTrack")
        print("=" * 60)
        print("This will test if user data gets saved during login/signup")
        print("and remains available for future use.")
        print()
        
        # Check initial database state
        if not self.check_database_before_test():
            print("❌ Cannot proceed - database issues detected")
            return
        
        tests = [
            ("User Registration Persistence", self.test_user_registration_persistence),
            ("Login with Persisted Data", self.test_login_with_persisted_data),
            ("User Profile Retrieval", self.test_user_profile_retrieval),
            ("Carbon Footprint Data Persistence", self.test_carbon_footprint_data_persistence),
            ("Data Retrieval After Fresh Login", self.test_data_retrieval_after_new_login),
            ("Long-term Data Persistence", self.test_long_term_persistence),
        ]
        
        results = []
        for test_name, test_func in tests:
            try:
                result = test_func()
                results.append((test_name, result))
                
                # If a critical test fails, we might want to continue to see the full picture
                if not result:
                    print(f"   ⚠️  {test_name} failed, but continuing with remaining tests...")
                    
            except Exception as e:
                print(f"   ❌ {test_name} crashed: {str(e)}")
                results.append((test_name, False))
        
        # Summary
        print("\n" + "=" * 60)
        print("📋 DATA PERSISTENCE TEST RESULTS")
        print("=" * 60)
        
        passed = 0
        for test_name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} {test_name}")
            if result:
                passed += 1
        
        print(f"\n🎯 Overall: {passed}/{len(results)} tests passed")
        
        if passed == len(results):
            print("\n🎉 EXCELLENT! Data persistence is working perfectly!")
            print("✨ Key findings:")
            print("   • User registration data is saved to database")
            print("   • Login works with persisted user credentials")
            print("   • User profiles are retrievable across sessions")
            print("   • Carbon footprint data persists in database")
            print("   • Data remains available after fresh logins")
            print("   • Long-term data persistence is working")
            print("\n✅ CONCLUSION: All user data gets saved during login/signup")
            print("   and will be available for future use!")
        else:
            print(f"\n⚠️  Some persistence issues detected ({len(results)-passed} failures)")
            print("Check the specific test results above for details.")
        
        # Cleanup
        self.cleanup_test_data()

if __name__ == "__main__":
    tester = DataPersistenceTest()
    tester.run_all_tests()

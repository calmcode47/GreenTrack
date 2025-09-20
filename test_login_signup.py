#!/usr/bin/env python3
"""
Login and Signup Testing
Comprehensive test of the authentication functionality
"""

import requests
import json
import time
import sqlite3
import os

class LoginSignupTester:
    def __init__(self):
        self.backend_url = "http://localhost:8000"
        self.db_path = self.find_database()
        self.test_users = []
        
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
    
    def test_signup_functionality(self):
        """Test user signup functionality"""
        print("📝 Testing Signup Functionality...")
        
        # Create unique test user
        timestamp = int(time.time())
        test_user = {
            "email": f"signup_test_{timestamp}@greentrack.com",
            "password": "SignupTest123!",
            "full_name": "Signup Test User"
        }
        
        self.test_users.append(test_user)
        
        try:
            print(f"   👤 Testing signup for: {test_user['email']}")
            
            # Test signup request
            response = requests.post(
                f"{self.backend_url}/api/auth/register",
                json=test_user,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            print(f"   📊 Response Status: {response.status_code}")
            
            if response.status_code in [200, 201]:
                data = response.json()
                print("   ✅ Signup successful!")
                
                # Check response structure
                print(f"   📋 Response keys: {list(data.keys())}")
                
                if "data" in data:
                    data_keys = list(data["data"].keys())
                    print(f"   📋 Data keys: {data_keys}")
                    
                    # Check for token
                    if "token" in data["data"]:
                        token = data["data"]["token"]
                        print(f"   🔑 Token received: {token[:30]}...")
                        
                        # Check for user info
                        if "user" in data["data"]:
                            user_info = data["data"]["user"]
                            print(f"   👤 User info received:")
                            print(f"      Name: {user_info.get('name', 'Not found')}")
                            print(f"      Email: {user_info.get('email', 'Not found')}")
                            print(f"      ID: {user_info.get('id', 'Not found')}")
                        
                        # Verify user in database
                        if self.db_path:
                            conn = sqlite3.connect(self.db_path)
                            cursor = conn.cursor()
                            
                            cursor.execute("SELECT id, email, full_name FROM users WHERE email = ?", 
                                          (test_user["email"],))
                            user_record = cursor.fetchone()
                            
                            if user_record:
                                print("   ✅ User saved to database:")
                                print(f"      DB ID: {user_record[0]}")
                                print(f"      DB Email: {user_record[1]}")
                                print(f"      DB Name: {user_record[2]}")
                            else:
                                print("   ❌ User NOT found in database")
                            
                            conn.close()
                        
                        return True, token
                    else:
                        print("   ❌ No token in response")
                        print(f"   Full response: {json.dumps(data, indent=2)}")
                        return False, None
                else:
                    print("   ❌ No 'data' field in response")
                    print(f"   Full response: {json.dumps(data, indent=2)}")
                    return False, None
            else:
                print(f"   ❌ Signup failed!")
                print(f"   Response: {response.text}")
                return False, None
                
        except Exception as e:
            print(f"   ❌ Signup test error: {str(e)}")
            return False, None
    
    def test_login_functionality(self, user_credentials):
        """Test user login functionality"""
        print("\n🔐 Testing Login Functionality...")
        
        try:
            print(f"   👤 Testing login for: {user_credentials['email']}")
            
            login_data = {
                "email": user_credentials["email"],
                "password": user_credentials["password"]
            }
            
            # Test login request
            response = requests.post(
                f"{self.backend_url}/api/auth/login",
                json=login_data,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            print(f"   📊 Response Status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print("   ✅ Login successful!")
                
                # Check response structure
                print(f"   📋 Response keys: {list(data.keys())}")
                
                if "data" in data:
                    data_keys = list(data["data"].keys())
                    print(f"   📋 Data keys: {data_keys}")
                    
                    # Check for token
                    if "token" in data["data"]:
                        token = data["data"]["token"]
                        print(f"   🔑 Token received: {token[:30]}...")
                        
                        # Check for user info
                        if "user" in data["data"]:
                            user_info = data["data"]["user"]
                            print(f"   👤 User info received:")
                            print(f"      Name: {user_info.get('name', 'Not found')}")
                            print(f"      Email: {user_info.get('email', 'Not found')}")
                            print(f"      ID: {user_info.get('id', 'Not found')}")
                        
                        return True, token
                    else:
                        print("   ❌ No token in response")
                        return False, None
                else:
                    print("   ❌ No 'data' field in response")
                    return False, None
            else:
                print(f"   ❌ Login failed!")
                print(f"   Response: {response.text}")
                return False, None
                
        except Exception as e:
            print(f"   ❌ Login test error: {str(e)}")
            return False, None
    
    def test_protected_endpoint(self, token):
        """Test accessing protected endpoint with token"""
        print("\n🛡️  Testing Protected Endpoint Access...")
        
        try:
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            
            response = requests.get(
                f"{self.backend_url}/api/auth/me",
                headers=headers,
                timeout=10
            )
            
            print(f"   📊 Response Status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print("   ✅ Protected endpoint accessible!")
                
                if "data" in data and "user" in data["data"]:
                    user_info = data["data"]["user"]
                    print(f"   👤 Profile data:")
                    print(f"      Name: {user_info.get('name', 'Not found')}")
                    print(f"      Email: {user_info.get('email', 'Not found')}")
                    print(f"      Points: {user_info.get('totalPoints', 'Not found')}")
                    print(f"      Level: {user_info.get('level', 'Not found')}")
                    return True
                else:
                    print("   ❌ Invalid response structure")
                    return False
            else:
                print(f"   ❌ Protected endpoint failed!")
                print(f"   Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"   ❌ Protected endpoint test error: {str(e)}")
            return False
    
    def test_invalid_login(self):
        """Test login with invalid credentials"""
        print("\n❌ Testing Invalid Login...")
        
        invalid_credentials = {
            "email": "nonexistent@test.com",
            "password": "wrongpassword"
        }
        
        try:
            response = requests.post(
                f"{self.backend_url}/api/auth/login",
                json=invalid_credentials,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            print(f"   📊 Response Status: {response.status_code}")
            
            if response.status_code == 401:
                print("   ✅ Invalid login correctly rejected!")
                return True
            else:
                print(f"   ❌ Unexpected response for invalid login: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"   ❌ Invalid login test error: {str(e)}")
            return False
    
    def test_duplicate_signup(self, existing_user):
        """Test signup with existing email"""
        print("\n🔄 Testing Duplicate Signup...")
        
        try:
            response = requests.post(
                f"{self.backend_url}/api/auth/register",
                json=existing_user,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            print(f"   📊 Response Status: {response.status_code}")
            
            if response.status_code == 400:
                print("   ✅ Duplicate signup correctly rejected!")
                return True
            else:
                print(f"   ❌ Unexpected response for duplicate signup: {response.status_code}")
                print(f"   Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"   ❌ Duplicate signup test error: {str(e)}")
            return False
    
    def cleanup_test_users(self):
        """Clean up test users from database"""
        print("\n🧹 Cleaning up test users...")
        
        if not self.db_path:
            print("   ⚠️  No database path available for cleanup")
            return
        
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cleaned_count = 0
            for user in self.test_users:
                cursor.execute("SELECT id FROM users WHERE email = ?", (user["email"],))
                user_record = cursor.fetchone()
                
                if user_record:
                    user_id = user_record[0]
                    
                    # Delete user's footprint data first
                    cursor.execute("DELETE FROM carbon_footprints WHERE user_id = ?", (user_id,))
                    
                    # Delete user
                    cursor.execute("DELETE FROM users WHERE id = ?", (user_id,))
                    cleaned_count += 1
            
            conn.commit()
            conn.close()
            
            print(f"   🗑️  Cleaned up {cleaned_count} test users")
            
        except Exception as e:
            print(f"   ⚠️  Cleanup error: {str(e)}")
    
    def run_all_tests(self):
        """Run all login and signup tests"""
        print("🚀 TESTING LOGIN AND SIGNUP FUNCTIONALITY")
        print("=" * 60)
        print("This will test user registration, login, and authentication")
        print()
        
        results = []
        signup_token = None
        test_user = None
        
        # Test 1: Signup
        signup_success, signup_token = self.test_signup_functionality()
        results.append(("User Signup", signup_success))
        
        if signup_success and self.test_users:
            test_user = self.test_users[0]
            
            # Test 2: Login with signup credentials
            login_success, login_token = self.test_login_functionality(test_user)
            results.append(("User Login", login_success))
            
            # Test 3: Protected endpoint access
            if login_success and login_token:
                protected_success = self.test_protected_endpoint(login_token)
                results.append(("Protected Endpoint Access", protected_success))
            else:
                results.append(("Protected Endpoint Access", False))
        else:
            results.append(("User Login", False))
            results.append(("Protected Endpoint Access", False))
        
        # Test 4: Invalid login
        invalid_login_success = self.test_invalid_login()
        results.append(("Invalid Login Rejection", invalid_login_success))
        
        # Test 5: Duplicate signup
        if test_user:
            duplicate_signup_success = self.test_duplicate_signup(test_user)
            results.append(("Duplicate Signup Rejection", duplicate_signup_success))
        else:
            results.append(("Duplicate Signup Rejection", False))
        
        # Summary
        print("\n" + "=" * 60)
        print("📋 LOGIN & SIGNUP TEST RESULTS")
        print("=" * 60)
        
        passed = 0
        for test_name, success in results:
            status = "✅ PASS" if success else "❌ FAIL"
            print(f"{status} {test_name}")
            if success:
                passed += 1
        
        print(f"\n🎯 Overall Score: {passed}/{len(results)} tests passed")
        
        if passed == len(results):
            print("\n🎉 EXCELLENT! Login and Signup are working perfectly!")
            print("✨ Key findings:")
            print("   • User registration works correctly")
            print("   • User login works with saved credentials")
            print("   • JWT tokens are properly generated and validated")
            print("   • Protected endpoints work with authentication")
            print("   • Invalid credentials are properly rejected")
            print("   • Duplicate signups are prevented")
            print("\n✅ CONCLUSION: Authentication system is fully functional!")
        elif passed >= len(results) * 0.8:
            print(f"\n✅ GOOD! Most functionality working ({passed}/{len(results)} tests passed)")
            print("Minor issues detected - check failed tests above.")
        else:
            print(f"\n⚠️  ISSUES DETECTED! ({len(results)-passed} failures)")
            print("Authentication system needs attention.")
        
        # Cleanup
        self.cleanup_test_users()
        
        return passed, len(results)

if __name__ == "__main__":
    tester = LoginSignupTester()
    tester.run_all_tests()

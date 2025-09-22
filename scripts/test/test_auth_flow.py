#!/usr/bin/env python3
"""
Authentication Flow Testing for GreenTrack
Tests the complete authentication workflow including registration, login, and protected endpoints
"""

import requests
import json
import time

class AuthFlowTester:
    def __init__(self):
        self.backend_url = "http://localhost:8000"
        self.frontend_url = "http://localhost:3000"
        self.session = requests.Session()
        self.test_user = {
            "email": f"testuser_{int(time.time())}@greentrack.com",
            "password": "SecurePass123!",
            "full_name": "Test User"
        }
        self.auth_token = None
    
    def test_backend_health(self):
        """Test if backend is responding"""
        print("🔍 Testing Backend Health...")
        try:
            response = self.session.get(f"{self.backend_url}/api/health")
            if response.status_code == 200:
                print("  ✅ Backend is healthy")
                return True
            else:
                print(f"  ❌ Backend health check failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"  ❌ Backend not accessible: {str(e)}")
            return False
    
    def test_registration(self):
        """Test user registration"""
        print("📝 Testing User Registration...")
        try:
            response = self.session.post(
                f"{self.backend_url}/api/auth/register",
                json=self.test_user,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"  Registration response status: {response.status_code}")
            
            if response.status_code == 201:
                print("  ✅ Registration successful")
                data = response.json()
                print(f"  User created: {data.get('data', {}).get('full_name', 'Unknown')}")
                return True
            elif response.status_code == 400:
                print("  ⚠️  Registration failed - user might already exist")
                print(f"  Response: {response.text}")
                return False
            else:
                print(f"  ❌ Registration failed with status: {response.status_code}")
                print(f"  Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"  ❌ Registration error: {str(e)}")
            return False
    
    def test_login(self):
        """Test user login"""
        print("🔐 Testing User Login...")
        try:
            login_data = {
                "email": self.test_user["email"],
                "password": self.test_user["password"]
            }
            
            response = self.session.post(
                f"{self.backend_url}/api/auth/login",
                json=login_data,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"  Login response status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                self.auth_token = data.get("data", {}).get("access_token")
                
                if self.auth_token:
                    self.session.headers.update({
                        "Authorization": f"Bearer {self.auth_token}"
                    })
                    print("  ✅ Login successful")
                    print(f"  Token received: {self.auth_token[:30]}...")
                    return True
                else:
                    print("  ❌ No token received in response")
                    return False
            else:
                print(f"  ❌ Login failed with status: {response.status_code}")
                print(f"  Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"  ❌ Login error: {str(e)}")
            return False
    
    def test_protected_endpoint(self):
        """Test accessing a protected endpoint"""
        print("🛡️  Testing Protected Endpoint Access...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            response = self.session.get(f"{self.backend_url}/api/auth/profile")
            
            if response.status_code == 200:
                print("  ✅ Protected endpoint accessible")
                data = response.json()
                user_info = data.get("data", {})
                print(f"  User profile: {user_info.get('full_name', 'Unknown')}")
                return True
            else:
                print(f"  ❌ Protected endpoint failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"  ❌ Protected endpoint error: {str(e)}")
            return False
    
    def test_carbon_footprint_submission(self):
        """Test submitting carbon footprint data"""
        print("🌱 Testing Carbon Footprint Data Submission...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            footprint_data = {
                "transportation": {
                    "car_km": 25.5,
                    "bus_km": 10.0,
                    "train_km": 5.0,
                    "flight_km": 0.0
                },
                "energy": {
                    "electricity_kwh": 120.0,
                    "gas_kwh": 60.0
                },
                "consumption": {
                    "meat_meals": 3,
                    "dairy_servings": 7,
                    "local_food_percentage": 70.0
                },
                "date": "2025-01-20T10:00:00Z"
            }
            
            response = self.session.post(
                f"{self.backend_url}/api/footprint",
                json=footprint_data,
                headers={"Content-Type": "application/json"}
            )
            
            print(f"  Footprint submission status: {response.status_code}")
            
            if response.status_code == 201:
                print("  ✅ Footprint data submitted successfully")
                data = response.json()
                total_co2 = data.get("data", {}).get("total_co2", "Unknown")
                print(f"  Calculated CO2: {total_co2} kg")
                return True
            else:
                print(f"  ❌ Footprint submission failed: {response.status_code}")
                print(f"  Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"  ❌ Footprint submission error: {str(e)}")
            return False
    
    def test_data_retrieval(self):
        """Test retrieving user's footprint history"""
        print("📊 Testing Data Retrieval...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            response = self.session.get(f"{self.backend_url}/api/footprint?page=1&limit=5")
            
            if response.status_code == 200:
                print("  ✅ Data retrieval successful")
                data = response.json()
                entries = data.get("data", {}).get("entries", [])
                print(f"  Found {len(entries)} footprint entries")
                return True
            else:
                print(f"  ❌ Data retrieval failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"  ❌ Data retrieval error: {str(e)}")
            return False
    
    def test_logout(self):
        """Test user logout"""
        print("🚪 Testing User Logout...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            response = self.session.post(f"{self.backend_url}/api/auth/logout")
            
            if response.status_code == 200:
                print("  ✅ Logout successful")
                # Clear the token
                self.auth_token = None
                if "Authorization" in self.session.headers:
                    del self.session.headers["Authorization"]
                return True
            else:
                print(f"  ❌ Logout failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"  ❌ Logout error: {str(e)}")
            return False
    
    def run_complete_flow(self):
        """Run the complete authentication and data flow"""
        print("🚀 Testing Complete Authentication & Data Flow")
        print("=" * 60)
        
        tests = [
            ("Backend Health Check", self.test_backend_health),
            ("User Registration", self.test_registration),
            ("User Login", self.test_login),
            ("Protected Endpoint Access", self.test_protected_endpoint),
            ("Carbon Footprint Submission", self.test_carbon_footprint_submission),
            ("Data Retrieval", self.test_data_retrieval),
            ("User Logout", self.test_logout),
        ]
        
        results = []
        for test_name, test_func in tests:
            print()
            try:
                result = test_func()
                results.append((test_name, result))
                
                # If a critical test fails, stop the flow
                if not result and test_name in ["Backend Health Check", "User Registration", "User Login"]:
                    print(f"  🛑 Critical test '{test_name}' failed. Stopping flow.")
                    break
                    
            except Exception as e:
                print(f"  ❌ {test_name} crashed: {str(e)}")
                results.append((test_name, False))
                break
        
        # Summary
        print("\n" + "=" * 60)
        print("📋 Authentication Flow Test Results")
        print("=" * 60)
        
        passed = 0
        for test_name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} {test_name}")
            if result:
                passed += 1
        
        print(f"\n🎯 Overall: {passed}/{len(results)} tests passed")
        
        if passed == len(results):
            print("🎉 Complete authentication flow working perfectly!")
            print("✨ Users can register, login, submit data, and logout successfully.")
        else:
            print("⚠️  Some tests failed. Check the specific errors above.")
        
        return passed, len(results)

if __name__ == "__main__":
    tester = AuthFlowTester()
    tester.run_complete_flow()

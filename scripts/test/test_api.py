#!/usr/bin/env python3
"""
API Testing Script for GreenTrack Backend
Tests all major endpoints including authentication, data submission, and retrieval
"""

import requests
import json
import time
from datetime import datetime

# Configuration
BASE_URL = "http://localhost:8000"
TEST_USER = {
    "email": "testuser@greentrack.com",
    "password": "SecurePass123!",
    "full_name": "Test User"
}

class APITester:
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = requests.Session()
        self.auth_token = None
        
    def test_health_endpoints(self):
        """Test health check endpoints"""
        print("🔍 Testing Health Endpoints...")
        
        endpoints = ["/healthz", "/readyz", "/", "/ping", "/api/health"]
        
        for endpoint in endpoints:
            try:
                response = self.session.get(f"{self.base_url}{endpoint}")
                status = "✅ PASS" if response.status_code == 200 else "❌ FAIL"
                print(f"  {endpoint}: {status} ({response.status_code})")
                if response.status_code == 200:
                    print(f"    Response: {response.json()}")
            except Exception as e:
                print(f"  {endpoint}: ❌ ERROR - {str(e)}")
        print()
    
    def test_registration(self):
        """Test user registration"""
        print("📝 Testing User Registration...")
        
        try:
            # First, try to register a new user
            response = self.session.post(
                f"{self.base_url}/api/auth/register",
                json=TEST_USER
            )
            
            if response.status_code == 201:
                print("  ✅ Registration successful")
                print(f"    Response: {response.json()}")
                return True
            elif response.status_code == 400 and "already registered" in response.text:
                print("  ℹ️  User already exists (expected for repeated tests)")
                return True
            else:
                print(f"  ❌ Registration failed: {response.status_code}")
                print(f"    Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"  ❌ Registration error: {str(e)}")
            return False
    
    def test_login(self):
        """Test user login"""
        print("🔐 Testing User Login...")
        
        try:
            response = self.session.post(
                f"{self.base_url}/api/auth/login",
                json={
                    "email": TEST_USER["email"],
                    "password": TEST_USER["password"]
                }
            )
            
            if response.status_code == 200:
                data = response.json()
                self.auth_token = data.get("data", {}).get("access_token")
                if self.auth_token:
                    self.session.headers.update({
                        "Authorization": f"Bearer {self.auth_token}"
                    })
                    print("  ✅ Login successful")
                    print(f"    Token received: {self.auth_token[:20]}...")
                    return True
                else:
                    print("  ❌ No token received")
                    return False
            else:
                print(f"  ❌ Login failed: {response.status_code}")
                print(f"    Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"  ❌ Login error: {str(e)}")
            return False
    
    def test_profile_access(self):
        """Test accessing user profile"""
        print("👤 Testing Profile Access...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            response = self.session.get(f"{self.base_url}/api/auth/profile")
            
            if response.status_code == 200:
                print("  ✅ Profile access successful")
                profile = response.json()
                print(f"    User: {profile.get('data', {}).get('full_name', 'Unknown')}")
                return True
            else:
                print(f"  ❌ Profile access failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"  ❌ Profile access error: {str(e)}")
            return False
    
    def test_footprint_submission(self):
        """Test carbon footprint data submission"""
        print("🌱 Testing Footprint Data Submission...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            footprint_data = {
                "transportation": {
                    "car_km": 50.0,
                    "bus_km": 20.0,
                    "train_km": 0.0,
                    "flight_km": 0.0
                },
                "energy": {
                    "electricity_kwh": 150.0,
                    "gas_kwh": 80.0
                },
                "consumption": {
                    "meat_meals": 5,
                    "dairy_servings": 10,
                    "local_food_percentage": 60.0
                },
                "date": datetime.now().isoformat()
            }
            
            response = self.session.post(
                f"{self.base_url}/api/footprint",
                json=footprint_data
            )
            
            if response.status_code == 201:
                print("  ✅ Footprint submission successful")
                result = response.json()
                print(f"    Total CO2: {result.get('data', {}).get('total_co2', 'Unknown')} kg")
                return True
            else:
                print(f"  ❌ Footprint submission failed: {response.status_code}")
                print(f"    Response: {response.text}")
                return False
                
        except Exception as e:
            print(f"  ❌ Footprint submission error: {str(e)}")
            return False
    
    def test_footprint_history(self):
        """Test retrieving footprint history"""
        print("📊 Testing Footprint History Retrieval...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            response = self.session.get(f"{self.base_url}/api/footprint?page=1&limit=5")
            
            if response.status_code == 200:
                print("  ✅ History retrieval successful")
                data = response.json()
                entries = data.get("data", {}).get("entries", [])
                print(f"    Found {len(entries)} entries")
                return True
            else:
                print(f"  ❌ History retrieval failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"  ❌ History retrieval error: {str(e)}")
            return False
    
    def test_recommendations(self):
        """Test getting recommendations"""
        print("💡 Testing Recommendations...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            response = self.session.get(f"{self.base_url}/api/footprint/recommendations")
            
            if response.status_code == 200:
                print("  ✅ Recommendations retrieval successful")
                data = response.json()
                recommendations = data.get("data", {}).get("recommendations", [])
                print(f"    Found {len(recommendations)} recommendations")
                return True
            else:
                print(f"  ❌ Recommendations failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"  ❌ Recommendations error: {str(e)}")
            return False
    
    def test_gamification(self):
        """Test gamification endpoints"""
        print("🎮 Testing Gamification Features...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        endpoints = [
            "/api/gamification/achievements",
            "/api/gamification/challenges",
            "/api/gamification/leaderboard",
            "/api/gamification/stats"
        ]
        
        success_count = 0
        for endpoint in endpoints:
            try:
                response = self.session.get(f"{self.base_url}{endpoint}")
                if response.status_code == 200:
                    print(f"  ✅ {endpoint}: SUCCESS")
                    success_count += 1
                else:
                    print(f"  ❌ {endpoint}: FAILED ({response.status_code})")
            except Exception as e:
                print(f"  ❌ {endpoint}: ERROR - {str(e)}")
        
        return success_count == len(endpoints)
    
    def test_community(self):
        """Test community endpoints"""
        print("👥 Testing Community Features...")
        
        if not self.auth_token:
            print("  ❌ No auth token available")
            return False
        
        try:
            # Test getting posts
            response = self.session.get(f"{self.base_url}/api/community/posts")
            
            if response.status_code == 200:
                print("  ✅ Community posts retrieval successful")
                return True
            else:
                print(f"  ❌ Community posts failed: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"  ❌ Community error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all tests"""
        print("🚀 Starting GreenTrack API Tests")
        print("=" * 50)
        
        tests = [
            ("Health Endpoints", self.test_health_endpoints),
            ("User Registration", self.test_registration),
            ("User Login", self.test_login),
            ("Profile Access", self.test_profile_access),
            ("Footprint Submission", self.test_footprint_submission),
            ("Footprint History", self.test_footprint_history),
            ("Recommendations", self.test_recommendations),
            ("Gamification", self.test_gamification),
            ("Community", self.test_community),
        ]
        
        results = []
        for test_name, test_func in tests:
            try:
                result = test_func()
                results.append((test_name, result))
                print()
            except Exception as e:
                print(f"  ❌ {test_name} crashed: {str(e)}")
                results.append((test_name, False))
                print()
        
        # Summary
        print("📋 Test Results Summary")
        print("=" * 50)
        passed = 0
        for test_name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} {test_name}")
            if result:
                passed += 1
        
        print(f"\n🎯 Overall: {passed}/{len(results)} tests passed")
        
        if passed == len(results):
            print("🎉 All tests passed! Backend is working correctly.")
        else:
            print("⚠️  Some tests failed. Check the output above for details.")

if __name__ == "__main__":
    tester = APITester(BASE_URL)
    tester.run_all_tests()

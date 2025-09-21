#!/usr/bin/env python3
"""
Test Authentication Fix
Verifies that the frontend-backend authentication integration is working correctly
"""

import requests
import json
import time

def test_authentication_flow():
    """Test the complete authentication flow with the fixes"""
    backend_url = "http://localhost:8000"
    
    # Test user data
    test_user = {
        "email": f"testfix_{int(time.time())}@greentrack.com",
        "password": "TestPassword123!",
        "full_name": "Test Fix User"
    }
    
    print("🔧 Testing Authentication Fix")
    print("=" * 50)
    
    # Step 1: Test Registration
    print("\n1️⃣ Testing Registration...")
    try:
        response = requests.post(
            f"{backend_url}/api/auth/register",
            json=test_user,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            print("   ✅ Registration successful")
            print(f"   Response structure: {list(data.keys())}")
            
            # Check if access_token is in the response
            if "data" in data and "access_token" in data["data"]:
                print("   ✅ Access token found in response")
                token = data["data"]["access_token"]
                print(f"   Token preview: {token[:30]}...")
            else:
                print("   ❌ Access token not found in expected location")
                print(f"   Full response: {json.dumps(data, indent=2)}")
                return False
        else:
            print(f"   ❌ Registration failed: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ Registration error: {str(e)}")
        return False
    
    # Step 2: Test Login
    print("\n2️⃣ Testing Login...")
    try:
        login_data = {
            "email": test_user["email"],
            "password": test_user["password"]
        }
        
        response = requests.post(
            f"{backend_url}/api/auth/login",
            json=login_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("   ✅ Login successful")
            print(f"   Response structure: {list(data.keys())}")
            
            # Check if access_token is in the response
            if "data" in data and "access_token" in data["data"]:
                print("   ✅ Access token found in response")
                token = data["data"]["access_token"]
                print(f"   Token preview: {token[:30]}...")
            else:
                print("   ❌ Access token not found in expected location")
                print(f"   Full response: {json.dumps(data, indent=2)}")
                return False
        else:
            print(f"   ❌ Login failed: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ Login error: {str(e)}")
        return False
    
    # Step 3: Test Profile Access
    print("\n3️⃣ Testing Profile Access...")
    try:
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        response = requests.get(
            f"{backend_url}/api/auth/me",
            headers=headers
        )
        
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("   ✅ Profile access successful")
            print(f"   Response structure: {list(data.keys())}")
            
            # Check user data structure
            if "data" in data and "user" in data["data"]:
                user_data = data["data"]["user"]
                print("   ✅ User data found in correct structure")
                print(f"   User email: {user_data.get('email', 'Not found')}")
                print(f"   User name: {user_data.get('name', 'Not found')}")
            else:
                print("   ❌ User data not found in expected location")
                print(f"   Full response: {json.dumps(data, indent=2)}")
                return False
        else:
            print(f"   ❌ Profile access failed: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ Profile access error: {str(e)}")
        return False
    
    print("\n🎉 All authentication tests passed!")
    print("✅ Frontend should now be able to:")
    print("   - Register users and receive tokens")
    print("   - Login users and receive tokens") 
    print("   - Access user profile data")
    print("   - Store tokens for session management")
    
    return True

def test_api_endpoints():
    """Test that all required API endpoints exist"""
    backend_url = "http://localhost:8000"
    
    print("\n🔍 Testing API Endpoint Availability...")
    
    endpoints = [
        ("/api/auth/register", "POST", "Registration"),
        ("/api/auth/login", "POST", "Login"),
        ("/api/auth/me", "GET", "User Profile"),
        ("/api/auth/logout", "POST", "Logout"),
        ("/api/health", "GET", "Health Check")
    ]
    
    available_endpoints = 0
    for endpoint, method, description in endpoints:
        try:
            if method == "GET":
                response = requests.get(f"{backend_url}{endpoint}", timeout=5)
            else:
                # For POST endpoints, send empty data to test if endpoint exists
                response = requests.post(f"{backend_url}{endpoint}", json={}, timeout=5)
            
            # We expect 400/422 for invalid data, not 404
            if response.status_code != 404:
                print(f"   ✅ {description} ({endpoint}): Available")
                available_endpoints += 1
            else:
                print(f"   ❌ {description} ({endpoint}): Not found")
                
        except Exception as e:
            print(f"   ❌ {description} ({endpoint}): Error - {str(e)}")
    
    print(f"\n📊 Endpoint Availability: {available_endpoints}/{len(endpoints)}")
    return available_endpoints == len(endpoints)

if __name__ == "__main__":
    print("🚀 Testing Authentication Fix")
    print("This will verify that the frontend-backend authentication is working")
    print()
    
    # Test endpoint availability first
    endpoints_ok = test_api_endpoints()
    
    if endpoints_ok:
        # Test full authentication flow
        auth_ok = test_authentication_flow()
        
        if auth_ok:
            print("\n🎯 RESULT: Authentication fix successful!")
            print("Frontend login/signup should now work correctly.")
        else:
            print("\n❌ RESULT: Authentication issues still exist.")
    else:
        print("\n❌ RESULT: API endpoints not available.")
        print("Make sure the backend server is running.")

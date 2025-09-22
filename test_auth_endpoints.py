#!/usr/bin/env python3

import requests
import json

API_BASE = "http://localhost:8000"

def test_auth_endpoints():
    print("🧪 Testing Authentication Endpoints")
    print("=" * 50)
    
    # Test 1: Register a new user
    print("\n1️⃣ Testing Registration...")
    register_data = {
        "full_name": "Test User",
        "email": "test@example.com",
        "password": "testpassword"
    }
    
    try:
        response = requests.post(f"{API_BASE}/api/auth/register", json=register_data)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Registration successful: {data.get('message', 'Success')}")
            print(f"Token: {data.get('data', {}).get('token', 'No token')[:50]}...")
        else:
            print(f"❌ Registration failed: {response.text}")
    except Exception as e:
        print(f"❌ Registration error: {e}")
    
    # Test 2: Login with the same user
    print("\n2️⃣ Testing Login...")
    login_data = {
        "email": "test@example.com", 
        "password": "testpassword"
    }
    
    try:
        response = requests.post(f"{API_BASE}/api/auth/login", json=login_data)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Login successful: {data.get('message', 'Success')}")
            token = data.get('data', {}).get('token', '')
            print(f"Token: {token[:50]}...")
            return token
        else:
            print(f"❌ Login failed: {response.text}")
    except Exception as e:
        print(f"❌ Login error: {e}")
    
    # Test 3: Test with wrong credentials
    print("\n3️⃣ Testing Wrong Credentials...")
    wrong_data = {
        "email": "test@example.com",
        "password": "wrongpassword"
    }
    
    try:
        response = requests.post(f"{API_BASE}/api/auth/login", json=wrong_data)
        print(f"Status: {response.status_code}")
        if response.status_code == 401:
            print("✅ Correctly rejected wrong password")
        else:
            print(f"❌ Unexpected response: {response.text}")
    except Exception as e:
        print(f"❌ Error testing wrong credentials: {e}")
    
    return None

def test_user_profile(token):
    if not token:
        print("\n❌ No token available for profile test")
        return
    
    print("\n4️⃣ Testing Profile Endpoint...")
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{API_BASE}/api/auth/me", headers=headers)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Profile retrieved: {data.get('message', 'Success')}")
            user = data.get('data', {}).get('user', {})
            print(f"User: {user.get('name', 'Unknown')} ({user.get('email', 'No email')})")
        else:
            print(f"❌ Profile request failed: {response.text}")
    except Exception as e:
        print(f"❌ Profile request error: {e}")

if __name__ == "__main__":
    print("🌱 GreenTrack Authentication Test")
    print("Testing frontend-backend communication...")
    
    # Test health endpoint first
    try:
        response = requests.get(f"{API_BASE}/api/health")
        if response.status_code == 200:
            print("✅ Backend is running")
        else:
            print("❌ Backend health check failed")
            exit(1)
    except Exception as e:
        print(f"❌ Cannot connect to backend: {e}")
        exit(1)
    
    # Run auth tests
    token = test_auth_endpoints()
    test_user_profile(token)
    
    print("\n" + "=" * 50)
    print("🎯 Test Complete!")
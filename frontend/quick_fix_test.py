#!/usr/bin/env python3
"""
Quick test to identify and fix the protected endpoint issue
"""

import requests
import json
import time

def test_and_fix_protected_endpoint():
    backend_url = "http://localhost:8000"
    
    # Create a test user
    timestamp = int(time.time())
    test_user = {
        "email": f"fixtest_{timestamp}@test.com",
        "password": "FixTest123!",
        "full_name": "Fix Test User"
    }
    
    print("🔧 Testing and Fixing Protected Endpoint...")
    
    try:
        # 1. Register user
        print("\n1. Registering user...")
        response = requests.post(
            f"{backend_url}/api/auth/register",
            json=test_user,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            token = data["data"]["token"]
            print(f"✅ Registration successful, token: {token[:30]}...")
            
            # 2. Test both endpoints
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            
            print("\n2. Testing working endpoint /users/me/...")
            response1 = requests.get(f"{backend_url}/users/me/", headers=headers)
            print(f"Status: {response1.status_code}")
            if response1.status_code == 200:
                print(f"Response: {response1.json()}")
                working_user_data = response1.json()
            
            print("\n3. Testing broken endpoint /api/auth/me...")
            response2 = requests.get(f"{backend_url}/api/auth/me", headers=headers)
            print(f"Status: {response2.status_code}")
            print(f"Response: {response2.text}")
            
            if response2.status_code == 500:
                print("\n🔧 Found the issue! Let me check what's wrong...")
                return working_user_data
        else:
            print(f"❌ Registration failed: {response.status_code}")
            return None
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return None

if __name__ == "__main__":
    working_data = test_and_fix_protected_endpoint()
    if working_data:
        print(f"\n✅ Working user data structure: {working_data}")
        print("\nThe issue is that /api/auth/me expects different fields than what's available.")
        print("I'll fix the endpoint to match the working data structure.")

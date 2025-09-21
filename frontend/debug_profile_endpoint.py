"""
Debug Profile Endpoint Issue
"""

import requests
import json

def debug_profile_endpoint():
    print("🔍 Debugging Profile Endpoint Issue")
    print("=" * 50)
    
    # First, create a user and get a token
    test_user = {
        "email": "debug_profile@test.com",
        "password": "DebugProfile123!",
        "full_name": "Debug Profile User"
    }
    
    print("1. Creating test user...")
    try:
        response = requests.post(
            "http://localhost:8000/api/auth/register",
            json=test_user,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            token = data["data"]["token"]
            print(f"✅ User created, token: {token[:50]}...")
        else:
            print(f"❌ User creation failed: {response.status_code}")
            return
            
    except Exception as e:
        print(f"❌ Error creating user: {e}")
        return
    
    # Test the profile endpoint with detailed error info
    print("\n2. Testing profile endpoint...")
    try:
        response = requests.get(
            "http://localhost:8000/api/auth/me",
            headers={'Authorization': f'Bearer {token}'},
            timeout=10
        )
        
        print(f"Status: {response.status_code}")
        print(f"Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Success: {json.dumps(data, indent=2)}")
        else:
            print(f"❌ Error response:")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2))
            except:
                print(f"Raw response: {response.text}")
                
    except Exception as e:
        print(f"❌ Request error: {e}")
    
    # Also test the fallback endpoint
    print("\n3. Testing fallback endpoint...")
    try:
        response = requests.get(
            "http://localhost:8000/users/me/",
            headers={'Authorization': f'Bearer {token}'},
            timeout=10
        )
        
        print(f"Fallback status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Fallback works: {json.dumps(data, indent=2)}")
        else:
            print(f"❌ Fallback also fails: {response.status_code}")
            try:
                error_data = response.json()
                print(json.dumps(error_data, indent=2))
            except:
                print(f"Raw response: {response.text}")
                
    except Exception as e:
        print(f"❌ Fallback error: {e}")

if __name__ == "__main__":
    debug_profile_endpoint()

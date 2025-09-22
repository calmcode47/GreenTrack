#!/usr/bin/env python3
"""
Minimal reproduction to isolate the 500 error
"""

import requests
import json
import time

def debug_500_error():
    """Create minimal test case to isolate the issue"""
    
    backend_url = "http://localhost:8000"
    
    # Create test user
    test_user = {
        "email": f"debug500_{int(time.time())}@test.com",
        "password": "Debug500!",
        "full_name": "Debug 500 User"
    }
    
    print("🔍 DEBUGGING 500 ERROR IN /api/auth/me")
    print("=" * 50)
    
    try:
        # Step 1: Register and get token
        print("1. Registering user...")
        response = requests.post(
            f"{backend_url}/api/auth/register",
            json=test_user,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code != 200:
            print(f"❌ Registration failed: {response.status_code}")
            return
        
        token = response.json()["data"]["token"]
        print(f"✅ Got token: {token[:30]}...")
        
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        
        # Step 2: Test working endpoint first
        print("\n2. Testing working endpoint /users/me/...")
        response = requests.get(f"{backend_url}/users/me/", headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            working_data = response.json()
            print(f"✅ Working data: {working_data}")
        else:
            print(f"❌ Working endpoint failed: {response.text}")
            return
        
        # Step 3: Test broken endpoint with detailed error capture
        print("\n3. Testing broken endpoint /api/auth/me...")
        response = requests.get(f"{backend_url}/api/auth/me", headers=headers)
        print(f"Status: {response.status_code}")
        print(f"Headers: {dict(response.headers)}")
        print(f"Response: {response.text}")
        
        # Step 4: Try to decode the token manually to see if it's valid
        print("\n4. Token validation check...")
        import base64
        try:
            # Decode JWT payload (without verification for debugging)
            parts = token.split('.')
            if len(parts) == 3:
                payload = parts[1]
                # Add padding if needed
                payload += '=' * (4 - len(payload) % 4)
                decoded = base64.b64decode(payload)
                payload_data = json.loads(decoded)
                print(f"✅ Token payload: {payload_data}")
            else:
                print("❌ Invalid token format")
        except Exception as e:
            print(f"❌ Token decode error: {str(e)}")
        
        # Step 5: Test with curl equivalent
        print("\n5. Curl equivalent command:")
        print(f"curl -H 'Authorization: Bearer {token}' {backend_url}/api/auth/me")
        
    except Exception as e:
        print(f"❌ Debug failed: {str(e)}")

if __name__ == "__main__":
    debug_500_error()

#!/usr/bin/env python3
"""
Debug Protected Endpoint
Simple test to debug the /api/auth/me endpoint
"""

import requests
import json

def debug_protected_endpoint():
    backend_url = "http://localhost:8000"
    
    # First register a user
    import time
    timestamp = int(time.time())
    test_user = {
        "email": f"debug_user_{timestamp}@test.com",
        "password": "DebugPass123!",
        "full_name": "Debug User"
    }
    
    print("🔍 Debugging Protected Endpoint...")
    
    try:
        # Register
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
            
            # Test protected endpoint
            print("\n2. Testing protected endpoint...")
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            
            response = requests.get(
                f"{backend_url}/api/auth/me",
                headers=headers
            )
            
            print(f"Status: {response.status_code}")
            print(f"Headers: {dict(response.headers)}")
            print(f"Content: {response.text}")
            
            if response.status_code == 200:
                print("✅ Protected endpoint working!")
            else:
                print("❌ Protected endpoint failed")
                
                # Try the alternative endpoint
                print("\n3. Trying alternative endpoint...")
                response2 = requests.get(
                    f"{backend_url}/users/me/",
                    headers=headers
                )
                print(f"Alternative status: {response2.status_code}")
                print(f"Alternative content: {response2.text}")
        else:
            print(f"❌ Registration failed: {response.status_code}")
            print(f"Response: {response.text}")
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")

if __name__ == "__main__":
    debug_protected_endpoint()

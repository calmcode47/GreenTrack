#!/usr/bin/env python3
"""
Test the protected endpoint fix
"""

import requests
import time

def test_protected_endpoint_fix():
    backend_url = "http://localhost:8000"
    
    # Create test user
    timestamp = int(time.time())
    test_user = {
        "email": f"protectedtest_{timestamp}@test.com",
        "password": "ProtectedTest123!",
        "full_name": "Protected Test User"
    }
    
    print("🔧 Testing Protected Endpoint Fix...")
    
    try:
        # Register user
        print("\n1. Registering user...")
        response = requests.post(
            f"{backend_url}/api/auth/register",
            json=test_user,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            token = data["data"]["token"]
            print(f"✅ Registration successful")
            
            # Test protected endpoint
            print("\n2. Testing /api/auth/me endpoint...")
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            
            response = requests.get(
                f"{backend_url}/api/auth/me",
                headers=headers
            )
            
            print(f"Status: {response.status_code}")
            
            if response.status_code == 200:
                print("✅ PROTECTED ENDPOINT FIXED!")
                data = response.json()
                print(f"Response: {data}")
                
                # Verify expected structure
                if "data" in data and "user" in data["data"]:
                    user_data = data["data"]["user"]
                    print(f"\n✅ User data structure correct:")
                    print(f"   Name: {user_data.get('name')}")
                    print(f"   Email: {user_data.get('email')}")
                    print(f"   ID: {user_data.get('id')}")
                    return True
                else:
                    print("❌ Unexpected response structure")
                    return False
            else:
                print(f"❌ Still failing: {response.text}")
                return False
        else:
            print(f"❌ Registration failed: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

if __name__ == "__main__":
    success = test_protected_endpoint_fix()
    if success:
        print("\n🎉 PROTECTED ENDPOINT IS NOW WORKING!")
        print("✅ All authentication tests should now pass!")
    else:
        print("\n❌ Still having issues with protected endpoint")

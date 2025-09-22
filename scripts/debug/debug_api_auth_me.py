"""
Debug /api/auth/me endpoint specifically
"""
import requests
import json

def debug_api_auth_me():
    print("🔍 Debugging /api/auth/me endpoint")
    
    # Create a fresh user
    import time
    timestamp = int(time.time())
    test_user = {
        "email": f"debug_api_{timestamp}@test.com",
        "password": "DebugApi123!",
        "full_name": "Debug API User"
    }
    
    print(f"1. Creating user: {test_user['email']}")
    
    # Register
    reg_response = requests.post("http://localhost:8000/api/auth/register", json=test_user)
    print(f"   Registration: {reg_response.status_code}")
    
    if reg_response.status_code != 200:
        print(f"   ❌ Registration failed: {reg_response.text}")
        return
    
    token = reg_response.json()["data"]["token"]
    print(f"   ✅ Token: {token[:50]}...")
    
    # Test working endpoint first
    print(f"\n2. Testing /users/me/ (known working)")
    users_me_response = requests.get(
        "http://localhost:8000/users/me/",
        headers={"Authorization": f"Bearer {token}"}
    )
    print(f"   Status: {users_me_response.status_code}")
    if users_me_response.status_code == 200:
        print(f"   ✅ Response: {users_me_response.json()}")
    else:
        print(f"   ❌ Error: {users_me_response.text}")
    
    # Test problematic endpoint
    print(f"\n3. Testing /api/auth/me (problematic)")
    api_response = requests.get(
        "http://localhost:8000/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    print(f"   Status: {api_response.status_code}")
    if api_response.status_code == 200:
        print(f"   ✅ Response: {api_response.json()}")
    else:
        print(f"   ❌ Error: {api_response.text}")
        
        # Try to get more details
        try:
            error_json = api_response.json()
            print(f"   Error JSON: {json.dumps(error_json, indent=2)}")
        except:
            print(f"   Raw error: {api_response.text}")

if __name__ == "__main__":
    debug_api_auth_me()

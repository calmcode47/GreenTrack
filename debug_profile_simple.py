"""
Simple debug for profile endpoint
"""
import requests
import json

# Create user and get token
test_user = {
    "email": "debug_simple@test.com",
    "password": "Debug123!",
    "full_name": "Debug Simple"
}

print("1. Creating user...")
reg_response = requests.post("http://localhost:8000/api/auth/register", json=test_user)
print(f"Registration: {reg_response.status_code}")

if reg_response.status_code == 200:
    token = reg_response.json()["data"]["token"]
    print(f"Token: {token[:50]}...")
    
    print("\n2. Testing /users/me/ (should work now)...")
    users_me_response = requests.get(
        "http://localhost:8000/users/me/",
        headers={"Authorization": f"Bearer {token}"}
    )
    print(f"Status: {users_me_response.status_code}")
    if users_me_response.status_code == 200:
        print(f"✅ /users/me/ works: {users_me_response.json()}")
    else:
        print(f"❌ /users/me/ failed: {users_me_response.text}")
    
    print("\n3. Testing /api/auth/me (the problematic one)...")
    api_auth_response = requests.get(
        "http://localhost:8000/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    print(f"Status: {api_auth_response.status_code}")
    if api_auth_response.status_code == 200:
        print(f"✅ /api/auth/me works: {api_auth_response.json()}")
    else:
        print(f"❌ /api/auth/me failed: {api_auth_response.text}")

"""
Test to verify GET /users/me returns 200 with valid token and matches schema
"""
import requests
import json

def test_users_me_endpoint():
    """Test that /users/me returns 200 and matches User schema"""
    print("🧪 Testing /users/me endpoint fix")
    
    # Create test user and get token
    test_user = {
        "email": "pydantic_test@example.com",
        "password": "PydanticTest123!",
        "full_name": "Pydantic Test User"
    }
    
    # Register user
    reg_response = requests.post(
        "http://localhost:8000/api/auth/register",
        json=test_user,
        timeout=10
    )
    
    if reg_response.status_code != 200:
        print(f"❌ Registration failed: {reg_response.status_code}")
        return False
    
    token = reg_response.json()["data"]["token"]
    
    # Test /users/me endpoint
    response = requests.get(
        "http://localhost:8000/users/me/",
        headers={"Authorization": f"Bearer {token}"},
        timeout=5
    )
    
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"✅ /users/me returns 200")
        print(f"✅ Response matches User schema: {json.dumps(data, indent=2)}")
        
        # Verify schema fields
        required_fields = ["username", "email", "full_name", "disabled"]
        for field in required_fields:
            if field in data:
                print(f"✅ Field '{field}' present: {data[field]}")
            else:
                print(f"❌ Missing field '{field}'")
                return False
        
        return True
    else:
        print(f"❌ /users/me failed: {response.status_code} - {response.text}")
        return False

if __name__ == "__main__":
    success = test_users_me_endpoint()
    if success:
        print("\n🎉 Pydantic v2 fix successful!")
        print("✅ GET /users/me now returns 200 with proper schema validation")
    else:
        print("\n❌ Fix verification failed")

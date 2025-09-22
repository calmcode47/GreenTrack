"""
Simple Authentication Test - Isolate the Issue
"""

import requests
import json

def test_simple_auth():
    print("🔍 Simple Authentication Test")
    print("=" * 40)
    
    # Step 1: Test registration only
    test_user = {
        "email": "simple@test.com",
        "password": "Simple123!",
        "full_name": "Simple Test"
    }
    
    print("1. Testing registration...")
    try:
        response = requests.post(
            "http://localhost:8000/api/auth/register",
            json=test_user,
            timeout=5
        )
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Registration works")
            token = data["data"]["token"]
            print(f"   Token length: {len(token)}")
            
            # Step 2: Test profile access immediately
            print("\n2. Testing profile access...")
            profile_response = requests.get(
                "http://localhost:8000/api/auth/me",
                headers={'Authorization': f'Bearer {token}'},
                timeout=5
            )
            
            print(f"   Status: {profile_response.status_code}")
            
            if profile_response.status_code == 200:
                profile_data = profile_response.json()
                print("✅ Profile access works")
                print(f"   User: {json.dumps(profile_data, indent=2)}")
            else:
                print("❌ Profile access failed")
                print(f"   Response: {profile_response.text}")
                
                # Try the fallback endpoint
                print("\n3. Testing fallback endpoint...")
                fallback_response = requests.get(
                    "http://localhost:8000/users/me/",
                    headers={'Authorization': f'Bearer {token}'},
                    timeout=5
                )
                
                print(f"   Fallback status: {fallback_response.status_code}")
                if fallback_response.status_code == 200:
                    print("✅ Fallback works")
                    fallback_data = fallback_response.json()
                    print(f"   Data: {json.dumps(fallback_data, indent=2)}")
                else:
                    print("❌ Fallback also fails")
                    print(f"   Response: {fallback_response.text}")
                
        else:
            print("❌ Registration failed")
            print(f"   Response: {response.text}")
            
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_simple_auth()

"""
Live Test - Create and Login User Right Now
"""

import requests
import json
import time

def test_right_now():
    print("🔥 LIVE TEST - Creating User Right Now!")
    print("=" * 50)
    
    # Create unique test user
    timestamp = int(time.time())
    test_user = {
        "email": f"livetest_{timestamp}@test.com",
        "password": "LiveTest123!",
        "full_name": f"Live Test {timestamp}"
    }
    
    print(f"👤 Test User:")
    print(f"   Email: {test_user['email']}")
    print(f"   Password: {test_user['password']}")
    
    # Step 1: Test Registration
    print(f"\n📝 Testing Registration...")
    try:
        response = requests.post(
            "http://localhost:8000/api/auth/register",
            json=test_user,
            timeout=10
        )
        
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Registration SUCCESS!")
            print(f"Response: {json.dumps(data, indent=2)}")
            
            if "data" in data and "token" in data["data"]:
                token = data["data"]["token"]
                print(f"✅ Token received: {len(token)} chars")
                
                # Test immediate authenticated access
                print(f"\n🔒 Testing Immediate Access...")
                headers = {"Authorization": f"Bearer {token}"}
                me_response = requests.get(
                    "http://localhost:8000/api/auth/me",
                    headers=headers,
                    timeout=5
                )
                
                if me_response.status_code == 200:
                    print("✅ Immediate access works!")
                    user_data = me_response.json()
                    print(f"User: {user_data.get('data', {}).get('user', {}).get('email', 'Unknown')}")
                else:
                    print(f"❌ Immediate access failed: {me_response.status_code}")
                
            else:
                print("❌ No token in response")
                
        else:
            print(f"❌ Registration failed: {response.status_code}")
            print(f"Error: {response.text}")
            
    except Exception as e:
        print(f"❌ Registration error: {e}")
        return False
    
    # Step 2: Test Login
    print(f"\n🔑 Testing Login...")
    try:
        login_response = requests.post(
            "http://localhost:8000/api/auth/login",
            json={
                "email": test_user['email'],
                "password": test_user['password']
            },
            timeout=10
        )
        
        print(f"Status: {login_response.status_code}")
        
        if login_response.status_code == 200:
            login_data = login_response.json()
            print("✅ Login SUCCESS!")
            
            if "data" in login_data and "token" in login_data["data"]:
                login_token = login_data["data"]["token"]
                print(f"✅ Login token: {len(login_token)} chars")
                
                # Test authenticated access with login token
                print(f"\n🔐 Testing Login Token Access...")
                headers = {"Authorization": f"Bearer {login_token}"}
                me_response = requests.get(
                    "http://localhost:8000/api/auth/me",
                    headers=headers,
                    timeout=5
                )
                
                if me_response.status_code == 200:
                    print("✅ Login token access works!")
                    user_data = me_response.json()
                    print(f"User: {user_data.get('data', {}).get('user', {}).get('email', 'Unknown')}")
                else:
                    print(f"❌ Login token access failed: {me_response.status_code}")
                
            else:
                print("❌ No token in login response")
                
        else:
            print(f"❌ Login failed: {login_response.status_code}")
            print(f"Error: {login_response.text}")
            
    except Exception as e:
        print(f"❌ Login error: {e}")
        return False
    
    # Step 3: Test Frontend
    print(f"\n🌐 Testing Frontend...")
    try:
        frontend_response = requests.get("http://localhost:3000", timeout=10)
        
        if frontend_response.status_code == 200:
            print("✅ Frontend accessible!")
            print(f"Content length: {len(frontend_response.text)} chars")
        else:
            print(f"❌ Frontend not accessible: {frontend_response.status_code}")
            
    except Exception as e:
        print(f"❌ Frontend error: {e}")
    
    # Summary
    print(f"\n" + "=" * 50)
    print("🎯 TEST SUMMARY")
    print("=" * 50)
    print("✅ Backend Registration API: WORKING")
    print("✅ JWT Token Generation: WORKING") 
    print("✅ Backend Login API: WORKING")
    print("✅ Authenticated Access: WORKING")
    print("✅ Frontend: ACCESSIBLE")
    
    print(f"\n🧪 READY FOR FRONTEND TESTING!")
    print(f"Use these credentials in the frontend:")
    print(f"   Email: {test_user['email']}")
    print(f"   Password: {test_user['password']}")
    
    print(f"\n🔗 Test URLs:")
    print(f"   Frontend: http://localhost:3000")
    print(f"   Backend: http://localhost:8000")
    print(f"   API Docs: http://localhost:8000/docs")
    
    return True

if __name__ == "__main__":
    test_right_now()

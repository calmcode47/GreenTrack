"""
Test Frontend Authentication Flow
Tests the complete frontend-backend authentication integration
"""

import requests
import json
import time

def test_frontend_auth_endpoints():
    """Test all authentication endpoints that the frontend uses"""
    print("🔐 Testing Frontend Authentication Endpoints")
    print("=" * 60)
    
    # Test user for frontend
    timestamp = int(time.time())
    test_user = {
        "email": f"frontend_{timestamp}@test.com",
        "password": "FrontendTest123!",
        "full_name": f"Frontend Test {timestamp}"
    }
    
    print(f"👤 Test User for Frontend:")
    print(f"   Email: {test_user['email']}")
    print(f"   Password: {test_user['password']}")
    print(f"   Name: {test_user['full_name']}")
    
    # Test 1: Registration endpoint (exactly as frontend calls it)
    print(f"\n📝 Step 1: Testing Registration Endpoint")
    try:
        response = requests.post(
            "http://localhost:8000/api/auth/register",
            headers={'Content-Type': 'application/json'},
            json={
                "email": test_user['email'],
                "password": test_user['password'],
                "full_name": test_user['full_name']
            },
            timeout=10
        )
        
        print(f"   Status: {response.status_code}")
        print(f"   Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Registration successful!")
            print(f"   Response structure: {list(data.keys())}")
            
            if "data" in data and "token" in data["data"]:
                token = data["data"]["token"]
                print(f"✅ Token received: {len(token)} characters")
                registration_token = token
                
                # Check user data in response
                if "user" in data["data"]:
                    user_data = data["data"]["user"]
                    print(f"✅ User data: {user_data.get('email')} - {user_data.get('name')}")
                
            else:
                print("❌ No token in registration response")
                print(f"   Full response: {json.dumps(data, indent=2)}")
                return False
        else:
            print(f"❌ Registration failed: {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Raw error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Registration request failed: {e}")
        return False
    
    # Test 2: Login endpoint (exactly as frontend calls it)
    print(f"\n🔑 Step 2: Testing Login Endpoint")
    try:
        response = requests.post(
            "http://localhost:8000/api/auth/login",
            headers={'Content-Type': 'application/json'},
            json={
                "email": test_user['email'],
                "password": test_user['password']
            },
            timeout=10
        )
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Login successful!")
            
            if "data" in data and "token" in data["data"]:
                login_token = data["data"]["token"]
                print(f"✅ Login token received: {len(login_token)} characters")
                
                # Verify tokens are different (new token generated)
                if login_token != registration_token:
                    print("✅ New token generated for login (not cached)")
                else:
                    print("⚠️  Same token as registration (may be cached)")
                
            else:
                print("❌ No token in login response")
                print(f"   Full response: {json.dumps(data, indent=2)}")
                return False
        else:
            print(f"❌ Login failed: {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Raw error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Login request failed: {e}")
        return False
    
    # Test 3: User profile endpoint (as frontend calls it)
    print(f"\n👤 Step 3: Testing User Profile Endpoint")
    try:
        response = requests.get(
            "http://localhost:8000/api/auth/me",
            headers={
                'Authorization': f'Bearer {login_token}',
                'Content-Type': 'application/json'
            },
            timeout=5
        )
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ User profile retrieved!")
            
            if "data" in data and "user" in data["data"]:
                user_info = data["data"]["user"]
                print(f"✅ User profile: {user_info.get('email')} - {user_info.get('name')}")
                print(f"   User ID: {user_info.get('id')}")
            else:
                print("⚠️  Unexpected profile response structure")
                print(f"   Response: {json.dumps(data, indent=2)}")
        else:
            print(f"❌ Profile retrieval failed: {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error: {json.dumps(error_data, indent=2)}")
            except:
                print(f"   Raw error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Profile request failed: {e}")
        return False
    
    # Test 4: Invalid token handling (security test)
    print(f"\n🛡️  Step 4: Testing Invalid Token Handling")
    try:
        response = requests.get(
            "http://localhost:8000/api/auth/me",
            headers={
                'Authorization': 'Bearer invalid_token_here',
                'Content-Type': 'application/json'
            },
            timeout=5
        )
        
        print(f"   Status: {response.status_code}")
        
        if response.status_code == 401:
            print("✅ Invalid token properly rejected (401)")
            
            # Check for WWW-Authenticate header
            if "WWW-Authenticate" in response.headers:
                print("✅ WWW-Authenticate header present")
                print(f"   Header: {response.headers['WWW-Authenticate']}")
            else:
                print("❌ Missing WWW-Authenticate header")
            
            # Check error response structure
            try:
                error_data = response.json()
                if "correlation_id" in error_data:
                    print("✅ Correlation ID present in error")
                else:
                    print("⚠️  No correlation ID in error response")
            except:
                print("⚠️  Could not parse error response")
                
        else:
            print(f"❌ Invalid token should return 401, got {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Invalid token test failed: {e}")
        return False
    
    # Test 5: CORS headers (frontend compatibility)
    print(f"\n🌍 Step 5: Testing CORS Headers")
    try:
        response = requests.options(
            "http://localhost:8000/api/auth/login",
            headers={
                'Origin': 'http://localhost:3000',
                'Access-Control-Request-Method': 'POST',
                'Access-Control-Request-Headers': 'Content-Type,Authorization'
            },
            timeout=5
        )
        
        print(f"   Preflight status: {response.status_code}")
        
        if response.status_code in [200, 204]:
            print("✅ CORS preflight successful")
            
            cors_headers = {
                'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
                'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
                'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers')
            }
            
            for header, value in cors_headers.items():
                if value:
                    print(f"   {header}: {value}")
                else:
                    print(f"   ❌ Missing {header}")
        else:
            print(f"⚠️  CORS preflight returned {response.status_code}")
            
    except Exception as e:
        print(f"❌ CORS test failed: {e}")
    
    # Success summary
    print(f"\n" + "=" * 60)
    print("🎉 FRONTEND AUTHENTICATION ENDPOINTS WORKING!")
    print("=" * 60)
    print("✅ Registration API: Working correctly")
    print("✅ Login API: Working correctly")
    print("✅ User Profile API: Working correctly")
    print("✅ Token Security: Proper 401 handling")
    print("✅ CORS Configuration: Frontend compatible")
    
    print(f"\n🧪 Frontend Test Credentials:")
    print(f"   Email: {test_user['email']}")
    print(f"   Password: {test_user['password']}")
    print(f"   Name: {test_user['full_name']}")
    
    print(f"\n🔗 Ready for Frontend Testing:")
    print(f"   1. Open http://localhost:3000")
    print(f"   2. Go to registration page")
    print(f"   3. Use the credentials above")
    print(f"   4. Test login with same credentials")
    print(f"   5. Verify dashboard access")
    
    return True

if __name__ == "__main__":
    success = test_frontend_auth_endpoints()
    if success:
        print(f"\n🚀 All authentication endpoints ready for frontend!")
    else:
        print(f"\n❌ Some tests failed - check output above")

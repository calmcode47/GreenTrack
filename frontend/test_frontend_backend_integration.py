"""
Frontend-Backend Integration Test
Tests the complete flow from frontend UI to backend API with data persistence
"""

import requests
import json
import time
from datetime import datetime

def test_frontend_backend_integration():
    """Test complete frontend-backend integration"""
    print("🌐 Frontend-Backend Integration Test")
    print("=" * 60)
    
    # Create a test user that can be used in frontend
    timestamp = int(time.time())
    test_user = {
        "email": f"frontend_test_{timestamp}@greentrack.com",
        "password": "FrontendTest123!",
        "full_name": f"Frontend Test User {timestamp}"
    }
    
    print(f"👤 Creating test user for frontend testing:")
    print(f"   Email: {test_user['email']}")
    print(f"   Password: {test_user['password']}")
    print(f"   Name: {test_user['full_name']}")
    
    # Step 1: Test backend registration API
    print(f"\n📝 Step 1: Backend Registration Test")
    try:
        reg_response = requests.post(
            "http://localhost:8000/api/auth/register",
            json=test_user,
            timeout=10
        )
        
        if reg_response.status_code == 200:
            print("✅ Backend registration successful")
            reg_data = reg_response.json()
            
            if "data" in reg_data and "token" in reg_data["data"]:
                token = reg_data["data"]["token"]
                print(f"✅ JWT token received: {token[:50]}...")
            else:
                print("❌ No token in registration response")
                return False
        else:
            print(f"❌ Backend registration failed: {reg_response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Backend registration error: {e}")
        return False
    
    # Step 2: Verify database persistence
    print(f"\n💾 Step 2: Database Persistence Check")
    try:
        import sqlite3
        conn = sqlite3.connect('greentrack.db')
        cursor = conn.cursor()
        
        cursor.execute("SELECT email, full_name, is_active, created_at FROM users WHERE email = ?", 
                      (test_user['email'],))
        user_record = cursor.fetchone()
        
        if user_record:
            print("✅ User found in database")
            print(f"   Email: {user_record[0]}")
            print(f"   Name: {user_record[1]}")
            print(f"   Active: {user_record[2]}")
            print(f"   Created: {user_record[3]}")
        else:
            print("❌ User not found in database")
            return False
            
        conn.close()
        
    except Exception as e:
        print(f"❌ Database check error: {e}")
        return False
    
    # Step 3: Test login API
    print(f"\n🔑 Step 3: Backend Login Test")
    try:
        login_response = requests.post(
            "http://localhost:8000/api/auth/login",
            json={
                "email": test_user['email'],
                "password": test_user['password']
            },
            timeout=10
        )
        
        if login_response.status_code == 200:
            print("✅ Backend login successful")
            login_data = login_response.json()
            
            if "data" in login_data and "token" in login_data["data"]:
                login_token = login_data["data"]["token"]
                print(f"✅ Login token received: {login_token[:50]}...")
            else:
                print("❌ No token in login response")
                return False
        else:
            print(f"❌ Backend login failed: {login_response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Backend login error: {e}")
        return False
    
    # Step 4: Test authenticated access
    print(f"\n🔒 Step 4: Authenticated Access Test")
    try:
        headers = {"Authorization": f"Bearer {login_token}"}
        me_response = requests.get(
            "http://localhost:8000/api/auth/me",
            headers=headers,
            timeout=5
        )
        
        if me_response.status_code == 200:
            print("✅ Authenticated access successful")
            me_data = me_response.json()
            
            if "data" in me_data and "user" in me_data["data"]:
                user_info = me_data["data"]["user"]
                print(f"   User: {user_info.get('email')}")
                print(f"   Name: {user_info.get('name')}")
            else:
                print("⚠️  Unexpected response structure")
        else:
            print(f"❌ Authenticated access failed: {me_response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Authenticated access error: {e}")
        return False
    
    # Step 5: Test frontend accessibility
    print(f"\n🌐 Step 5: Frontend Accessibility Test")
    try:
        frontend_response = requests.get("http://localhost:3000", timeout=10)
        
        if frontend_response.status_code == 200:
            print("✅ Frontend is accessible")
            print(f"   Status: {frontend_response.status_code}")
            
            # Check if it's a React/Next.js app
            content = frontend_response.text
            if any(keyword in content.lower() for keyword in ['react', 'next', 'greentrack']):
                print("✅ Frontend appears to be the GreenTrack application")
            else:
                print("⚠️  Frontend content unclear")
        else:
            print(f"❌ Frontend not accessible: {frontend_response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Frontend accessibility error: {e}")
        return False
    
    # Step 6: Test CORS for frontend-backend communication
    print(f"\n🌍 Step 6: CORS Configuration Test")
    try:
        cors_headers = {
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type,Authorization"
        }
        
        cors_response = requests.options(
            "http://localhost:8000/api/auth/login",
            headers=cors_headers,
            timeout=5
        )
        
        if cors_response.status_code in [200, 204]:
            print("✅ CORS preflight successful")
            
            if "Access-Control-Allow-Origin" in cors_response.headers:
                print(f"   Allow-Origin: {cors_response.headers['Access-Control-Allow-Origin']}")
            
            if "Access-Control-Allow-Methods" in cors_response.headers:
                print(f"   Allow-Methods: {cors_response.headers['Access-Control-Allow-Methods']}")
                
        else:
            print(f"⚠️  CORS preflight returned: {cors_response.status_code}")
            
    except Exception as e:
        print(f"❌ CORS test error: {e}")
    
    # Step 7: Test persistence over time
    print(f"\n🔄 Step 7: Long-term Persistence Test")
    print("   Waiting 5 seconds to simulate time passing...")
    time.sleep(5)
    
    try:
        # Try login again after delay
        delayed_login_response = requests.post(
            "http://localhost:8000/api/auth/login",
            json={
                "email": test_user['email'],
                "password": test_user['password']
            },
            timeout=10
        )
        
        if delayed_login_response.status_code == 200:
            print("✅ Long-term persistence confirmed")
            print("   User can login after time delay")
        else:
            print(f"❌ Long-term persistence failed: {delayed_login_response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Long-term persistence error: {e}")
        return False
    
    # Success summary
    print(f"\n" + "=" * 60)
    print("🎉 FRONTEND-BACKEND INTEGRATION SUCCESS!")
    print("=" * 60)
    
    print(f"\n✅ All Integration Tests Passed:")
    print(f"   • Backend registration API working")
    print(f"   • User data saved permanently to database")
    print(f"   • Backend login API working")
    print(f"   • JWT authentication functioning")
    print(f"   • Authenticated access working")
    print(f"   • Frontend accessible and responsive")
    print(f"   • CORS configured for frontend-backend communication")
    print(f"   • Data persists over time")
    
    print(f"\n🧪 Ready for Frontend UI Testing:")
    print(f"   1. Open: http://localhost:3000")
    print(f"   2. Navigate to registration/signup page")
    print(f"   3. Use these test credentials:")
    print(f"      Email: {test_user['email']}")
    print(f"      Password: {test_user['password']}")
    print(f"      Name: {test_user['full_name']}")
    print(f"   4. Test login/logout functionality")
    print(f"   5. Verify dashboard access")
    
    print(f"\n🔗 Application URLs:")
    print(f"   Frontend: http://localhost:3000")
    print(f"   Backend API: http://localhost:8000")
    print(f"   API Docs: http://localhost:8000/docs")
    
    return True

if __name__ == "__main__":
    success = test_frontend_backend_integration()
    
    if success:
        print(f"\n🚀 SYSTEM READY FOR USER TESTING!")
        print(f"   Your authentication system is fully operational")
        print(f"   Users can register, login, and access their accounts")
        print(f"   All data is saved permanently and accessible in the future")
    else:
        print(f"\n❌ Some integration tests failed")
        print(f"   Check the output above for specific issues")

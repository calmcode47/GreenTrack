import requests
import json

def test_user_auth():
    # Test login with the correct password
    login_data = {
        'username': 'jnoorrattan@gmail.com',
        'password': '12345678'
    }
    
    print("Testing authentication for jnoorrattan@gmail.com...")
    
    response = requests.post('http://localhost:8000/api/auth/login', data=login_data)
    print(f'\nLogin Status Code: {response.status_code}')
    
    if response.status_code == 200:
        data = response.json()
        print('✅ Login successful!')
        token = data.get('access_token', '')
        print(f'Token Type: {data.get("token_type")}')
        print(f'Access Token (first 50 chars): {token[:50]}...')
        
        # Get user details
        headers = {'Authorization': f'Bearer {token}'}
        me_response = requests.get('http://localhost:8000/api/auth/me', headers=headers)
        print('\n=== AUTHENTICATED USER PROFILE ===')
        user_data = me_response.json()
        print(json.dumps(user_data, indent=2))
        
        # Test profile endpoint
        profile_response = requests.get('http://localhost:8000/api/user/profile', headers=headers)
        if profile_response.status_code == 200:
            print('\n=== USER PROFILE DATA ===')
            print(json.dumps(profile_response.json(), indent=2))
        
        return True
    else:
        print(f'❌ Login failed!')
        print(response.json())
        return False

if __name__ == "__main__":
    test_user_auth()
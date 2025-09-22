#!/usr/bin/env python3
"""
Production-grade diagnostics for /api/auth/me 500 error
"""

import requests
import json
import time
import logging

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def test_auth_endpoints_with_diagnostics():
    """Comprehensive auth endpoint testing with correlation IDs"""
    
    backend_url = "http://localhost:8000"
    correlation_id = f"diag-{int(time.time())}"
    
    # Test user for reproduction
    test_user = {
        "email": f"diag_{int(time.time())}@test.com",
        "password": "DiagTest123!",
        "full_name": "Diagnostic Test User"
    }
    
    logger.info(f"Starting diagnostics with correlation_id: {correlation_id}")
    
    try:
        # Step 1: Register user
        logger.info("Step 1: User registration")
        response = requests.post(
            f"{backend_url}/api/auth/register",
            json=test_user,
            headers={
                "Content-Type": "application/json",
                "X-Correlation-ID": correlation_id
            }
        )
        
        if response.status_code != 200:
            logger.error(f"Registration failed: {response.status_code} - {response.text}")
            return
        
        data = response.json()
        token = data["data"]["token"]
        logger.info(f"Registration successful, token prefix: {token[:20]}...")
        
        # Step 2: Test working endpoint /users/me/
        logger.info("Step 2: Testing working endpoint /users/me/")
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "X-Correlation-ID": correlation_id
        }
        
        response_working = requests.get(f"{backend_url}/users/me/", headers=headers)
        logger.info(f"Working endpoint status: {response_working.status_code}")
        
        if response_working.status_code == 200:
            working_data = response_working.json()
            logger.info(f"Working endpoint response: {json.dumps(working_data, indent=2)}")
        else:
            logger.error(f"Working endpoint failed: {response_working.text}")
            return
        
        # Step 3: Test broken endpoint /api/auth/me
        logger.info("Step 3: Testing broken endpoint /api/auth/me")
        response_broken = requests.get(f"{backend_url}/api/auth/me", headers=headers)
        logger.error(f"Broken endpoint status: {response_broken.status_code}")
        logger.error(f"Broken endpoint response: {response_broken.text}")
        logger.error(f"Broken endpoint headers: {dict(response_broken.headers)}")
        
        # Step 4: Test with invalid token (should be 401, not 500)
        logger.info("Step 4: Testing with invalid token")
        invalid_headers = {
            "Authorization": "Bearer invalid_token_here",
            "Content-Type": "application/json",
            "X-Correlation-ID": correlation_id
        }
        
        response_invalid = requests.get(f"{backend_url}/api/auth/me", headers=invalid_headers)
        logger.info(f"Invalid token test status: {response_invalid.status_code}")
        logger.info(f"Invalid token test response: {response_invalid.text}")
        
        # Step 5: Test without Authorization header
        logger.info("Step 5: Testing without Authorization header")
        no_auth_headers = {
            "Content-Type": "application/json",
            "X-Correlation-ID": correlation_id
        }
        
        response_no_auth = requests.get(f"{backend_url}/api/auth/me", headers=no_auth_headers)
        logger.info(f"No auth test status: {response_no_auth.status_code}")
        logger.info(f"No auth test response: {response_no_auth.text}")
        
        return {
            "working_endpoint": response_working.status_code == 200,
            "broken_endpoint": response_broken.status_code,
            "invalid_token": response_invalid.status_code,
            "no_auth": response_no_auth.status_code,
            "working_data": working_data if response_working.status_code == 200 else None
        }
        
    except Exception as e:
        logger.exception(f"Diagnostic test failed: {str(e)}")
        return None

if __name__ == "__main__":
    results = test_auth_endpoints_with_diagnostics()
    if results:
        print("\n" + "="*60)
        print("DIAGNOSTIC RESULTS")
        print("="*60)
        print(f"Working endpoint (/users/me/): {'✅' if results['working_endpoint'] else '❌'}")
        print(f"Broken endpoint (/api/auth/me): {results['broken_endpoint']} {'❌' if results['broken_endpoint'] == 500 else '✅'}")
        print(f"Invalid token handling: {results['invalid_token']} {'✅' if results['invalid_token'] == 401 else '❌'}")
        print(f"No auth handling: {results['no_auth']} {'✅' if results['no_auth'] == 401 else '❌'}")
        
        if results['working_data']:
            print(f"\nWorking endpoint data structure:")
            print(json.dumps(results['working_data'], indent=2))

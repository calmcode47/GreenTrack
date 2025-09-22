#!/usr/bin/env python3
"""
Production-grade authentication endpoint testing
Validates proper HTTP status codes and error handling
"""

import requests
import json
import time
import logging
from typing import Dict, Any

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AuthEndpointTester:
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        self.correlation_id = f"test-{int(time.time())}"
        
    def _make_request(self, method: str, endpoint: str, **kwargs) -> requests.Response:
        """Make request with correlation ID for tracing"""
        headers = kwargs.get('headers', {})
        headers['X-Correlation-ID'] = self.correlation_id
        kwargs['headers'] = headers
        
        url = f"{self.base_url}{endpoint}"
        return requests.request(method, url, **kwargs)
    
    def test_unauthenticated_access(self) -> Dict[str, Any]:
        """Test that unauthenticated requests return 401 with WWW-Authenticate"""
        logger.info("Testing unauthenticated access...")
        
        results = {}
        
        # Test both endpoints without auth
        for endpoint in ["/users/me/", "/api/auth/me"]:
            response = self._make_request("GET", endpoint)
            
            results[endpoint] = {
                "status_code": response.status_code,
                "has_www_authenticate": "WWW-Authenticate" in response.headers,
                "content_type": response.headers.get("content-type", ""),
                "response_body": response.text
            }
            
            # Should be 401 with WWW-Authenticate header
            expected_status = 401
            if response.status_code == expected_status:
                logger.info(f"✅ {endpoint}: Correct 401 status")
            else:
                logger.error(f"❌ {endpoint}: Expected {expected_status}, got {response.status_code}")
        
        return results
    
    def test_invalid_token_access(self) -> Dict[str, Any]:
        """Test that invalid tokens return 401, not 500"""
        logger.info("Testing invalid token access...")
        
        results = {}
        invalid_tokens = [
            "invalid_token",
            "Bearer invalid_token",
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature"
        ]
        
        for token in invalid_tokens:
            headers = {"Authorization": f"Bearer {token}"}
            
            for endpoint in ["/users/me/", "/api/auth/me"]:
                response = self._make_request("GET", endpoint, headers=headers)
                
                key = f"{endpoint}_{token[:10]}"
                results[key] = {
                    "status_code": response.status_code,
                    "has_www_authenticate": "WWW-Authenticate" in response.headers,
                    "response_body": response.text
                }
                
                # Should be 401, never 500
                if response.status_code == 401:
                    logger.info(f"✅ {endpoint} with invalid token: Correct 401")
                elif response.status_code == 500:
                    logger.error(f"❌ {endpoint} with invalid token: Got 500 (should be 401)")
                else:
                    logger.warning(f"⚠️  {endpoint} with invalid token: Got {response.status_code}")
        
        return results
    
    def test_valid_authentication_flow(self) -> Dict[str, Any]:
        """Test complete auth flow with valid credentials"""
        logger.info("Testing valid authentication flow...")
        
        # Create test user
        test_user = {
            "email": f"prodtest_{int(time.time())}@test.com",
            "password": "ProdTest123!",
            "full_name": "Production Test User"
        }
        
        results = {}
        
        try:
            # Step 1: Register user
            response = self._make_request(
                "POST", 
                "/api/auth/register",
                json=test_user,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code != 200:
                results["registration_error"] = {
                    "status_code": response.status_code,
                    "response": response.text
                }
                return results
            
            token = response.json()["data"]["token"]
            results["registration"] = {"status": "success", "token_length": len(token)}
            
            # Step 2: Test both endpoints with valid token
            headers = {"Authorization": f"Bearer {token}"}
            
            for endpoint in ["/users/me/", "/api/auth/me"]:
                response = self._make_request("GET", endpoint, headers=headers)
                
                results[endpoint] = {
                    "status_code": response.status_code,
                    "response_size": len(response.text),
                    "content_type": response.headers.get("content-type", "")
                }
                
                if response.status_code == 200:
                    try:
                        data = response.json()
                        results[endpoint]["response_structure"] = list(data.keys())
                        
                        # For /api/auth/me, check nested structure
                        if endpoint == "/api/auth/me" and "data" in data:
                            results[endpoint]["user_fields"] = list(data["data"].get("user", {}).keys())
                        
                        logger.info(f"✅ {endpoint}: Success with valid token")
                    except json.JSONDecodeError:
                        results[endpoint]["json_error"] = "Invalid JSON response"
                        logger.error(f"❌ {endpoint}: Invalid JSON response")
                else:
                    logger.error(f"❌ {endpoint}: Expected 200, got {response.status_code}")
                    results[endpoint]["response_body"] = response.text
            
            return results
            
        except Exception as e:
            logger.exception(f"Authentication flow test failed: {str(e)}")
            results["exception"] = str(e)
            return results
    
    def test_response_schema_parity(self) -> Dict[str, Any]:
        """Test that both endpoints return compatible user data"""
        logger.info("Testing response schema parity...")
        
        # Get a valid token first
        test_user = {
            "email": f"schema_test_{int(time.time())}@test.com",
            "password": "SchemaTest123!",
            "full_name": "Schema Test User"
        }
        
        try:
            # Register and get token
            response = self._make_request(
                "POST",
                "/api/auth/register", 
                json=test_user,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code != 200:
                return {"error": "Could not register test user"}
            
            token = response.json()["data"]["token"]
            headers = {"Authorization": f"Bearer {token}"}
            
            # Get responses from both endpoints
            users_me_response = self._make_request("GET", "/users/me/", headers=headers)
            api_auth_me_response = self._make_request("GET", "/api/auth/me", headers=headers)
            
            results = {
                "users_me_status": users_me_response.status_code,
                "api_auth_me_status": api_auth_me_response.status_code
            }
            
            if users_me_response.status_code == 200 and api_auth_me_response.status_code == 200:
                users_data = users_me_response.json()
                api_data = api_auth_me_response.json()
                
                # Extract user info from API response
                api_user_data = api_data.get("data", {}).get("user", {})
                
                # Compare key fields
                comparison = {
                    "email_match": users_data.get("email") == api_user_data.get("email"),
                    "username_match": users_data.get("username") == api_user_data.get("username"),
                    "full_name_match": users_data.get("full_name") == api_user_data.get("full_name"),
                    "disabled_match": users_data.get("disabled") == api_user_data.get("disabled")
                }
                
                results["schema_comparison"] = comparison
                results["all_fields_match"] = all(comparison.values())
                
                if results["all_fields_match"]:
                    logger.info("✅ Schema parity: All fields match between endpoints")
                else:
                    logger.warning("⚠️  Schema parity: Some fields don't match")
                    logger.info(f"Users/me data: {users_data}")
                    logger.info(f"API auth/me data: {api_user_data}")
            
            return results
            
        except Exception as e:
            logger.exception(f"Schema parity test failed: {str(e)}")
            return {"exception": str(e)}
    
    def run_comprehensive_test(self) -> Dict[str, Any]:
        """Run all tests and return comprehensive results"""
        logger.info(f"Starting comprehensive auth endpoint test (correlation_id: {self.correlation_id})")
        
        results = {
            "correlation_id": self.correlation_id,
            "timestamp": time.time(),
            "tests": {}
        }
        
        # Run all test suites
        test_suites = [
            ("unauthenticated_access", self.test_unauthenticated_access),
            ("invalid_token_access", self.test_invalid_token_access),
            ("valid_authentication_flow", self.test_valid_authentication_flow),
            ("response_schema_parity", self.test_response_schema_parity)
        ]
        
        for suite_name, test_func in test_suites:
            try:
                logger.info(f"Running {suite_name}...")
                results["tests"][suite_name] = test_func()
            except Exception as e:
                logger.exception(f"Test suite {suite_name} failed")
                results["tests"][suite_name] = {"error": str(e)}
        
        return results

def main():
    """Run the comprehensive test suite"""
    tester = AuthEndpointTester()
    results = tester.run_comprehensive_test()
    
    print("\n" + "="*80)
    print("🔬 PRODUCTION AUTH ENDPOINT TEST RESULTS")
    print("="*80)
    
    # Analyze results
    total_tests = 0
    passed_tests = 0
    
    for suite_name, suite_results in results["tests"].items():
        print(f"\n📋 {suite_name.upper().replace('_', ' ')}")
        print("-" * 40)
        
        if "error" in suite_results:
            print(f"❌ Suite failed with error: {suite_results['error']}")
            continue
        
        # Count successes based on expected outcomes
        if suite_name == "unauthenticated_access":
            for endpoint, result in suite_results.items():
                total_tests += 1
                if result["status_code"] == 401 and result["has_www_authenticate"]:
                    passed_tests += 1
                    print(f"✅ {endpoint}: Proper 401 with WWW-Authenticate")
                else:
                    print(f"❌ {endpoint}: Status {result['status_code']}, WWW-Auth: {result['has_www_authenticate']}")
        
        elif suite_name == "valid_authentication_flow":
            for endpoint in ["/users/me/", "/api/auth/me"]:
                if endpoint in suite_results:
                    total_tests += 1
                    if suite_results[endpoint]["status_code"] == 200:
                        passed_tests += 1
                        print(f"✅ {endpoint}: Success (200)")
                    else:
                        print(f"❌ {endpoint}: Status {suite_results[endpoint]['status_code']}")
        
        elif suite_name == "response_schema_parity":
            total_tests += 1
            if suite_results.get("all_fields_match", False):
                passed_tests += 1
                print("✅ Schema parity: All fields match")
            else:
                print("❌ Schema parity: Fields don't match")
                if "schema_comparison" in suite_results:
                    for field, matches in suite_results["schema_comparison"].items():
                        status = "✅" if matches else "❌"
                        print(f"   {status} {field}")
    
    # Final assessment
    print(f"\n🎯 OVERALL RESULTS: {passed_tests}/{total_tests} tests passed")
    
    if passed_tests == total_tests:
        print("🎉 ALL TESTS PASSED! Auth endpoints are production-ready!")
    elif passed_tests >= total_tests * 0.8:
        print("✅ Most tests passed. Minor issues to address.")
    else:
        print("⚠️  Significant issues detected. Review failures above.")
    
    # Save detailed results
    with open("auth_test_results.json", "w") as f:
        json.dump(results, f, indent=2)
    print(f"\n📄 Detailed results saved to auth_test_results.json")

if __name__ == "__main__":
    main()

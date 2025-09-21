#!/usr/bin/env python3
"""
Simplified Synthetic Monitoring Runner
Tests auth endpoints for proper behavior and schema validation
"""

import requests
import json
import time
import logging
from typing import Dict, List, Any
from dataclasses import dataclass
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class MonitorResult:
    endpoint: str
    test_type: str
    status_code: int
    expected_status: int
    success: bool
    response_time_ms: float
    schema_valid: bool = None
    error_message: str = None

class AuthMonitor:
    def __init__(self, base_url: str = "http://localhost:8000"):
        self.base_url = base_url
        
    def validate_users_me_schema(self, data: Dict[str, Any]) -> bool:
        """Validate /users/me/ response schema"""
        required_fields = ["username", "email", "full_name", "disabled"]
        return all(field in data for field in required_fields)
    
    def validate_api_auth_me_schema(self, data: Dict[str, Any]) -> bool:
        """Validate /api/auth/me response schema"""
        if "data" not in data or "user" not in data["data"]:
            return False
        
        user_data = data["data"]["user"]
        required_fields = ["id", "name", "email", "username", "full_name", "disabled"]
        return all(field in user_data for field in required_fields)
    
    def create_test_user(self) -> str:
        """Create test user and return token"""
        test_user = {
            "email": f"monitor_{int(time.time())}@test.com",
            "password": "Monitor123!",
            "full_name": "Monitor Test User"
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/api/auth/register",
                json=test_user,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                return response.json()["data"]["token"]
        except Exception as e:
            logger.error(f"Failed to create test user: {e}")
        
        return None
    
    def test_unauthenticated_access(self) -> List[MonitorResult]:
        """Test unauthenticated access returns 401"""
        results = []
        endpoints = ["/users/me/", "/api/auth/me"]
        
        for endpoint in endpoints:
            start_time = time.time()
            
            try:
                response = requests.get(f"{self.base_url}{endpoint}")
                response_time = (time.time() - start_time) * 1000
                
                success = response.status_code == 401
                has_www_auth = "WWW-Authenticate" in response.headers
                
                results.append(MonitorResult(
                    endpoint=endpoint,
                    test_type="unauthenticated",
                    status_code=response.status_code,
                    expected_status=401,
                    success=success and has_www_auth,
                    response_time_ms=response_time,
                    error_message=None if success else f"Expected 401, got {response.status_code}"
                ))
                
            except Exception as e:
                results.append(MonitorResult(
                    endpoint=endpoint,
                    test_type="unauthenticated",
                    status_code=0,
                    expected_status=401,
                    success=False,
                    response_time_ms=0,
                    error_message=str(e)
                ))
        
        return results
    
    def test_invalid_token(self) -> List[MonitorResult]:
        """Test invalid token returns 401"""
        results = []
        endpoints = ["/users/me/", "/api/auth/me"]
        headers = {"Authorization": "Bearer invalid_token"}
        
        for endpoint in endpoints:
            start_time = time.time()
            
            try:
                response = requests.get(f"{self.base_url}{endpoint}", headers=headers)
                response_time = (time.time() - start_time) * 1000
                
                success = response.status_code == 401
                
                results.append(MonitorResult(
                    endpoint=endpoint,
                    test_type="invalid_token",
                    status_code=response.status_code,
                    expected_status=401,
                    success=success,
                    response_time_ms=response_time,
                    error_message=None if success else f"Expected 401, got {response.status_code}"
                ))
                
            except Exception as e:
                results.append(MonitorResult(
                    endpoint=endpoint,
                    test_type="invalid_token",
                    status_code=0,
                    expected_status=401,
                    success=False,
                    response_time_ms=0,
                    error_message=str(e)
                ))
        
        return results
    
    def test_valid_authentication(self, token: str) -> List[MonitorResult]:
        """Test valid authentication and schema validation"""
        results = []
        endpoints = ["/users/me/", "/api/auth/me"]
        headers = {"Authorization": f"Bearer {token}"}
        
        responses_data = {}
        
        for endpoint in endpoints:
            start_time = time.time()
            
            try:
                response = requests.get(f"{self.base_url}{endpoint}", headers=headers)
                response_time = (time.time() - start_time) * 1000
                
                success = response.status_code == 200
                schema_valid = False
                
                if success:
                    data = response.json()
                    responses_data[endpoint] = data
                    
                    # Validate schema
                    if endpoint == "/users/me/":
                        schema_valid = self.validate_users_me_schema(data)
                    elif endpoint == "/api/auth/me":
                        schema_valid = self.validate_api_auth_me_schema(data)
                
                results.append(MonitorResult(
                    endpoint=endpoint,
                    test_type="valid_auth",
                    status_code=response.status_code,
                    expected_status=200,
                    success=success,
                    response_time_ms=response_time,
                    schema_valid=schema_valid,
                    error_message=None if success else f"Expected 200, got {response.status_code}"
                ))
                
            except Exception as e:
                results.append(MonitorResult(
                    endpoint=endpoint,
                    test_type="valid_auth",
                    status_code=0,
                    expected_status=200,
                    success=False,
                    response_time_ms=0,
                    schema_valid=False,
                    error_message=str(e)
                ))
        
        # Test schema parity
        if len(responses_data) == 2:
            try:
                users_data = responses_data["/users/me/"]
                api_data = responses_data["/api/auth/me"]["data"]["user"]
                
                parity_valid = (
                    users_data.get("email") == api_data.get("email") and
                    users_data.get("username") == api_data.get("username") and
                    users_data.get("full_name") == api_data.get("full_name") and
                    users_data.get("disabled") == api_data.get("disabled")
                )
                
                results.append(MonitorResult(
                    endpoint="schema_parity",
                    test_type="schema_parity",
                    status_code=200 if parity_valid else 500,
                    expected_status=200,
                    success=parity_valid,
                    response_time_ms=0,
                    schema_valid=parity_valid,
                    error_message=None if parity_valid else "Schema parity failed"
                ))
                
            except Exception as e:
                results.append(MonitorResult(
                    endpoint="schema_parity",
                    test_type="schema_parity",
                    status_code=500,
                    expected_status=200,
                    success=False,
                    response_time_ms=0,
                    schema_valid=False,
                    error_message=f"Parity check failed: {str(e)}"
                ))
        
        return results
    
    def run_comprehensive_monitoring(self) -> List[MonitorResult]:
        """Run all monitoring tests"""
        logger.info("Starting comprehensive auth monitoring")
        
        all_results = []
        
        # Test 1: Unauthenticated access
        logger.info("Testing unauthenticated access...")
        results = self.test_unauthenticated_access()
        all_results.extend(results)
        
        # Test 2: Invalid token access
        logger.info("Testing invalid token access...")
        results = self.test_invalid_token()
        all_results.extend(results)
        
        # Test 3: Valid authentication
        logger.info("Creating test user for valid auth tests...")
        token = self.create_test_user()
        
        if token:
            logger.info("Testing valid authentication...")
            results = self.test_valid_authentication(token)
            all_results.extend(results)
        else:
            logger.error("Failed to create test user")
        
        return all_results

def main():
    """Run synthetic monitoring"""
    monitor = AuthMonitor()
    results = monitor.run_comprehensive_monitoring()
    
    print("\n" + "="*80)
    print("🔍 SYNTHETIC MONITORING RESULTS")
    print("="*80)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print()
    
    # Group results by test type
    test_groups = {}
    for result in results:
        if result.test_type not in test_groups:
            test_groups[result.test_type] = []
        test_groups[result.test_type].append(result)
    
    overall_success = 0
    total_tests = len(results)
    
    for test_type, group_results in test_groups.items():
        print(f"📋 {test_type.upper().replace('_', ' ')} TESTS")
        print("-" * 50)
        
        for result in group_results:
            status = "✅" if result.success else "❌"
            schema_info = ""
            
            if result.schema_valid is not None:
                schema_status = "✅" if result.schema_valid else "❌"
                schema_info = f" | Schema: {schema_status}"
            
            print(f"{status} {result.endpoint}: {result.status_code} "
                  f"({result.response_time_ms:.1f}ms){schema_info}")
            
            if result.error_message:
                print(f"   ❌ Error: {result.error_message}")
            
            if result.success:
                overall_success += 1
        
        print()
    
    # Overall assessment
    success_rate = (overall_success / total_tests) * 100 if total_tests > 0 else 0
    
    print("🎯 OVERALL ASSESSMENT")
    print("-" * 50)
    print(f"Success Rate: {success_rate:.1f}% ({overall_success}/{total_tests})")
    
    if success_rate >= 95:
        print("🎉 EXCELLENT: All systems operational!")
        status_emoji = "🟢"
    elif success_rate >= 80:
        print("✅ GOOD: Minor issues detected")
        status_emoji = "🟡"
    elif success_rate >= 60:
        print("⚠️  WARNING: Significant issues detected")
        status_emoji = "🟠"
    else:
        print("🚨 CRITICAL: Major issues require immediate attention")
        status_emoji = "🔴"
    
    # Save results
    timestamp = int(time.time())
    results_file = f"monitoring_results_{timestamp}.json"
    
    with open(results_file, "w") as f:
        json.dump([{
            "endpoint": r.endpoint,
            "test_type": r.test_type,
            "status_code": r.status_code,
            "expected_status": r.expected_status,
            "success": r.success,
            "response_time_ms": r.response_time_ms,
            "schema_valid": r.schema_valid,
            "error_message": r.error_message,
            "timestamp": datetime.now().isoformat()
        } for r in results], f, indent=2)
    
    print(f"\n📄 Detailed results saved to: {results_file}")
    print(f"{status_emoji} Monitoring Status: {success_rate:.1f}% success rate")
    
    return success_rate >= 80

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)

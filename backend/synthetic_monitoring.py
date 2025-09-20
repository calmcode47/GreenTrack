#!/usr/bin/env python3
"""
Synthetic Monitoring for Auth Endpoints
Continuous monitoring with alerting for 200/401/403 behavior and schema validation
"""

import asyncio
import aiohttp
import json
import time
import logging
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta
import smtplib
from email.mime.text import MimeText
from email.mime.multipart import MimeMultipart

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class MonitoringResult:
    """Result of a monitoring check"""
    endpoint: str
    test_type: str
    status_code: int
    expected_status: int
    response_time_ms: float
    success: bool
    error_message: Optional[str] = None
    schema_valid: Optional[bool] = None
    timestamp: datetime = None
    
    def __post_init__(self):
        if self.timestamp is None:
            self.timestamp = datetime.utcnow()

@dataclass
class AlertConfig:
    """Alert configuration"""
    email_recipients: List[str]
    smtp_server: str = "localhost"
    smtp_port: int = 587
    smtp_username: Optional[str] = None
    smtp_password: Optional[str] = None
    error_threshold: int = 3  # Number of consecutive failures before alert
    
class SchemaValidator:
    """Validates API response schemas"""
    
    @staticmethod
    def validate_users_me_schema(data: Dict[str, Any]) -> bool:
        """Validate /users/me/ response schema"""
        required_fields = ["username", "email", "full_name", "disabled"]
        return all(field in data for field in required_fields)
    
    @staticmethod
    def validate_api_auth_me_schema(data: Dict[str, Any]) -> bool:
        """Validate /api/auth/me response schema"""
        if "data" not in data or "user" not in data["data"]:
            return False
        
        user_data = data["data"]["user"]
        required_fields = ["id", "name", "email", "username", "full_name", "disabled"]
        return all(field in user_data for field in required_fields)
    
    @staticmethod
    def validate_schema_parity(users_me_data: Dict[str, Any], api_auth_me_data: Dict[str, Any]) -> bool:
        """Validate that both endpoints return equivalent user data"""
        if not api_auth_me_data.get("data", {}).get("user"):
            return False
        
        api_user = api_auth_me_data["data"]["user"]
        
        # Check key field equivalence
        return (
            users_me_data.get("email") == api_user.get("email") and
            users_me_data.get("username") == api_user.get("username") and
            users_me_data.get("full_name") == api_user.get("full_name") and
            users_me_data.get("disabled") == api_user.get("disabled")
        )

class SyntheticMonitor:
    """Synthetic monitoring for auth endpoints"""
    
    def __init__(self, base_url: str = "http://localhost:8000", alert_config: Optional[AlertConfig] = None):
        self.base_url = base_url
        self.alert_config = alert_config
        self.consecutive_failures = {}
        self.test_user_credentials = None
        
    async def create_test_user(self, session: aiohttp.ClientSession) -> Optional[str]:
        """Create a test user and return auth token"""
        test_user = {
            "email": f"monitor_test_{int(time.time())}@greentrack.com",
            "password": "MonitorTest123!",
            "full_name": "Monitor Test User"
        }
        
        try:
            async with session.post(
                f"{self.base_url}/api/auth/register",
                json=test_user,
                headers={"Content-Type": "application/json"}
            ) as response:
                if response.status == 200:
                    data = await response.json()
                    self.test_user_credentials = test_user
                    return data["data"]["token"]
        except Exception as e:
            logger.error(f"Failed to create test user: {e}")
        
        return None
    
    async def test_unauthenticated_access(self, session: aiohttp.ClientSession) -> List[MonitoringResult]:
        """Test that unauthenticated requests return 401"""
        results = []
        endpoints = ["/users/me/", "/api/auth/me"]
        
        for endpoint in endpoints:
            start_time = time.time()
            
            try:
                async with session.get(f"{self.base_url}{endpoint}") as response:
                    response_time = (time.time() - start_time) * 1000
                    
                    success = response.status == 401
                    has_www_auth = "WWW-Authenticate" in response.headers
                    
                    results.append(MonitoringResult(
                        endpoint=endpoint,
                        test_type="unauthenticated_access",
                        status_code=response.status,
                        expected_status=401,
                        response_time_ms=response_time,
                        success=success and has_www_auth,
                        error_message=None if success else f"Expected 401, got {response.status}"
                    ))
                    
            except Exception as e:
                results.append(MonitoringResult(
                    endpoint=endpoint,
                    test_type="unauthenticated_access",
                    status_code=0,
                    expected_status=401,
                    response_time_ms=0,
                    success=False,
                    error_message=str(e)
                ))
        
        return results
    
    async def test_invalid_token_access(self, session: aiohttp.ClientSession) -> List[MonitoringResult]:
        """Test that invalid tokens return 401"""
        results = []
        endpoints = ["/users/me/", "/api/auth/me"]
        invalid_token = "invalid_token_12345"
        
        for endpoint in endpoints:
            start_time = time.time()
            
            try:
                headers = {"Authorization": f"Bearer {invalid_token}"}
                async with session.get(f"{self.base_url}{endpoint}", headers=headers) as response:
                    response_time = (time.time() - start_time) * 1000
                    
                    success = response.status == 401
                    
                    results.append(MonitoringResult(
                        endpoint=endpoint,
                        test_type="invalid_token_access",
                        status_code=response.status,
                        expected_status=401,
                        response_time_ms=response_time,
                        success=success,
                        error_message=None if success else f"Expected 401, got {response.status}"
                    ))
                    
            except Exception as e:
                results.append(MonitoringResult(
                    endpoint=endpoint,
                    test_type="invalid_token_access",
                    status_code=0,
                    expected_status=401,
                    response_time_ms=0,
                    success=False,
                    error_message=str(e)
                ))
        
        return results
    
    async def test_valid_authentication(self, session: aiohttp.ClientSession, token: str) -> List[MonitoringResult]:
        """Test valid authentication and schema validation"""
        results = []
        endpoints = ["/users/me/", "/api/auth/me"]
        headers = {"Authorization": f"Bearer {token}"}
        
        responses_data = {}
        
        for endpoint in endpoints:
            start_time = time.time()
            
            try:
                async with session.get(f"{self.base_url}{endpoint}", headers=headers) as response:
                    response_time = (time.time() - start_time) * 1000
                    
                    success = response.status == 200
                    schema_valid = False
                    
                    if success:
                        data = await response.json()
                        responses_data[endpoint] = data
                        
                        # Validate schema
                        if endpoint == "/users/me/":
                            schema_valid = SchemaValidator.validate_users_me_schema(data)
                        elif endpoint == "/api/auth/me":
                            schema_valid = SchemaValidator.validate_api_auth_me_schema(data)
                    
                    results.append(MonitoringResult(
                        endpoint=endpoint,
                        test_type="valid_authentication",
                        status_code=response.status,
                        expected_status=200,
                        response_time_ms=response_time,
                        success=success,
                        schema_valid=schema_valid,
                        error_message=None if success else f"Expected 200, got {response.status}"
                    ))
                    
            except Exception as e:
                results.append(MonitoringResult(
                    endpoint=endpoint,
                    test_type="valid_authentication",
                    status_code=0,
                    expected_status=200,
                    response_time_ms=0,
                    success=False,
                    schema_valid=False,
                    error_message=str(e)
                ))
        
        # Test schema parity
        if len(responses_data) == 2:
            parity_valid = SchemaValidator.validate_schema_parity(
                responses_data["/users/me/"],
                responses_data["/api/auth/me"]
            )
            
            results.append(MonitoringResult(
                endpoint="schema_parity",
                test_type="schema_parity_check",
                status_code=200 if parity_valid else 500,
                expected_status=200,
                response_time_ms=0,
                success=parity_valid,
                schema_valid=parity_valid,
                error_message=None if parity_valid else "Schema parity validation failed"
            ))
        
        return results
    
    async def run_monitoring_cycle(self) -> List[MonitoringResult]:
        """Run a complete monitoring cycle"""
        logger.info("Starting synthetic monitoring cycle")
        
        async with aiohttp.ClientSession() as session:
            all_results = []
            
            # Test unauthenticated access
            results = await self.test_unauthenticated_access(session)
            all_results.extend(results)
            
            # Test invalid token access
            results = await self.test_invalid_token_access(session)
            all_results.extend(results)
            
            # Create test user and test valid authentication
            token = await self.create_test_user(session)
            if token:
                results = await self.test_valid_authentication(session, token)
                all_results.extend(results)
            else:
                logger.error("Failed to create test user for valid authentication tests")
            
            return all_results
    
    def check_alert_conditions(self, results: List[MonitoringResult]):
        """Check if alert conditions are met"""
        if not self.alert_config:
            return
        
        for result in results:
            key = f"{result.endpoint}_{result.test_type}"
            
            if not result.success:
                self.consecutive_failures[key] = self.consecutive_failures.get(key, 0) + 1
                
                if self.consecutive_failures[key] >= self.alert_config.error_threshold:
                    self.send_alert(result)
            else:
                self.consecutive_failures[key] = 0
    
    def send_alert(self, result: MonitoringResult):
        """Send alert notification"""
        if not self.alert_config or not self.alert_config.email_recipients:
            return
        
        subject = f"🚨 GreenTrack Auth Monitoring Alert: {result.endpoint}"
        
        body = f"""
        Alert: Authentication endpoint monitoring failure
        
        Endpoint: {result.endpoint}
        Test Type: {result.test_type}
        Status Code: {result.status_code} (expected: {result.expected_status})
        Error: {result.error_message}
        Timestamp: {result.timestamp}
        Consecutive Failures: {self.consecutive_failures.get(f"{result.endpoint}_{result.test_type}", 0)}
        
        Please investigate immediately.
        """
        
        try:
            msg = MimeMultipart()
            msg['From'] = self.alert_config.smtp_username or "monitoring@greentrack.com"
            msg['To'] = ", ".join(self.alert_config.email_recipients)
            msg['Subject'] = subject
            
            msg.attach(MimeText(body, 'plain'))
            
            server = smtplib.SMTP(self.alert_config.smtp_server, self.alert_config.smtp_port)
            if self.alert_config.smtp_username:
                server.starttls()
                server.login(self.alert_config.smtp_username, self.alert_config.smtp_password)
            
            server.send_message(msg)
            server.quit()
            
            logger.info(f"Alert sent for {result.endpoint}")
            
        except Exception as e:
            logger.error(f"Failed to send alert: {e}")
    
    async def continuous_monitoring(self, interval_seconds: int = 300):
        """Run continuous monitoring with specified interval"""
        logger.info(f"Starting continuous monitoring (interval: {interval_seconds}s)")
        
        while True:
            try:
                results = await self.run_monitoring_cycle()
                
                # Log results
                success_count = sum(1 for r in results if r.success)
                total_count = len(results)
                
                logger.info(f"Monitoring cycle complete: {success_count}/{total_count} checks passed")
                
                # Check for alerts
                self.check_alert_conditions(results)
                
                # Save results to file
                with open(f"monitoring_results_{int(time.time())}.json", "w") as f:
                    json.dump([asdict(r) for r in results], f, indent=2, default=str)
                
            except Exception as e:
                logger.error(f"Monitoring cycle failed: {e}")
            
            await asyncio.sleep(interval_seconds)

async def main():
    """Run synthetic monitoring"""
    # Configure alerts (optional)
    alert_config = AlertConfig(
        email_recipients=["admin@greentrack.com"],
        smtp_server="localhost",
        error_threshold=2
    )
    
    monitor = SyntheticMonitor(
        base_url="http://localhost:8000",
        alert_config=alert_config
    )
    
    # Run single monitoring cycle
    results = await monitor.run_monitoring_cycle()
    
    print("\n" + "="*80)
    print("🔍 SYNTHETIC MONITORING RESULTS")
    print("="*80)
    
    for result in results:
        status = "✅" if result.success else "❌"
        schema_status = ""
        if result.schema_valid is not None:
            schema_status = f" | Schema: {'✅' if result.schema_valid else '❌'}"
        
        print(f"{status} {result.endpoint} ({result.test_type}): {result.status_code} "
              f"({result.response_time_ms:.1f}ms){schema_status}")
        
        if result.error_message:
            print(f"   Error: {result.error_message}")
    
    success_rate = sum(1 for r in results if r.success) / len(results) * 100
    print(f"\n🎯 Overall Success Rate: {success_rate:.1f}%")
    
    if success_rate >= 90:
        print("🎉 All systems operational!")
    elif success_rate >= 70:
        print("⚠️  Some issues detected")
    else:
        print("🚨 Critical issues - immediate attention required")

if __name__ == "__main__":
    asyncio.run(main())

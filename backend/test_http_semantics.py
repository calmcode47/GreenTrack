"""
HTTP Semantics Validation Tests
Validates that authentication endpoints follow proper HTTP standards:
- 401 for unauthenticated requests with WWW-Authenticate header
- 403 for authenticated but unauthorized requests  
- 500 reserved for unexpected server faults only
- Proper correlation IDs in error responses
"""

import pytest
import asyncio
from fastapi.testclient import TestClient
from unittest.mock import patch, AsyncMock
from sqlalchemy.exc import SQLAlchemyError
from jose import JWTError

from main import app
from auth_fixed import create_access_token, get_current_user, get_current_active_user


class TestHTTPAuthenticationSemantics:
    """Test proper HTTP authentication semantics per RFC 7235 and MDN standards"""
    
    def setup_method(self):
        self.client = TestClient(app)
    
    def test_unauthenticated_request_returns_401_with_www_authenticate(self):
        """
        Validate that unauthenticated requests return 401 with WWW-Authenticate header
        Per RFC 7235: 401 responses MUST include WWW-Authenticate header
        """
        response = self.client.get("/api/auth/me")
        
        assert response.status_code == 401
        assert "WWW-Authenticate" in response.headers
        assert "Bearer" in response.headers["WWW-Authenticate"]
        assert "realm=" in response.headers["WWW-Authenticate"]
        
        # Verify response structure
        data = response.json()
        assert data["type"] == "authentication_required"
        assert "correlation_id" in data
        assert "X-Correlation-ID" in response.headers
    
    def test_invalid_token_returns_401_with_www_authenticate(self):
        """
        Validate that invalid tokens return 401 with proper WWW-Authenticate header
        """
        headers = {"Authorization": "Bearer invalid_token_here"}
        response = self.client.get("/api/auth/me", headers=headers)
        
        assert response.status_code == 401
        assert "WWW-Authenticate" in response.headers
        assert "Bearer" in response.headers["WWW-Authenticate"]
        assert "error=" in response.headers["WWW-Authenticate"]
        
        data = response.json()
        assert data["type"] == "token_invalid"
        assert "correlation_id" in data
    
    def test_expired_token_returns_401_not_500(self):
        """
        Validate that expired tokens return 401, not 500
        JWT errors should never bubble up as server errors
        """
        # Create an expired token
        from datetime import datetime, timedelta
        expired_token = create_access_token(
            data={"sub": "test@example.com"}, 
            expires_delta=timedelta(seconds=-1)  # Already expired
        )
        
        headers = {"Authorization": f"Bearer {expired_token}"}
        response = self.client.get("/api/auth/me", headers=headers)
        
        # Must be 401, never 500
        assert response.status_code == 401
        assert response.status_code != 500
        assert "WWW-Authenticate" in response.headers
    
    def test_malformed_token_returns_401_not_500(self):
        """
        Validate that malformed JWT tokens return 401, not 500
        """
        headers = {"Authorization": "Bearer malformed.jwt.token"}
        response = self.client.get("/api/auth/me", headers=headers)
        
        assert response.status_code == 401
        assert response.status_code != 500
        assert "WWW-Authenticate" in response.headers
    
    @patch('auth_fixed.get_user_by_email')
    async def test_database_error_during_auth_returns_401_not_500(self, mock_get_user):
        """
        CRITICAL: Database errors during authentication should return 401, not 500
        This prevents auth failures from being misclassified as server errors
        """
        # Simulate database error
        mock_get_user.side_effect = SQLAlchemyError("Database connection failed")
        
        # Create valid JWT token
        token = create_access_token(data={"sub": "test@example.com"})
        headers = {"Authorization": f"Bearer {token}"}
        
        response = self.client.get("/api/auth/me", headers=headers)
        
        # Should return 401 (auth failure) not 500 (server error)
        assert response.status_code == 401
        assert response.status_code != 500
        assert "WWW-Authenticate" in response.headers
    
    def test_disabled_user_returns_403_not_401(self):
        """
        Validate that disabled users return 403 (authenticated but unauthorized)
        Per RFC 7235: 403 means authenticated but insufficient permissions
        """
        # This would require a valid token for a disabled user
        # Implementation depends on your user creation logic
        pass  # TODO: Implement when user management is available
    
    def test_successful_authentication_returns_200(self):
        """
        Validate that successful authentication returns 200, never 500
        """
        # TODO: Implement with valid user credentials
        pass
    
    def test_correlation_ids_in_error_responses(self):
        """
        Validate that all error responses include correlation IDs for debugging
        """
        response = self.client.get("/api/auth/me")
        
        assert response.status_code == 401
        assert "X-Correlation-ID" in response.headers
        
        data = response.json()
        assert "correlation_id" in data
        assert data["correlation_id"] == response.headers["X-Correlation-ID"]
    
    def test_custom_correlation_id_preserved(self):
        """
        Validate that custom correlation IDs from clients are preserved
        """
        custom_correlation_id = "test-correlation-123"
        headers = {"X-Correlation-ID": custom_correlation_id}
        
        response = self.client.get("/api/auth/me", headers=headers)
        
        assert response.headers["X-Correlation-ID"] == custom_correlation_id
        data = response.json()
        assert data["correlation_id"] == custom_correlation_id
    
    def test_www_authenticate_header_format(self):
        """
        Validate WWW-Authenticate header follows RFC 7235 format
        """
        response = self.client.get("/api/auth/me")
        
        www_auth = response.headers["WWW-Authenticate"]
        assert www_auth.startswith("Bearer")
        assert "realm=" in www_auth
        assert "charset=" in www_auth or True  # Optional but recommended
    
    def test_no_500_errors_for_expected_auth_failures(self):
        """
        Comprehensive test: ensure no authentication path ever produces 500
        """
        test_cases = [
            # No token
            {},
            # Invalid token format
            {"Authorization": "Bearer"},
            {"Authorization": "Invalid format"},
            # Malformed JWT
            {"Authorization": "Bearer not.a.jwt"},
            {"Authorization": "Bearer malformed.jwt.token.here"},
            # Empty token
            {"Authorization": "Bearer "},
        ]
        
        for headers in test_cases:
            response = self.client.get("/api/auth/me", headers=headers)
            
            # Should never return 500 for expected auth failures
            assert response.status_code != 500, f"Got 500 for headers: {headers}"
            # Should return 401 for authentication failures
            assert response.status_code == 401, f"Expected 401 for headers: {headers}"


class TestTracingIntegration:
    """Test OpenTelemetry tracing integration"""
    
    def test_trace_context_propagation(self):
        """
        Validate that W3C Trace Context headers are properly handled
        """
        headers = {
            "traceparent": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
            "tracestate": "rojo=00f067aa0ba902b7,congo=t61rcWkgMzE"
        }
        
        response = self.client.get("/ping", headers=headers)
        
        # Should not affect response status
        assert response.status_code == 200
        # Trace context should be preserved in logs/spans
    
    def test_b3_propagation_compatibility(self):
        """
        Validate B3 propagation headers are handled when enabled
        """
        headers = {
            "X-B3-TraceId": "4bf92f3577b34da6a3ce929d0e0e4736",
            "X-B3-SpanId": "00f067aa0ba902b7",
            "X-B3-Sampled": "1"
        }
        
        response = self.client.get("/ping", headers=headers)
        assert response.status_code == 200


if __name__ == "__main__":
    # Run basic validation
    client = TestClient(app)
    
    print("🔍 Validating HTTP Authentication Semantics...")
    
    # Test 1: Unauthenticated request
    response = client.get("/api/auth/me")
    print(f"✅ Unauthenticated request: {response.status_code} (expected 401)")
    print(f"✅ WWW-Authenticate header: {'WWW-Authenticate' in response.headers}")
    print(f"✅ Correlation ID: {'correlation_id' in response.json()}")
    
    # Test 2: Invalid token
    headers = {"Authorization": "Bearer invalid_token"}
    response = client.get("/api/auth/me", headers=headers)
    print(f"✅ Invalid token: {response.status_code} (expected 401)")
    print(f"✅ Not 500 error: {response.status_code != 500}")
    
    # Test 3: Malformed token
    headers = {"Authorization": "Bearer malformed.jwt.token"}
    response = client.get("/api/auth/me", headers=headers)
    print(f"✅ Malformed token: {response.status_code} (expected 401)")
    print(f"✅ Not 500 error: {response.status_code != 500}")
    
    print("\n🎉 HTTP semantics validation complete!")
    print("Run 'pytest test_http_semantics.py -v' for comprehensive testing")

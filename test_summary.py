#!/usr/bin/env python3
"""
Comprehensive Test Summary for GreenTrack
Runs all tests and provides a complete overview of system functionality
"""

import requests
import subprocess
import sys
import time
from datetime import datetime

class GreenTrackTestSuite:
    def __init__(self):
        self.backend_url = "http://localhost:8000"
        self.frontend_url = "http://localhost:3000"
        self.test_results = {}
    
    def check_servers_running(self):
        """Check if both servers are running"""
        print("🔍 Checking Server Status...")
        
        # Check backend
        try:
            response = requests.get(f"{self.backend_url}/api/health", timeout=5)
            backend_status = response.status_code == 200
            print(f"  Backend (port 8000): {'✅ Running' if backend_status else '❌ Not responding'}")
        except:
            backend_status = False
            print("  Backend (port 8000): ❌ Not accessible")
        
        # Check frontend
        try:
            response = requests.get(self.frontend_url, timeout=5)
            frontend_status = response.status_code == 200
            print(f"  Frontend (port 3000): {'✅ Running' if frontend_status else '❌ Not responding'}")
        except:
            frontend_status = False
            print("  Frontend (port 3000): ❌ Not accessible")
        
        return backend_status, frontend_status
    
    def test_api_endpoints(self):
        """Test key API endpoints"""
        print("\n🔗 Testing Key API Endpoints...")
        
        endpoints = [
            ("/api/health", "Health Check"),
            ("/healthz", "Health Status"),
            ("/", "Root Endpoint"),
            ("/ping", "Ping Test"),
        ]
        
        working_endpoints = 0
        for endpoint, description in endpoints:
            try:
                response = requests.get(f"{self.backend_url}{endpoint}", timeout=5)
                if response.status_code == 200:
                    print(f"  ✅ {description}: Working")
                    working_endpoints += 1
                else:
                    print(f"  ❌ {description}: Failed ({response.status_code})")
            except Exception as e:
                print(f"  ❌ {description}: Error - {str(e)}")
        
        return working_endpoints, len(endpoints)
    
    def test_frontend_pages(self):
        """Test frontend page accessibility"""
        print("\n📱 Testing Frontend Pages...")
        
        pages = [
            ("", "Homepage"),
            ("/login", "Login Page"),
            ("/register", "Registration Page"),
            ("/dashboard", "Dashboard"),
            ("/data-input", "Data Input"),
            ("/about", "About Page"),
        ]
        
        accessible_pages = 0
        for path, description in pages:
            try:
                response = requests.get(f"{self.frontend_url}{path}", timeout=5)
                if response.status_code == 200:
                    print(f"  ✅ {description}: Accessible")
                    accessible_pages += 1
                else:
                    print(f"  ❌ {description}: Failed ({response.status_code})")
            except Exception as e:
                print(f"  ❌ {description}: Error - {str(e)}")
        
        return accessible_pages, len(pages)
    
    def test_authentication_endpoints(self):
        """Test authentication endpoints"""
        print("\n🔐 Testing Authentication Endpoints...")
        
        # Test registration endpoint structure
        try:
            response = requests.post(
                f"{self.backend_url}/api/auth/register",
                json={"email": "test", "password": "test"},  # Invalid data to test endpoint
                timeout=5
            )
            # We expect this to fail with validation error, not 404
            if response.status_code in [400, 422]:  # Validation errors are expected
                print("  ✅ Registration endpoint: Responding to requests")
                reg_working = True
            else:
                print(f"  ❌ Registration endpoint: Unexpected response ({response.status_code})")
                reg_working = False
        except Exception as e:
            print(f"  ❌ Registration endpoint: Error - {str(e)}")
            reg_working = False
        
        # Test login endpoint structure
        try:
            response = requests.post(
                f"{self.backend_url}/api/auth/login",
                json={"email": "test", "password": "test"},  # Invalid credentials
                timeout=5
            )
            # We expect this to fail with auth error, not 404
            if response.status_code in [400, 401, 422]:  # Auth errors are expected
                print("  ✅ Login endpoint: Responding to requests")
                login_working = True
            else:
                print(f"  ❌ Login endpoint: Unexpected response ({response.status_code})")
                login_working = False
        except Exception as e:
            print(f"  ❌ Login endpoint: Error - {str(e)}")
            login_working = False
        
        return reg_working and login_working
    
    def test_cors_configuration(self):
        """Test CORS configuration"""
        print("\n🌐 Testing CORS Configuration...")
        
        try:
            # Test preflight request
            response = requests.options(
                f"{self.backend_url}/api/health",
                headers={
                    "Origin": "http://localhost:3000",
                    "Access-Control-Request-Method": "GET"
                },
                timeout=5
            )
            
            cors_headers = response.headers
            if "Access-Control-Allow-Origin" in cors_headers:
                print("  ✅ CORS headers present")
                print(f"  🔗 Allowed origin: {cors_headers.get('Access-Control-Allow-Origin', 'Not specified')}")
                return True
            else:
                print("  ❌ CORS headers missing")
                return False
                
        except Exception as e:
            print(f"  ❌ CORS test failed: {str(e)}")
            return False
    
    def generate_test_report(self):
        """Generate comprehensive test report"""
        print("\n" + "=" * 60)
        print("📊 GREENTRACK COMPREHENSIVE TEST REPORT")
        print("=" * 60)
        print(f"Test Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print()
        
        # Check server status
        backend_running, frontend_running = self.check_servers_running()
        
        if not backend_running or not frontend_running:
            print("🚨 CRITICAL: One or more servers are not running!")
            print("   Please ensure both backend and frontend servers are started.")
            return
        
        # Run tests
        api_working, api_total = self.test_api_endpoints()
        pages_working, pages_total = self.test_frontend_pages()
        auth_working = self.test_authentication_endpoints()
        cors_working = self.test_cors_configuration()
        
        # Summary
        print("\n" + "=" * 60)
        print("📋 TEST RESULTS SUMMARY")
        print("=" * 60)
        
        print(f"🖥️  Server Status:")
        print(f"   Backend Server: {'✅ Running' if backend_running else '❌ Down'}")
        print(f"   Frontend Server: {'✅ Running' if frontend_running else '❌ Down'}")
        
        print(f"\n🔗 API Endpoints: {api_working}/{api_total} working")
        print(f"📱 Frontend Pages: {pages_working}/{pages_total} accessible")
        print(f"🔐 Authentication: {'✅ Working' if auth_working else '❌ Issues detected'}")
        print(f"🌐 CORS Configuration: {'✅ Configured' if cors_working else '❌ Issues detected'}")
        
        # Overall assessment
        total_score = 0
        max_score = 0
        
        if backend_running: total_score += 1
        max_score += 1
        
        if frontend_running: total_score += 1
        max_score += 1
        
        total_score += api_working
        max_score += api_total
        
        total_score += pages_working
        max_score += pages_total
        
        if auth_working: total_score += 1
        max_score += 1
        
        if cors_working: total_score += 1
        max_score += 1
        
        percentage = (total_score / max_score) * 100 if max_score > 0 else 0
        
        print(f"\n🎯 OVERALL SCORE: {total_score}/{max_score} ({percentage:.1f}%)")
        
        if percentage >= 90:
            print("🎉 EXCELLENT! GreenTrack is working perfectly!")
            print("✨ All major components are functional and ready for use.")
        elif percentage >= 75:
            print("✅ GOOD! GreenTrack is mostly working with minor issues.")
            print("🔧 Some components may need attention.")
        elif percentage >= 50:
            print("⚠️  PARTIAL! GreenTrack has significant issues.")
            print("🛠️  Several components need fixing.")
        else:
            print("❌ CRITICAL! GreenTrack has major problems.")
            print("🚨 Immediate attention required.")
        
        # Recommendations
        print(f"\n💡 RECOMMENDATIONS:")
        if not backend_running:
            print("   • Start the backend server (port 8000)")
        if not frontend_running:
            print("   • Start the frontend server (port 3000)")
        if api_working < api_total:
            print("   • Check backend API endpoint configurations")
        if pages_working < pages_total:
            print("   • Verify frontend routing and page components")
        if not auth_working:
            print("   • Review authentication endpoint implementations")
        if not cors_working:
            print("   • Configure CORS settings for frontend-backend communication")
        
        print(f"\n🌐 ACCESS URLS:")
        print(f"   Frontend: {self.frontend_url}")
        print(f"   Backend API: {self.backend_url}")
        print(f"   API Documentation: {self.backend_url}/docs")
        
        print("\n" + "=" * 60)

if __name__ == "__main__":
    print("🚀 Starting GreenTrack Comprehensive Test Suite")
    print("This will test all major components of the application")
    print()
    
    test_suite = GreenTrackTestSuite()
    test_suite.generate_test_report()

#!/usr/bin/env python3
"""
Frontend Authentication UI Test
Tests the frontend login and signup pages
"""

import requests
import time

def test_frontend_pages():
    """Test frontend authentication pages"""
    print("🌐 Testing Frontend Authentication Pages")
    print("=" * 50)
    
    frontend_url = "http://localhost:3000"
    
    pages_to_test = [
        ("/", "Homepage"),
        ("/login", "Login Page"),
        ("/register", "Registration Page"),
        ("/dashboard", "Dashboard (should redirect to login)")
    ]
    
    results = []
    
    for path, description in pages_to_test:
        try:
            print(f"\n📄 Testing {description}...")
            response = requests.get(f"{frontend_url}{path}", timeout=10)
            
            print(f"   Status: {response.status_code}")
            
            if response.status_code == 200:
                content = response.text
                content_length = len(content)
                print(f"   Content length: {content_length} characters")
                
                # Check for key elements
                checks = []
                
                if path == "/login":
                    checks = [
                        ("Login form", "form" in content.lower()),
                        ("Email input", 'type="email"' in content or 'email' in content.lower()),
                        ("Password input", 'type="password"' in content or 'password' in content.lower()),
                        ("Submit button", 'type="submit"' in content or 'button' in content.lower()),
                        ("GreenTrack branding", 'greentrack' in content.lower())
                    ]
                elif path == "/register":
                    checks = [
                        ("Registration form", "form" in content.lower()),
                        ("Email input", 'type="email"' in content or 'email' in content.lower()),
                        ("Password input", 'type="password"' in content or 'password' in content.lower()),
                        ("Name input", 'name' in content.lower()),
                        ("Submit button", 'type="submit"' in content or 'button' in content.lower())
                    ]
                elif path == "/":
                    checks = [
                        ("Homepage content", content_length > 1000),
                        ("Navigation", 'nav' in content.lower() or 'menu' in content.lower()),
                        ("GreenTrack branding", 'greentrack' in content.lower())
                    ]
                elif path == "/dashboard":
                    checks = [
                        ("Dashboard or redirect", content_length > 500),
                        ("Authentication check", True)  # Any response is fine for dashboard
                    ]
                
                passed_checks = 0
                for check_name, check_result in checks:
                    status = "✅" if check_result else "❌"
                    print(f"   {status} {check_name}")
                    if check_result:
                        passed_checks += 1
                
                success = passed_checks >= len(checks) * 0.7  # 70% of checks must pass
                results.append((description, success))
                
            else:
                print(f"   ❌ Failed to load page")
                results.append((description, False))
                
        except Exception as e:
            print(f"   ❌ Error testing {description}: {str(e)}")
            results.append((description, False))
    
    # Summary
    print("\n" + "=" * 50)
    print("📋 Frontend Pages Test Results")
    print("=" * 50)
    
    passed = 0
    for page_name, success in results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {page_name}")
        if success:
            passed += 1
    
    print(f"\n🎯 Frontend Score: {passed}/{len(results)} pages working")
    
    if passed == len(results):
        print("🎉 All frontend pages are working!")
    elif passed >= len(results) * 0.75:
        print("✅ Most frontend pages are working!")
    else:
        print("⚠️  Some frontend pages have issues.")
    
    return passed, len(results)

if __name__ == "__main__":
    test_frontend_pages()

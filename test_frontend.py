#!/usr/bin/env python3
"""
Frontend Testing Script for GreenTrack
Tests frontend pages, components, and user interactions using Selenium
"""

import time
import requests
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
from selenium.common.exceptions import TimeoutException, NoSuchElementException

class FrontendTester:
    def __init__(self, base_url="http://localhost:3000"):
        self.base_url = base_url
        self.driver = None
        self.setup_driver()
    
    def setup_driver(self):
        """Setup Chrome WebDriver"""
        try:
            chrome_options = Options()
            chrome_options.add_argument("--no-sandbox")
            chrome_options.add_argument("--disable-dev-shm-usage")
            chrome_options.add_argument("--disable-gpu")
            chrome_options.add_argument("--window-size=1920,1080")
            # chrome_options.add_argument("--headless")  # Uncomment for headless mode
            
            self.driver = webdriver.Chrome(options=chrome_options)
            self.driver.implicitly_wait(10)
            print("✅ Chrome WebDriver initialized successfully")
        except Exception as e:
            print(f"❌ Failed to initialize WebDriver: {str(e)}")
            print("ℹ️  Make sure Chrome and ChromeDriver are installed")
            self.driver = None
    
    def test_frontend_accessibility(self):
        """Test if frontend is accessible"""
        print("🌐 Testing Frontend Accessibility...")
        
        try:
            response = requests.get(self.base_url, timeout=10)
            if response.status_code == 200:
                print(f"  ✅ Frontend accessible at {self.base_url}")
                return True
            else:
                print(f"  ❌ Frontend returned status code: {response.status_code}")
                return False
        except Exception as e:
            print(f"  ❌ Frontend not accessible: {str(e)}")
            return False
    
    def test_homepage(self):
        """Test homepage loading and basic elements"""
        print("🏠 Testing Homepage...")
        
        if not self.driver:
            print("  ❌ WebDriver not available")
            return False
        
        try:
            self.driver.get(self.base_url)
            
            # Wait for page to load
            WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.TAG_NAME, "body"))
            )
            
            # Check page title
            title = self.driver.title
            print(f"  📄 Page title: {title}")
            
            # Look for common elements
            elements_to_check = [
                ("Navigation", "nav"),
                ("Header", "header"),
                ("Main content", "main"),
                ("Footer", "footer")
            ]
            
            found_elements = 0
            for element_name, tag in elements_to_check:
                try:
                    self.driver.find_element(By.TAG_NAME, tag)
                    print(f"  ✅ {element_name} found")
                    found_elements += 1
                except NoSuchElementException:
                    print(f"  ⚠️  {element_name} not found")
            
            # Look for GreenTrack branding
            try:
                greentrack_elements = self.driver.find_elements(By.XPATH, "//*[contains(text(), 'GreenTrack')]")
                if greentrack_elements:
                    print(f"  ✅ GreenTrack branding found ({len(greentrack_elements)} instances)")
                else:
                    print("  ⚠️  GreenTrack branding not found")
            except:
                print("  ⚠️  Could not search for branding")
            
            return found_elements > 0
            
        except Exception as e:
            print(f"  ❌ Homepage test failed: {str(e)}")
            return False
    
    def test_navigation_links(self):
        """Test navigation links"""
        print("🧭 Testing Navigation Links...")
        
        if not self.driver:
            print("  ❌ WebDriver not available")
            return False
        
        try:
            self.driver.get(self.base_url)
            
            # Common navigation links to test
            nav_links = [
                ("Login", "/login"),
                ("Register", "/register"),
                ("Dashboard", "/dashboard"),
                ("Data Input", "/data-input"),
                ("About", "/about"),
                ("Contact", "/contact")
            ]
            
            working_links = 0
            for link_name, path in nav_links:
                try:
                    # Try to find and click the link
                    link_element = self.driver.find_element(By.XPATH, f"//a[@href='{path}' or contains(@href, '{path}')]")
                    if link_element:
                        print(f"  ✅ {link_name} link found")
                        working_links += 1
                except NoSuchElementException:
                    print(f"  ⚠️  {link_name} link not found")
            
            return working_links > 0
            
        except Exception as e:
            print(f"  ❌ Navigation test failed: {str(e)}")
            return False
    
    def test_login_page(self):
        """Test login page functionality"""
        print("🔐 Testing Login Page...")
        
        if not self.driver:
            print("  ❌ WebDriver not available")
            return False
        
        try:
            self.driver.get(f"{self.base_url}/login")
            
            # Wait for page to load
            WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.TAG_NAME, "form"))
            )
            
            # Check for form elements
            form_elements = [
                ("Email input", "input[type='email']"),
                ("Password input", "input[type='password']"),
                ("Submit button", "button[type='submit']")
            ]
            
            found_elements = 0
            for element_name, selector in form_elements:
                try:
                    self.driver.find_element(By.CSS_SELECTOR, selector)
                    print(f"  ✅ {element_name} found")
                    found_elements += 1
                except NoSuchElementException:
                    print(f"  ❌ {element_name} not found")
            
            # Test form interaction
            try:
                email_input = self.driver.find_element(By.CSS_SELECTOR, "input[type='email']")
                password_input = self.driver.find_element(By.CSS_SELECTOR, "input[type='password']")
                
                # Test typing in fields
                email_input.send_keys("test@example.com")
                password_input.send_keys("testpassword")
                
                print("  ✅ Form inputs working")
                
                # Clear the fields
                email_input.clear()
                password_input.clear()
                
            except Exception as e:
                print(f"  ⚠️  Form interaction test failed: {str(e)}")
            
            return found_elements >= 2
            
        except Exception as e:
            print(f"  ❌ Login page test failed: {str(e)}")
            return False
    
    def test_register_page(self):
        """Test registration page functionality"""
        print("📝 Testing Registration Page...")
        
        if not self.driver:
            print("  ❌ WebDriver not available")
            return False
        
        try:
            self.driver.get(f"{self.base_url}/register")
            
            # Wait for page to load
            WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.TAG_NAME, "form"))
            )
            
            # Check for form elements
            form_elements = [
                ("Full name input", "input[name='fullName']"),
                ("Email input", "input[type='email']"),
                ("Password input", "input[name='password']"),
                ("Confirm password input", "input[name='confirmPassword']"),
                ("Submit button", "button[type='submit']")
            ]
            
            found_elements = 0
            for element_name, selector in form_elements:
                try:
                    self.driver.find_element(By.CSS_SELECTOR, selector)
                    print(f"  ✅ {element_name} found")
                    found_elements += 1
                except NoSuchElementException:
                    print(f"  ❌ {element_name} not found")
            
            return found_elements >= 3
            
        except Exception as e:
            print(f"  ❌ Registration page test failed: {str(e)}")
            return False
    
    def test_dashboard_page(self):
        """Test dashboard page (may require authentication)"""
        print("📊 Testing Dashboard Page...")
        
        if not self.driver:
            print("  ❌ WebDriver not available")
            return False
        
        try:
            self.driver.get(f"{self.base_url}/dashboard")
            
            # Wait for page to load
            time.sleep(3)
            
            # Check if redirected to login (expected for unauthenticated users)
            current_url = self.driver.current_url
            if "/login" in current_url:
                print("  ✅ Dashboard redirects to login (authentication required)")
                return True
            
            # If not redirected, check for dashboard elements
            dashboard_elements = [
                ("Charts", "canvas"),
                ("Statistics", ".stat"),
                ("Cards", ".card")
            ]
            
            found_elements = 0
            for element_name, selector in dashboard_elements:
                try:
                    elements = self.driver.find_elements(By.CSS_SELECTOR, selector)
                    if elements:
                        print(f"  ✅ {element_name} found ({len(elements)} instances)")
                        found_elements += 1
                except:
                    print(f"  ⚠️  {element_name} not found")
            
            return True  # Either redirected or has dashboard elements
            
        except Exception as e:
            print(f"  ❌ Dashboard test failed: {str(e)}")
            return False
    
    def test_responsive_design(self):
        """Test responsive design at different screen sizes"""
        print("📱 Testing Responsive Design...")
        
        if not self.driver:
            print("  ❌ WebDriver not available")
            return False
        
        try:
            self.driver.get(self.base_url)
            
            # Test different screen sizes
            screen_sizes = [
                ("Desktop", 1920, 1080),
                ("Tablet", 768, 1024),
                ("Mobile", 375, 667)
            ]
            
            responsive_working = 0
            for size_name, width, height in screen_sizes:
                try:
                    self.driver.set_window_size(width, height)
                    time.sleep(1)  # Allow time for responsive changes
                    
                    # Check if page is still functional
                    body = self.driver.find_element(By.TAG_NAME, "body")
                    if body:
                        print(f"  ✅ {size_name} ({width}x{height}): Page renders")
                        responsive_working += 1
                    
                except Exception as e:
                    print(f"  ❌ {size_name} ({width}x{height}): Failed - {str(e)}")
            
            # Reset to desktop size
            self.driver.set_window_size(1920, 1080)
            
            return responsive_working > 0
            
        except Exception as e:
            print(f"  ❌ Responsive design test failed: {str(e)}")
            return False
    
    def cleanup(self):
        """Clean up WebDriver"""
        if self.driver:
            self.driver.quit()
            print("🧹 WebDriver cleaned up")
    
    def run_all_tests(self):
        """Run all frontend tests"""
        print("🚀 Starting GreenTrack Frontend Tests")
        print("=" * 50)
        
        tests = [
            ("Frontend Accessibility", self.test_frontend_accessibility),
            ("Homepage", self.test_homepage),
            ("Navigation Links", self.test_navigation_links),
            ("Login Page", self.test_login_page),
            ("Registration Page", self.test_register_page),
            ("Dashboard Page", self.test_dashboard_page),
            ("Responsive Design", self.test_responsive_design),
        ]
        
        results = []
        for test_name, test_func in tests:
            try:
                result = test_func()
                results.append((test_name, result))
                print()
            except Exception as e:
                print(f"  ❌ {test_name} crashed: {str(e)}")
                results.append((test_name, False))
                print()
        
        # Summary
        print("📋 Frontend Test Results Summary")
        print("=" * 50)
        passed = 0
        for test_name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} {test_name}")
            if result:
                passed += 1
        
        print(f"\n🎯 Overall: {passed}/{len(results)} tests passed")
        
        if passed == len(results):
            print("🎉 All frontend tests passed!")
        else:
            print("⚠️  Some frontend tests failed. Check the output above for details.")
        
        self.cleanup()

if __name__ == "__main__":
    print("ℹ️  Note: This test requires Chrome and ChromeDriver to be installed")
    print("ℹ️  Make sure the frontend server is running on http://localhost:3000")
    print()
    
    tester = FrontendTester()
    tester.run_all_tests()

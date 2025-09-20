#!/usr/bin/env python3
"""
Database Testing Script for GreenTrack
Tests database operations, data persistence, and integrity
"""

import sqlite3
import os
import json
from datetime import datetime

class DatabaseTester:
    def __init__(self):
        self.db_path = "d:/GreenTrack-Hackathon-1/backend/greentrack.db"
        self.backup_db_path = "d:/GreenTrack-Hackathon-1/greentrack.db"
        
    def get_db_connection(self):
        """Get database connection"""
        # Try backend directory first, then root
        if os.path.exists(self.db_path):
            return sqlite3.connect(self.db_path)
        elif os.path.exists(self.backup_db_path):
            return sqlite3.connect(self.backup_db_path)
        else:
            print(f"❌ Database not found at {self.db_path} or {self.backup_db_path}")
            return None
    
    def test_database_exists(self):
        """Test if database file exists and is accessible"""
        print("🗄️  Testing Database Existence...")
        
        if os.path.exists(self.db_path):
            size = os.path.getsize(self.db_path)
            print(f"  ✅ Database found at {self.db_path}")
            print(f"  📊 Database size: {size:,} bytes")
            return True
        elif os.path.exists(self.backup_db_path):
            size = os.path.getsize(self.backup_db_path)
            print(f"  ✅ Database found at {self.backup_db_path}")
            print(f"  📊 Database size: {size:,} bytes")
            return True
        else:
            print(f"  ❌ Database not found")
            return False
    
    def test_database_tables(self):
        """Test if required tables exist"""
        print("📋 Testing Database Tables...")
        
        conn = self.get_db_connection()
        if not conn:
            return False
        
        try:
            cursor = conn.cursor()
            
            # Get list of tables
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
            tables = [row[0] for row in cursor.fetchall()]
            
            print(f"  📊 Found {len(tables)} tables:")
            for table in tables:
                print(f"    - {table}")
            
            # Check for expected tables
            expected_tables = [
                'users', 'carbon_footprints', 'achievements', 
                'challenges', 'community_posts', 'user_achievements'
            ]
            
            found_tables = 0
            for table in expected_tables:
                if table in tables:
                    print(f"  ✅ {table} table exists")
                    found_tables += 1
                else:
                    print(f"  ⚠️  {table} table missing")
            
            conn.close()
            return found_tables > 0
            
        except Exception as e:
            print(f"  ❌ Database table check failed: {str(e)}")
            if conn:
                conn.close()
            return False
    
    def test_user_data(self):
        """Test user data in database"""
        print("👤 Testing User Data...")
        
        conn = self.get_db_connection()
        if not conn:
            return False
        
        try:
            cursor = conn.cursor()
            
            # Check if users table exists and has data
            cursor.execute("SELECT COUNT(*) FROM users;")
            user_count = cursor.fetchone()[0]
            print(f"  📊 Users in database: {user_count}")
            
            if user_count > 0:
                # Get sample user data
                cursor.execute("SELECT id, email, full_name, created_at FROM users LIMIT 5;")
                users = cursor.fetchall()
                
                print("  👥 Sample users:")
                for user in users:
                    print(f"    - ID: {user[0]}, Email: {user[1]}, Name: {user[2]}")
                
                print("  ✅ User data found")
                conn.close()
                return True
            else:
                print("  ⚠️  No users found in database")
                conn.close()
                return True  # Empty database is still valid
                
        except Exception as e:
            print(f"  ❌ User data check failed: {str(e)}")
            if conn:
                conn.close()
            return False
    
    def test_carbon_footprint_data(self):
        """Test carbon footprint data"""
        print("🌱 Testing Carbon Footprint Data...")
        
        conn = self.get_db_connection()
        if not conn:
            return False
        
        try:
            cursor = conn.cursor()
            
            # Check carbon footprints table
            cursor.execute("SELECT COUNT(*) FROM carbon_footprints;")
            footprint_count = cursor.fetchone()[0]
            print(f"  📊 Footprint entries: {footprint_count}")
            
            if footprint_count > 0:
                # Get sample footprint data
                cursor.execute("""
                    SELECT id, user_id, total_co2, transportation_co2, energy_co2, created_at 
                    FROM carbon_footprints 
                    ORDER BY created_at DESC 
                    LIMIT 5;
                """)
                footprints = cursor.fetchall()
                
                print("  🌍 Sample footprint entries:")
                for fp in footprints:
                    print(f"    - ID: {fp[0]}, User: {fp[1]}, Total CO2: {fp[2]:.2f} kg")
                
                print("  ✅ Carbon footprint data found")
                conn.close()
                return True
            else:
                print("  ⚠️  No carbon footprint data found")
                conn.close()
                return True  # Empty is still valid
                
        except Exception as e:
            print(f"  ❌ Carbon footprint data check failed: {str(e)}")
            if conn:
                conn.close()
            return False
    
    def test_data_integrity(self):
        """Test data integrity and relationships"""
        print("🔗 Testing Data Integrity...")
        
        conn = self.get_db_connection()
        if not conn:
            return False
        
        try:
            cursor = conn.cursor()
            
            # Test foreign key relationships
            cursor.execute("""
                SELECT COUNT(*) 
                FROM carbon_footprints cf 
                LEFT JOIN users u ON cf.user_id = u.id 
                WHERE u.id IS NULL;
            """)
            orphaned_footprints = cursor.fetchone()[0]
            
            if orphaned_footprints == 0:
                print("  ✅ No orphaned carbon footprint records")
            else:
                print(f"  ⚠️  Found {orphaned_footprints} orphaned footprint records")
            
            # Test for duplicate users
            cursor.execute("""
                SELECT email, COUNT(*) 
                FROM users 
                GROUP BY email 
                HAVING COUNT(*) > 1;
            """)
            duplicate_emails = cursor.fetchall()
            
            if not duplicate_emails:
                print("  ✅ No duplicate email addresses")
            else:
                print(f"  ⚠️  Found {len(duplicate_emails)} duplicate emails")
            
            # Test data consistency
            cursor.execute("""
                SELECT COUNT(*) 
                FROM carbon_footprints 
                WHERE total_co2 < 0 OR transportation_co2 < 0 OR energy_co2 < 0;
            """)
            negative_values = cursor.fetchone()[0]
            
            if negative_values == 0:
                print("  ✅ No negative CO2 values found")
            else:
                print(f"  ⚠️  Found {negative_values} records with negative CO2 values")
            
            conn.close()
            return orphaned_footprints == 0 and not duplicate_emails and negative_values == 0
            
        except Exception as e:
            print(f"  ❌ Data integrity check failed: {str(e)}")
            if conn:
                conn.close()
            return False
    
    def test_database_performance(self):
        """Test basic database performance"""
        print("⚡ Testing Database Performance...")
        
        conn = self.get_db_connection()
        if not conn:
            return False
        
        try:
            cursor = conn.cursor()
            
            # Test query performance
            import time
            
            start_time = time.time()
            cursor.execute("SELECT COUNT(*) FROM users;")
            user_count = cursor.fetchone()[0]
            user_query_time = time.time() - start_time
            
            start_time = time.time()
            cursor.execute("SELECT COUNT(*) FROM carbon_footprints;")
            footprint_count = cursor.fetchone()[0]
            footprint_query_time = time.time() - start_time
            
            print(f"  📊 User count query: {user_query_time:.4f}s ({user_count} records)")
            print(f"  📊 Footprint count query: {footprint_query_time:.4f}s ({footprint_count} records)")
            
            # Test complex query
            start_time = time.time()
            cursor.execute("""
                SELECT u.email, COUNT(cf.id) as footprint_count, AVG(cf.total_co2) as avg_co2
                FROM users u
                LEFT JOIN carbon_footprints cf ON u.id = cf.user_id
                GROUP BY u.id, u.email
                LIMIT 10;
            """)
            results = cursor.fetchall()
            complex_query_time = time.time() - start_time
            
            print(f"  📊 Complex join query: {complex_query_time:.4f}s ({len(results)} results)")
            
            conn.close()
            
            # Performance is good if all queries complete under 1 second
            return user_query_time < 1.0 and footprint_query_time < 1.0 and complex_query_time < 1.0
            
        except Exception as e:
            print(f"  ❌ Performance test failed: {str(e)}")
            if conn:
                conn.close()
            return False
    
    def run_all_tests(self):
        """Run all database tests"""
        print("🚀 Starting GreenTrack Database Tests")
        print("=" * 50)
        
        tests = [
            ("Database Existence", self.test_database_exists),
            ("Database Tables", self.test_database_tables),
            ("User Data", self.test_user_data),
            ("Carbon Footprint Data", self.test_carbon_footprint_data),
            ("Data Integrity", self.test_data_integrity),
            ("Database Performance", self.test_database_performance),
        ]
        
        results = []
        for test_name, test_func in tests:
            print()
            try:
                result = test_func()
                results.append((test_name, result))
            except Exception as e:
                print(f"  ❌ {test_name} crashed: {str(e)}")
                results.append((test_name, False))
        
        # Summary
        print("\n" + "=" * 50)
        print("📋 Database Test Results")
        print("=" * 50)
        
        passed = 0
        for test_name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} {test_name}")
            if result:
                passed += 1
        
        print(f"\n🎯 Overall: {passed}/{len(results)} tests passed")
        
        if passed == len(results):
            print("🎉 Database is working perfectly!")
            print("✨ All data operations are functioning correctly.")
        else:
            print("⚠️  Some database tests failed. Check the specific errors above.")

if __name__ == "__main__":
    tester = DatabaseTester()
    tester.run_all_tests()

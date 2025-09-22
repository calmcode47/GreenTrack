import sqlite3
import os

# Check if database exists
db_path = 'data.db'
if os.path.exists(db_path):
    print(f'Database found: {db_path}')
    
    # Connect and check tables
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Get all tables
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    print(f'\nTables: {[t[0] for t in tables]}')
    
    # Check users table
    try:
        cursor.execute("SELECT id, email, username, full_name, is_active, created_at FROM users;")
        users = cursor.fetchall()
        print(f'\nUsers in database ({len(users)}):')
        for user in users:
            print(f'  ID: {user[0]}')
            print(f'  Email: {user[1]}')
            print(f'  Username: {user[2]}')
            print(f'  Full Name: {user[3]}')
            print(f'  Active: {user[4]}')
            print(f'  Created: {user[5]}')
            print('  ---')
    except Exception as e:
        print(f'Error reading users: {e}')
    
    conn.close()
else:
    print(f'Database not found at {db_path}')
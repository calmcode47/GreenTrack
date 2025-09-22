#!/usr/bin/env python3
"""
Database Reset Utility for GreenTrack Development
This script safely resets the database for development purposes.
"""

import os
import sys
from pathlib import Path

def reset_database():
    """Reset the development database."""
    db_file = Path("greentrack.db")
    
    if db_file.exists():
        try:
            db_file.unlink()
            print("✅ Database reset successfully!")
            print("🔄 The database will be recreated when you next start the backend.")
            print("")
            print("To restart the backend:")
            print("  python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000")
        except Exception as e:
            print(f"❌ Error resetting database: {e}")
            sys.exit(1)
    else:
        print("ℹ️  No database file found. Nothing to reset.")

if __name__ == "__main__":
    print("🌱 GreenTrack Database Reset Utility")
    print("=" * 40)
    
    # Confirm we're in the backend directory
    if not Path("main.py").exists():
        print("❌ Please run this script from the backend directory")
        sys.exit(1)
    
    # Confirm this is for development
    response = input("⚠️  This will delete all user data. Continue? (y/N): ")
    if response.lower() not in ['y', 'yes']:
        print("❌ Database reset cancelled.")
        sys.exit(0)
    
    reset_database()
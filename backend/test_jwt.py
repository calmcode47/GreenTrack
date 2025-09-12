import sys
print(f"Python executable: {sys.executable}")
print(f"Python path: {sys.path}")

try:
    from jose import JWTError, jwt
    print("✅ JWT module is properly installed and importable")
except ImportError as e:
    print(f"❌ Error importing JWT: {e}")
    print("\nTroubleshooting steps:")
    print("1. Make sure you've activated the virtual environment")
    print("2. Run: pip install 'python-jose[cryptography]'")
    print("3. Verify the Python interpreter in your IDE matches the virtual environment")

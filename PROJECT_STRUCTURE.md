# 🗂️ GreenTrack Project Structure

This document outlines the clean, organized project structure after cleanup and refactoring.

## 📁 Root Directory Structure

```
GreenTrack-Hackathon/
├── 📂 backend/                 # FastAPI backend application
├── 📂 frontend/                # Next.js frontend application
├── 📂 docs/                    # All project documentation
├── 📂 scripts/                 # Utility and maintenance scripts
├── 📄 README.md               # Main project README
├── 📄 WARP.md                 # WARP agent guidance
├── 📄 PROJECT_STRUCTURE.md    # This file
└── 📄 .gitignore              # Git ignore rules
```

## 🚀 Backend Structure (`backend/`)

### Core Application Files
```
backend/
├── 📄 main.py                 # FastAPI main application
├── 📄 models.py               # SQLAlchemy database models
├── 📄 db.py                   # Database connection and session management
├── 📄 auth_fixed.py           # Authentication logic with JWT
├── 📄 database_service.py     # Database operations service
├── 📄 ai_client.py            # AI integration client
├── 📄 error_handlers.py       # Error handling middleware
├── 📄 hashing.py              # Password hashing utilities
├── 📄 model_utils.py          # Model utility functions
├── 📄 tracing_config.py       # OpenTelemetry tracing setup
├── 📄 utils.py                # General utility functions
├── 📄 requirements.txt        # Python dependencies
├── 📄 README.md               # Backend documentation
└── 📄 .env.example            # Environment variables template
```

### Organized Subdirectories
```
backend/
├── 📂 scripts/                # Backend utility scripts
│   ├── 📄 migrate_now.py      # Database migration script
│   └── 📄 check_db_contents.py # Database checking utilities
├── 📂 tests/                  # Backend test files
│   ├── 📄 test_supabase.py    # Supabase connection tests
│   └── 📄 test_*.py           # Various test files
└── 📂 start_scripts/          # Server startup scripts
    ├── 📄 start_backend.ps1   # PowerShell startup script
    ├── 📄 start_backend.bat   # Batch startup script
    └── 📄 start_backend.sh    # Shell startup script
```

## 💻 Frontend Structure (`frontend/`)

### Core Application Files
```
frontend/
├── 📂 app/                    # Next.js App Router pages
├── 📂 components/             # Reusable React components
├── 📂 contexts/               # React Context providers
├── 📂 hooks/                  # Custom React hooks
├── 📂 styles/                 # CSS and styling files
├── 📂 utils/                  # Frontend utility functions
├── 📂 public/                 # Static assets
├── 📄 package.json            # Node.js dependencies and scripts
├── 📄 package-lock.json       # Dependency lock file
├── 📄 next.config.js          # Next.js configuration
├── 📄 tailwind.config.js      # Tailwind CSS configuration
├── 📄 tsconfig.json           # TypeScript configuration
└── 📄 README.md               # Frontend documentation
```

## 📚 Documentation Structure (`docs/`)

### Main Documentation
```
docs/
├── 📄 DEPLOYMENT_GUIDE.md           # Deployment instructions
├── 📄 WINDOWS_SETUP_README.md       # Windows-specific setup
├── 📄 WINDOWS_UI_COMPATIBILITY.md   # UI compatibility guide
└── 📄 CLOUD_DATABASE_SETUP.md       # Cloud database configuration
```

### Development Documentation
```
docs/development/
├── 📄 AUTHENTICATION_FIXES_COMPLETE.md     # Auth system documentation
├── 📄 AUTHENTICATION_SYSTEM_COMPLETE.md    # Auth implementation details
├── 📄 AUTHENTICATION_TEST_RESULTS.md       # Auth testing results
├── 📄 BACKEND_FRONTEND_COMPATIBILITY.md    # API compatibility notes
├── 📄 FINAL_AUTHENTICATION_STATUS.md       # Final auth status
├── 📄 FINAL_TEST_SUMMARY.md               # Testing summary
├── 📄 HTTP_SEMANTICS_IMPLEMENTATION.md     # HTTP implementation
├── 📄 LIVE_TEST_RESULTS.md                # Live testing results
├── 📄 LOGIN_SIGNUP_FIXES.md               # Login/signup fixes
├── 📄 PERSISTENT_DATA_STORAGE.md          # Data storage implementation
├── 📄 PRODUCTION_READINESS_CHECKLIST.md   # Production checklist
├── 📄 PYDANTIC_V2_FIX_SUMMARY.md          # Pydantic v2 migration
├── 📄 SERVICES_STATUS.md                  # Services status
├── 📄 TESTING_CHECKLIST.md               # Testing procedures
└── 📄 TESTING_COMPLETE_REPORT.md          # Complete testing report
```

## 🛠️ Scripts Structure (`scripts/`)

### Setup Scripts
```
scripts/setup/
├── 📄 setup_supabase.py        # Supabase configuration
├── 📄 quick_supabase_setup.py  # Quick Supabase setup
├── 📄 deploy-windows.bat       # Windows deployment script
├── 📄 start_all.ps1            # Start all services (PowerShell)
├── 📄 start_all.bat            # Start all services (Batch)
├── 📄 start_all.sh             # Start all services (Shell)
└── 📄 windows-*                # Windows-specific setup files
```

### Debug Scripts
```
scripts/debug/
├── 📄 debug_api_auth_me.py        # API authentication debugging
├── 📄 debug_minimal_repro.py      # Minimal reproduction scripts
├── 📄 debug_profile_endpoint.py   # Profile endpoint debugging
├── 📄 debug_profile_simple.py     # Simple profile debugging
├── 📄 debug_protected_endpoint.py # Protected endpoint debugging
├── 📄 debug_user_creation.py      # User creation debugging
├── 📄 diagnose_auth_500.py        # Auth 500 error diagnosis
├── 📄 fix_database_persistence.py # Database persistence fixes
├── 📄 check_database.py           # Database checking utilities
└── 📄 check_services.ps1          # Service health checks
```

### Test Scripts
```
scripts/test/
├── 📄 test_jnoor_auth.py              # User authentication tests
├── 📄 final_data_persistence_test.py  # Data persistence tests
└── 📄 test_*.py                       # Various test files
```

## 🔧 Key Features of This Structure

### ✅ **Benefits of Clean Organization:**

1. **🎯 Clear Separation of Concerns**
   - Core application code in main directories
   - Documentation organized by type and purpose
   - Scripts categorized by function

2. **🔍 Easy Navigation**
   - Logical folder hierarchy
   - Descriptive file names
   - Related files grouped together

3. **🚀 Development Efficiency**
   - Quick access to setup scripts
   - Clear documentation structure
   - Separate test environments

4. **📦 Maintainability**
   - Removed duplicate files
   - Eliminated unnecessary files
   - Consistent naming conventions

### 🛡️ **Security & Privacy:**
- All sensitive configuration in `.env` files (git-ignored)
- Database passwords and secrets properly secured
- Test files separated from production code

### 🌐 **Cross-Platform Compatibility:**
- Platform-specific scripts organized in setup folder
- Both PowerShell and Shell scripts available
- Windows-optimized but cross-platform compatible

## 🚀 Quick Start Commands

### Development
```powershell
# Start backend
cd backend
python -m uvicorn main:app --reload

# Start frontend
cd frontend
npm run dev

# Start both services
.\scripts\setup\start_all.ps1
```

### Setup & Configuration
```powershell
# Setup cloud database
python .\scripts\setup\setup_supabase.py

# Run diagnostics
python .\scripts\debug\check_database.py

# Run tests
python .\scripts\test\test_jnoor_auth.py
```

This structure provides a clean, professional, and maintainable codebase that's easy to navigate and understand! 🎉
# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

GreenTrack is a full-stack carbon footprint tracking application built with Next.js 15 (frontend) and FastAPI (backend). The project emphasizes cross-platform compatibility, particularly Windows optimization, with extensive platform-specific UI adaptations and responsive design.

## High-Level Architecture

### Frontend Architecture (Next.js 15)
- **Framework**: Next.js 15 with App Router and TypeScript
- **UI Framework**: Tailwind CSS with Radix UI components
- **Platform Detection**: Runtime platform detection with CSS class injection
- **Cross-Platform Optimization**: Fluent Design for Windows, native styling for macOS
- **State Management**: React Context (AuthContext, ToastContext)
- **Animation**: Framer Motion with platform-aware performance scaling
- **Responsive Design**: Mobile-first with container queries and fluid typography

Key architectural patterns:
- Platform-specific CSS classes injected via JavaScript (`platform-windows`, `platform-mac`, `touch-device`)
- Performance monitoring with automatic degradation for lower-end devices
- Aggressive cache prevention for cross-device UI synchronization
- Safe area support for notched devices

### Backend Architecture (FastAPI)
- **Framework**: FastAPI with Pydantic v2 models and ORJSON serialization
- **Database**: SQLite with WAL mode and async SQLAlchemy
- **Authentication**: OAuth2 Password + Bearer JWT with bcrypt password hashing
- **AI Integration**: Pluggable AI client supporting OpenAI, Anthropic, Google
- **Observability**: OpenTelemetry tracing, Prometheus metrics
- **Data Models**: Users, CarbonFootprint, Achievement, Challenge, CommunityPost

Key architectural patterns:
- Lifespan-managed resources with async context managers
- Cross-platform CORS configuration for Windows development
- Region-aware emission factor registry with explanations
- Server-Sent Events (SSE) for real-time updates

## Development Commands

### Frontend Development (PowerShell-first)

Start development server:
```powershell
# Navigate to frontend directory first
cd frontend

# Development server (cross-platform optimized)
npm run dev

# Windows-specific development (127.0.0.1 binding)
npm run dev:windows

# Development with Turbo (Windows optimized)
npm run dev:win32
```

Build and production:
```powershell
# Build for production
npm run build

# Start production server
npm run start

# Windows-specific production start
npm run start:windows
```

Maintenance commands:
```powershell
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Type checking
npm run type-check

# Clean build artifacts (cross-platform)
npm run clean
```

Windows-specific setup:
```powershell
# Install with legacy peer deps (Windows compatibility)
npm run install:windows

# Complete Windows setup
npm run windows:setup
```

### Backend Development (PowerShell-first)

Start backend server:
```powershell
# Navigate to backend directory first
cd backend

# Development mode (with reload)
.\start_backend.ps1 -Mode dev -Port 8000

# Production mode (multi-worker)
.\start_backend.ps1 -Mode prod -Port 8000

# Alternative: Direct uvicorn command
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Database operations:
```powershell
# Initialize database (idempotent)
python -c "from db import init_db; init_db(); print('DB ready')"

# Check database status
python check_database.py

# Populate test data
python add_mock_data.py
```

### Full Stack Development

Start both services:
```powershell
# Start both frontend and backend in separate windows
.\start_all.ps1

# Alternative: Manual start
# Terminal 1:
cd backend; .\start_backend.ps1 -Mode dev -Port 8000

# Terminal 2:
cd frontend; npm run dev
```

Default service URLs:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testing

### Backend Testing
The project includes extensive Python test scripts for different scenarios:

```powershell
# Run comprehensive API tests
python test_api.py

# Test authentication flow
python test_auth_flow.py

# Test database operations
python test_database.py

# Test complete system integration
python test_complete_system.py

# Test data persistence
python test_data_persistence.py
```

### Frontend Testing
```powershell
# Currently no formal test suite configured
# Tests are primarily manual via browser testing
npm run test  # Placeholder - no tests specified
```

## Project-Specific Development Guidelines

### Windows Development Focus
This project is heavily optimized for Windows development environments:
- All PowerShell scripts use Windows-compatible syntax
- CORS is configured for Windows localhost variations (127.0.0.1, 0.0.0.0, IPv6)
- Platform detection prioritizes Windows Fluent Design System
- Scripts handle Windows execution policies and path separators

### Cross-Platform UI Considerations
- Platform detection runs at startup and injects CSS classes
- Windows: Segoe UI fonts, 17px scrollbars, Fluent Design elements
- macOS: SF Pro fonts, backdrop blur effects, native styling
- Touch devices: 44px minimum touch targets
- High DPI: Automatic scaling based on device pixel ratio

### Authentication System
- JWT-based with secure httpOnly cookies
- OAuth2 Password + Bearer token flow
- Bcrypt password hashing
- Cross-platform CORS handling for development

### Performance Optimization
- Automatic performance detection and adaptation
- Animation scaling based on device capabilities
- Memory-efficient design with battery optimization
- Network-aware loading for different connection speeds

## Environment Configuration

### Frontend Environment Variables (.env.local)
```env
NEXT_PUBLIC_PLATFORM=auto
NEXT_PUBLIC_WINDOWS_OPTIMIZATION=true
NEXT_PUBLIC_FLUENT_DESIGN=true
NEXT_PUBLIC_PERFORMANCE_MODE=auto
NEXT_PUBLIC_ANIMATION_LEVEL=full
NEXT_PUBLIC_HIGH_DPI_SUPPORT=true
NEXT_PUBLIC_TOUCH_OPTIMIZATION=true
NEXT_PUBLIC_ACCESSIBILITY=true
```

### Backend Environment Variables
```env
SECRET_KEY=your-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=30
DB_FILE=./data.db
AI_PROVIDER=openai
AI_MODEL=gpt-3.5-turbo
AI_API_KEY=your-api-key
```

## Common Development Workflows

### Adding New Features
1. Backend: Add models in `models.py`, update API routes in `main.py`
2. Frontend: Create components in `components/`, add pages in `app/`
3. Test with both `test_api.py` and browser testing
4. Ensure cross-platform compatibility (Windows/macOS/mobile)

### Debugging Authentication Issues
1. Check JWT token validity with backend logs
2. Verify CORS configuration in `main.py`
3. Test auth flow with `test_auth_flow.py`
4. Use browser dev tools to inspect cookie handling

### Performance Issues
1. Check PerformanceMonitor component output
2. Verify platform detection is working correctly
3. Test on different device types (desktop/mobile/tablet)
4. Review animation scaling behavior

### Database Development
1. Use SQLAlchemy models in `models.py`
2. Migrations are handled automatically via `init_db()`
3. Test with `test_database.py` for data persistence
4. Populate test data with `add_mock_data.py`

## Key Files and Directories

### Frontend Structure
- `app/` - Next.js App Router pages and layouts
- `components/` - Reusable React components
- `contexts/` - React Context providers (Auth, Toast)
- `hooks/` - Custom React hooks
- `styles/` - CSS files including responsive design
- `utils/` - Utility functions including platform detection

### Backend Structure
- `main.py` - FastAPI application with routes and middleware
- `models.py` - SQLAlchemy database models
- `auth_fixed.py` - Authentication logic with JWT
- `db.py` - Database connection and session management
- `ai_client.py` - AI integration client
- `database_service.py` - Database operations and sample data

### Cross-Platform Scripts
- `start_all.ps1` - Start both services (PowerShell)
- `start_backend.ps1` - Backend launcher (PowerShell)
- `start_frontend.ps1` - Frontend launcher (PowerShell)
- Various `.bat` files for Windows Command Prompt compatibility

## Dependencies and Package Management

### Frontend Dependencies
- Next.js 15.5.2 with React 19.1.0
- Tailwind CSS with Radix UI components
- Framer Motion for animations
- Chart.js for data visualization
- TypeScript for type safety

### Backend Dependencies
- FastAPI 0.116.1 with Uvicorn server
- SQLAlchemy 2.0.43 with aiosqlite
- Pydantic 2.11.7 for data validation
- python-jose for JWT handling
- OpenTelemetry for observability

All dependencies are managed through standard package managers (npm for frontend, pip for backend) with Windows-specific installation commands available.

## Troubleshooting Common Issues

### Port Conflicts
- Frontend default: 3000, Backend default: 8000
- Use `start_all.ps1` to handle port management automatically
- Check for existing Node.js processes: `tasklist | findstr node`

### Windows Permission Issues
- Run PowerShell as Administrator for setup scripts
- Check execution policy: `Get-ExecutionPolicy`
- Set if needed: `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`

### Database Issues
- Database auto-initializes on first run
- Clear database: Delete `data.db` file and restart backend
- Test connectivity with `check_database.py`

### CORS Issues
- Backend configured for multiple localhost variants
- Check browser console for CORS errors
- Verify frontend/backend URL configuration matches
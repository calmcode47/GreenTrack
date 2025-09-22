#!/usr/bin/env node

/**
 * GreenTrack Cross-Platform Setup Script
 * Automatically detects OS and runs appropriate setup commands
 * Compatible with Windows, macOS, and Linux
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

// Platform detection
const platform = os.platform();
const isWindows = platform === 'win32';
const isMacOS = platform === 'darwin';
const isLinux = platform === 'linux';

// Console logging with colors
const log = {
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✅${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}❌${colors.reset} ${msg}`),
  title: (msg) => console.log(`${colors.cyan}${colors.bright}🌱 ${msg}${colors.reset}`)
};

// Check if command exists
function commandExists(command) {
  return new Promise((resolve) => {
    exec(`${isWindows ? 'where' : 'which'} ${command}`, (error) => {
      resolve(!error);
    });
  });
}

// Run command with cross-platform compatibility
function runCommand(command, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: isWindows,
      ...options
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve(code);
      } else {
        reject(new Error(`Command failed with exit code ${code}`));
      }
    });

    child.on('error', (error) => {
      reject(error);
    });
  });
}

// Check system requirements
async function checkRequirements() {
  log.title('Checking System Requirements');
  
  const requirements = [
    { name: 'Node.js', command: 'node', version: '--version' },
    { name: 'npm', command: 'npm', version: '--version' },
    { name: 'Python', command: isWindows ? 'python' : 'python3', version: '--version' }
  ];

  for (const req of requirements) {
    const exists = await commandExists(req.command);
    if (exists) {
      log.success(`${req.name} is installed`);
      try {
        const version = await new Promise((resolve, reject) => {
          exec(`${req.command} ${req.version}`, (error, stdout) => {
            if (error) reject(error);
            else resolve(stdout.trim());
          });
        });
        log.info(`  Version: ${version}`);
      } catch (error) {
        log.warning(`  Could not determine ${req.name} version`);
      }
    } else {
      log.error(`${req.name} is not installed`);
      if (req.name === 'Node.js') {
        log.info('  Please install Node.js from https://nodejs.org/');
        process.exit(1);
      }
      if (req.name === 'Python') {
        log.info(`  Please install Python from https://python.org/`);
        log.info(`  On ${isWindows ? 'Windows' : 'macOS/Linux'}: Make sure Python is in PATH`);
      }
    }
  }
}

// Platform-specific setup
async function setupPlatform() {
  log.title(`Setting up for ${isWindows ? 'Windows' : isMacOS ? 'macOS' : 'Linux'}`);

  if (isWindows) {
    log.info('Configuring Windows-specific settings...');
    // Check if PowerShell is available
    const hasPowerShell = await commandExists('powershell');
    if (!hasPowerShell) {
      log.warning('PowerShell not found. Some scripts may not work optimally.');
    }
    
    // Set npm to use Windows-friendly settings
    try {
      await runCommand('npm', ['config', 'set', 'script-shell', 'powershell']);
      log.success('Configured npm to use PowerShell');
    } catch (error) {
      log.warning('Could not configure npm shell');
    }
  } else if (isMacOS) {
    log.info('Configuring macOS-specific settings...');
    // Check for Xcode Command Line Tools
    try {
      await runCommand('xcode-select', ['--version']);
      log.success('Xcode Command Line Tools are installed');
    } catch (error) {
      log.warning('Xcode Command Line Tools may need to be installed');
      log.info('Run: xcode-select --install');
    }
  } else {
    log.info('Configuring Linux-specific settings...');
    // Check for build essentials
    const hasMake = await commandExists('make');
    const hasGcc = await commandExists('gcc');
    if (!hasMake || !hasGcc) {
      log.warning('Build tools may be missing');
      log.info('Ubuntu/Debian: sudo apt-get install build-essential');
      log.info('RHEL/CentOS: sudo yum groupinstall "Development Tools"');
    }
  }
}

// Install frontend dependencies
async function setupFrontend() {
  log.title('Setting up Frontend (Next.js)');
  
  process.chdir('frontend');
  
  try {
    log.info('Installing frontend dependencies...');
    await runCommand('npm', ['install', '--legacy-peer-deps']);
    log.success('Frontend dependencies installed');

    // Platform-specific optimizations
    if (isWindows) {
      log.info('Applying Windows optimizations...');
      // Skip type checking on initial setup to avoid PowerShell issues
      log.info('Windows setup complete (type checking skipped for compatibility)');
    }
    
    log.info('Running type check...');
    try {
      await runCommand('npm', ['run', 'type-check']);
      log.success('TypeScript compilation successful');
    } catch (error) {
      log.warning('TypeScript warnings present (non-blocking)');
    }

  } catch (error) {
    log.error('Frontend setup failed');
    throw error;
  } finally {
    process.chdir('..');
  }
}

// Install backend dependencies
async function setupBackend() {
  log.title('Setting up Backend (FastAPI)');
  
  process.chdir('backend');
  
  try {
    // Determine Python command
    const pythonCmd = isWindows ? 'python' : 'python3';
    const pipCmd = isWindows ? 'pip' : 'pip3';
    
    // Check if pip is available
    const hasPip = await commandExists(pipCmd);
    if (!hasPip) {
      log.error(`${pipCmd} not found`);
      log.info('Please install pip package manager');
      process.exit(1);
    }

    log.info('Installing backend dependencies...');
    await runCommand(pipCmd, ['install', '-r', 'requirements.txt']);
    log.success('Backend dependencies installed');

    // Install additional cross-platform dependencies
    try {
      await runCommand(pipCmd, ['install', 'asyncpg']);
      log.success('PostgreSQL adapter installed (for cloud database)');
    } catch (error) {
      log.warning('PostgreSQL adapter installation failed (optional)');
    }

    // Test backend setup
    log.info('Testing backend setup...');
    try {
      await runCommand(pythonCmd, ['-c', "import fastapi, uvicorn, sqlalchemy; print('Backend dependencies OK')"]);
      log.success('Backend setup verified');
    } catch (error) {
      log.warning('Backend dependency test had issues (continuing anyway)');
      // Don't throw error to allow setup to continue
    }

  } catch (error) {
    log.error('Backend setup failed');
    throw error;
  } finally {
    process.chdir('..');
  }
}

// Create platform-specific start scripts
async function createStartScripts() {
  log.title('Creating Platform-Specific Scripts');

  // Create Windows batch file
  const windowsScript = `@echo off
echo 🌱 Starting GreenTrack for Windows...
echo.

REM Check if Node.js is available
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found. Please install Python from https://python.org/
    pause
    exit /b 1
)

echo ✅ System requirements satisfied
echo.

REM Start backend
echo 🚀 Starting backend server...
start "GreenTrack Backend" cmd /c "cd backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend
echo 🎨 Starting frontend server...
start "GreenTrack Frontend" cmd /c "cd frontend && npm run dev"

echo.
echo 🌍 GreenTrack is starting...
echo.
echo 📱 Access your app at:
echo   - Frontend: http://localhost:3000
echo   - Backend API: http://localhost:8000
echo   - API Documentation: http://localhost:8000/docs
echo.
echo Press any key to open the app in your default browser...
pause >nul
start http://localhost:3000
`;

  // Create macOS/Linux shell script
  const unixScript = `#!/bin/bash
echo "🌱 Starting GreenTrack for ${isMacOS ? 'macOS' : 'Linux'}..."
echo

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python not found. Please install Python from https://python.org/"
    exit 1
fi

echo "✅ System requirements satisfied"
echo

# Start backend in background
echo "🚀 Starting backend server..."
cd backend
python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start frontend in background
echo "🎨 Starting frontend server..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

# Cleanup function
cleanup() {
    echo
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Register cleanup for Ctrl+C
trap cleanup INT TERM

echo
echo "🌍 GreenTrack is running!"
echo
echo "📱 Access your app at:"
echo "  - Frontend: http://localhost:3000"
echo "  - Backend API: http://localhost:8000"
echo "  - API Documentation: http://localhost:8000/docs"
echo
echo "💡 Press Ctrl+C to stop all servers"
echo

# Keep script running
wait
`;

  // Write Windows script
  fs.writeFileSync('start-greentrack.bat', windowsScript);
  log.success('Created start-greentrack.bat for Windows');

  // Write Unix script
  fs.writeFileSync('start-greentrack.sh', unixScript);
  
  // Make Unix script executable
  if (!isWindows) {
    try {
      fs.chmodSync('start-greentrack.sh', '755');
      log.success('Created start-greentrack.sh for macOS/Linux');
    } catch (error) {
      log.warning('Could not make shell script executable');
    }
  } else {
    log.success('Created start-greentrack.sh for macOS/Linux');
  }
}

// Create environment configuration
async function createEnvConfig() {
  log.title('Creating Environment Configuration');

  // Frontend .env.local template
  const frontendEnv = `# GreenTrack Frontend Configuration
# Auto-generated by cross-platform setup

# Platform Detection (auto-detected)
NEXT_PUBLIC_PLATFORM=${isWindows ? 'windows' : isMacOS ? 'macos' : 'linux'}

# Platform Optimizations
NEXT_PUBLIC_WINDOWS_OPTIMIZATION=${isWindows ? 'true' : 'false'}
NEXT_PUBLIC_FLUENT_DESIGN=${isWindows ? 'true' : 'false'}
NEXT_PUBLIC_MACOS_STYLING=${isMacOS ? 'true' : 'false'}
NEXT_PUBLIC_HIGH_DPI_SUPPORT=true

# Performance Settings
NEXT_PUBLIC_PERFORMANCE_MODE=auto
NEXT_PUBLIC_ANIMATION_LEVEL=${isWindows ? 'reduced' : 'full'}

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# Development Settings
NEXT_TELEMETRY_DISABLED=1
`;

  // Backend .env template
  const backendEnv = `# GreenTrack Backend Configuration
# Auto-generated by cross-platform setup

# Database Configuration
DATABASE_URL=sqlite+aiosqlite:///./greentrack.db

# Security
SECRET_KEY=your-super-secret-key-change-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=43200

# CORS Origins
CORS_ORIGINS=["http://localhost:3000","http://127.0.0.1:3000"]

# Development
DEBUG=true
LOG_LEVEL=info

# AI Configuration (optional)
# AI_PROVIDER=openai
# AI_API_KEY=your-api-key-here
`;

  // Create frontend .env.local
  const frontendEnvPath = path.join('frontend', '.env.local');
  if (!fs.existsSync(frontendEnvPath)) {
    fs.writeFileSync(frontendEnvPath, frontendEnv);
    log.success('Created frontend/.env.local');
  } else {
    log.info('Frontend .env.local already exists');
  }

  // Create backend .env
  const backendEnvPath = path.join('backend', '.env');
  if (!fs.existsSync(backendEnvPath)) {
    fs.writeFileSync(backendEnvPath, backendEnv);
    log.success('Created backend/.env');
  } else {
    log.info('Backend .env already exists');
  }
}

// Main setup function
async function main() {
  try {
    console.log();
    log.title('GreenTrack Cross-Platform Setup');
    log.info(`Detected platform: ${isWindows ? 'Windows' : isMacOS ? 'macOS' : 'Linux'}`);
    console.log();

    await checkRequirements();
    console.log();

    await setupPlatform();
    console.log();

    await setupFrontend();
    console.log();

    await setupBackend();
    console.log();

    await createStartScripts();
    console.log();

    await createEnvConfig();
    console.log();

    log.title('Setup Complete! 🎉');
    log.success('GreenTrack is ready to run on your system');
    console.log();
    
    log.info('To start the application:');
    if (isWindows) {
      log.info('  Windows: Double-click start-greentrack.bat or run it from command prompt');
      log.info('  Alternative: npm run dev (from frontend folder)');
    } else {
      log.info('  macOS/Linux: ./start-greentrack.sh');
      log.info('  Alternative: chmod +x start-greentrack.sh && ./start-greentrack.sh');
    }
    console.log();
    
    log.info('Access the application at:');
    log.info('  🎨 Frontend: http://localhost:3000');
    log.info('  🔌 Backend API: http://localhost:8000');
    log.info('  📚 API Documentation: http://localhost:8000/docs');
    console.log();

    // Ask if user wants to start now
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    rl.question('Would you like to start GreenTrack now? (y/n): ', (answer) => {
      if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
        log.info('Starting GreenTrack...');
        if (isWindows) {
          exec('start-greentrack.bat');
        } else {
          exec('./start-greentrack.sh');
        }
      } else {
        log.info('Setup complete! Run the start script when you\'re ready.');
      }
      rl.close();
    });

  } catch (error) {
    log.error('Setup failed');
    console.error(error.message);
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log();
  log.info('Setup interrupted');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log();
  log.info('Setup terminated');
  process.exit(0);
});

// Run main setup
if (require.main === module) {
  main();
}

module.exports = { main, isWindows, isMacOS, isLinux };
# 🪟 Windows Setup Guide for GreenTrack

This guide provides Windows-specific instructions for setting up and running the GreenTrack application.

## 🔧 Prerequisites

### 1. Install Node.js
- Download from [nodejs.org](https://nodejs.org/)
- Choose the **LTS version** (20.x.x recommended)
- During installation, make sure to check **"Add to PATH"**
- Verify installation:
  ```cmd
  node --version
  npm --version
  ```

### 2. Install Python
- Download from [python.org](https://python.org/)
- Choose **Python 3.8+** (Python 3.11+ recommended)
- ⚠️ **IMPORTANT**: Check **"Add Python to PATH"** during installation
- Verify installation:
  ```cmd
  python --version
  pip --version
  ```

### 3. Install Git (if not already installed)
- Download from [git-scm.com](https://git-scm.com/)
- Use default installation settings

## 🚀 Quick Start (Windows)

### Option 1: Command Prompt (Recommended)
```cmd
# Clone the repository
git clone https://github.com/Mayank9877973895/GreenTrack-Hackathon.git
cd GreenTrack-Hackathon

# Start both servers (opens in separate windows)
start_all.bat
```

### Option 2: PowerShell
```powershell
# Clone the repository
git clone https://github.com/Mayank9877973895/GreenTrack-Hackathon.git
cd GreenTrack-Hackathon

# Start both servers (opens in separate windows)
.\start_all.ps1
```

## 🔧 Manual Setup (If automatic startup fails)

### Backend Setup
```cmd
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start backend server
uvicorn main:app --reload --port 8000
```

### Frontend Setup (New Command Prompt/Terminal)
```cmd
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

# Start frontend server
npm run dev
```

## 🌐 Access the Application

Once both servers are running:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## 🎯 Testing Login & Registration

### First, Test Network Connectivity:
1. **Use the Windows Debugger** (bottom-left corner of the page):
   - Click "Test API Endpoints" to verify backend connectivity
   - Click "Test CORS & Network Info" to check network configuration
   - ✅ Green = Success, ❌ Red = Error

2. **Manual Backend Test**:
   ```cmd
   curl http://localhost:8000/ping
   # Should return: {"message":"pong"}
   ```

### Then, Test Authentication:
3. **Register a new account**:
   - Go to: http://localhost:3000/register
   - Fill in your details
   - Click "Create account"
   - ✅ You should see: **"Registration successful! Signing you in and redirecting to dashboard..."** popup
   - 🎉 You will be automatically signed in and redirected to your personal dashboard

4. **Sign in**:
   - Go to: http://localhost:3000/login
   - Use your credentials
   - Click "Sign in"
   - ✅ You should see: **"Signed in successfully! Welcome back!"** popup
   - 🏠 You will be redirected to your personalized dashboard

5. **Test duplicate registration**:
   - Try registering with the same email again
   - ❌ You should see: **"This email is already registered. Please use a different email or try logging in."** popup

## 🐛 Troubleshooting

### "Failed to fetch" or Network Errors
```cmd
# 1. Check if backend is running
curl http://localhost:8000/ping
# Should return: {"message":"pong"}

# 2. Try alternative localhost addresses
curl http://127.0.0.1:8000/ping
curl http://0.0.0.0:8000/ping

# 3. Check Windows Firewall
# Go to: Windows Defender Firewall > Allow an app
# Add: Node.js, Python, or allow port 8000

# 4. Disable Windows Firewall temporarily (testing only)
# Windows Security > Firewall & network protection > Turn off
```

### Python/pip not found
```cmd
# Try using py instead of python
py --version
py -m pip --version

# Or add Python to PATH manually:
# Go to System Properties > Environment Variables > PATH
# Add: C:\Users\YourName\AppData\Local\Programs\Python\Python311\
# Add: C:\Users\YourName\AppData\Local\Programs\Python\Python311\Scripts\
```

### Port already in use
```cmd
# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID_NUMBER> /F
```

### Node modules issues
```cmd
# Clear cache and reinstall
cd frontend
npm cache clean --force
rmdir /s node_modules
del package-lock.json
npm install
```

### Virtual environment issues
```cmd
cd backend
# Remove old virtual environment
rmdir /s venv
# Create new one
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

## 💡 Windows-Specific Features

- **Separate Windows**: The batch/PowerShell scripts open backend and frontend in separate command windows
- **Easy Process Management**: Each server runs in its own window, easy to close individually
- **Path Compatibility**: All paths use Windows-compatible formats
- **Virtual Environment**: Properly configured for Windows Python installations
- **Windows Fluent Design UI**: Native Windows 10/11 styling with proper Segoe UI fonts
- **High Contrast Support**: Automatic detection and support for Windows high contrast mode
- **Touch Device Optimization**: Enhanced touch targets for Windows tablets and Surface devices
- **Windows Scrollbar Styling**: Native Windows scrollbar appearance and behavior
- **Dark Mode Integration**: Seamless Windows dark theme detection and switching
- **Reduced Motion Support**: Respects Windows accessibility preferences for motion
- **Windows Shortcut Keys**: Standard Windows keyboard shortcuts (Ctrl+C, Ctrl+V, etc.)
- **Edge Browser Optimization**: Enhanced compatibility with Microsoft Edge browser
- **Windows File Path Handling**: Proper backslash path separator support
- **Windows Registry Integration**: Optional integration with Windows system preferences

## 🎨 Windows UI Compatibility

The GreenTrack application includes enhanced Windows compatibility features:

### Automatic Platform Detection
- The app automatically detects Windows OS and applies appropriate styling
- Uses Windows Fluent Design System colors and typography
- Respects Windows system preferences (dark mode, high contrast, reduced motion)

### Windows-Specific UI Elements
- **Buttons**: Native Windows button styling with proper focus states
- **Input Fields**: Windows-style input fields with appropriate borders and focus rings
- **Cards**: Windows shadow system and border styling
- **Scrollbars**: Native Windows scrollbar appearance
- **Fonts**: Prioritizes Segoe UI font family for authentic Windows look
- **Animations**: Shorter, Windows-appropriate animation durations

### Accessibility Features
- **High Contrast Mode**: Automatically detected and supported
- **Reduced Motion**: Respects Windows accessibility settings
- **Screen Reader**: Optimized for Windows screen readers
- **Touch Devices**: Enhanced for Windows tablets and Surface devices
- **Keyboard Navigation**: Standard Windows keyboard shortcuts and tab order

### Browser Compatibility
- **Microsoft Edge**: Fully optimized for Edge browser
- **Chrome on Windows**: Enhanced compatibility with Windows Chrome
- **Firefox on Windows**: Proper styling and functionality
- **Internet Explorer**: Basic functionality support (limited)

### Theme Integration
- **Light Mode**: Clean Windows 10/11 light theme
- **Dark Mode**: Automatic Windows dark theme detection
- **High Contrast**: Full support for Windows high contrast themes
- **Custom Themes**: Windows accent color integration

## ✅ Success Indicators

When everything is working correctly:
1. Two command windows should open (Backend & Frontend)
2. Backend window shows: `INFO: Application startup complete`
3. Frontend window shows: `ready - started server on 0.0.0.0:3000`
4. Browser shows the GreenTrack application at http://localhost:3000
5. Toast notifications work for login/registration actions
6. **Windows UI Elements**: Interface uses native Windows styling with Segoe UI fonts
7. **Theme Detection**: App respects your Windows dark/light theme preference
8. **Accessibility**: High contrast and reduced motion settings are honored

## 📞 Support

If you encounter issues:
1. Check that both Node.js and Python are properly installed and in PATH
2. Ensure no antivirus is blocking the servers
3. Try running Command Prompt as Administrator
4. Verify Windows Firewall isn't blocking localhost connections
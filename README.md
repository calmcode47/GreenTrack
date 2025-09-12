# 🌿 GreenTrack - Eco-Friendly Lifestyle & Carbon Footprint Tracker

<div align="center">

![GreenTrack Logo](https://img.shields.io/badge/🌱-GreenTrack-green?style=for-the-badge&logoColor=white)

**A comprehensive, privacy-first carbon footprint calculator with gamification, community features, and AI-powered recommendations.**

[![Next.js](https://img.shields.io/badge/Next.js-15.5.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1.0-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Latest-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

[🚀 Quick Start](#-quick-start) • [📖 Features](#-features) • [🛠 Installation](#-detailed-installation-guide) • [🔧 API](#-api-reference) • [🤝 Contributing](#-contributing)

</div>

---

## 🌟 Overview

GreenTrack is a modern, full-stack web application designed to help individuals track, understand, and reduce their environmental impact. Built with cutting-edge technologies, it offers a comprehensive suite of features including carbon footprint calculation, gamification elements, community features, and personalized AI recommendations.

### ✨ What's New in Latest Version
- 🎨 **Complete UI/UX Redesign**: Modern, animated interface with beautiful gradients and micro-interactions
- 📊 **Enhanced Dashboard**: Advanced data visualization with Chart.js integration
- 📚 **Learn More Page**: Comprehensive information about sustainability and the platform
- 🎮 **Gamification Elements**: Badges, achievements, and progress tracking
- 🌍 **Community Impact**: Global statistics and user testimonials
- 📱 **Responsive Design**: Optimized for all devices and screen sizes
- 🎯 **Smart Animations**: Smooth, purposeful animations that enhance user experience

## 🚀 Quick Start

### ⚡ One-Command Setup (Recommended)

```bash
# Clone the repository
git clone https://github.com/your-username/GreenTrack-Hackathon.git
cd GreenTrack-Hackathon

# Start both frontend and backend simultaneously

# macOS/Linux
./start_all.sh

# Windows (Command Prompt)
start_all.bat

# Windows (PowerShell)
.\start_all.ps1
```

### 🔧 System Requirements

| Component | Minimum Version | Recommended | Notes |
|-----------|----------------|-------------|-------|
| **Node.js** | 18.17.0 | 20.x.x LTS | Required for frontend |
| **Python** | 3.8+ | 3.11+ | Required for backend |
| **npm/yarn** | npm 9+ | yarn 4+ | Package manager |
| **Git** | 2.25+ | Latest | Version control |
| **OS** | Any | macOS/Linux | Cross-platform support |

---

## 🛠 Detailed Installation Guide

### 📋 Prerequisites Installation

<details>
<summary><strong>🍎 macOS Installation</strong></summary>

```bash
# Install Homebrew (if not already installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node

# Install Python
brew install python@3.11

# Verify installations
node --version  # Should be 18.17.0+
python3 --version  # Should be 3.8+
npm --version   # Should be 9.0.0+
```
</details>

<details>
<summary><strong>🐧 Linux (Ubuntu/Debian) Installation</strong></summary>

```bash
# Update package list
sudo apt update

# Install Node.js via NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Python and pip
sudo apt install python3 python3-pip python3-venv

# Verify installations
node --version
python3 --version
npm --version
```
</details>

<details>
<summary><strong>🪟 Windows Installation</strong></summary>

1. **Install Node.js**:
   - Download from [nodejs.org](https://nodejs.org/)
   - Choose LTS version (20.x.x)
   - Run installer and follow prompts

2. **Install Python**:
   - Download from [python.org](https://python.org/)
   - Choose Python 3.11+
   - ⚠️ **Important**: Check "Add Python to PATH" during installation

3. **Verify installations** in Command Prompt:
   ```cmd
   node --version
   python --version
   npm --version
   ```
</details>

### 🏗 Project Setup

#### 1️⃣ Clone and Navigate
```bash
git clone https://github.com/your-username/GreenTrack-Hackathon.git
cd GreenTrack-Hackathon
```

#### 2️⃣ Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (choose one)
npm install              # Using npm
# OR
yarn install            # Using yarn
# OR
pnpm install            # Using pnpm

# Start development server

# Using cross-platform script
./start_frontend.sh dev    # macOS/Linux

# OR using package manager directly
npm run dev               # Using npm
yarn dev                  # Using yarn
pnpm dev                  # Using pnpm

# Frontend will be available at: http://localhost:3000
```

#### 3️⃣ Backend Setup
```bash
# Navigate to backend directory (from project root)
cd backend

# Create Python virtual environment
python3 -m venv venv          # macOS/Linux
# OR
python -m venv venv           # Windows

# Activate virtual environment
source venv/bin/activate      # macOS/Linux
# OR
venv\Scripts\activate         # Windows

# Install Python dependencies
pip install -r requirements.txt

# Start backend server
uvicorn main:app --reload --port 8000

# Backend will be available at: http://127.0.0.1:8000
# API docs available at: http://127.0.0.1:8000/docs
```

#### 4️⃣ Alternative Backend Startup (Cross-Platform)
```bash
# For all platforms, use provided scripts:

# macOS/Linux
./start_backend.sh dev 8000    # Development mode on port 8000
./start_backend.sh prod 8000   # Production mode on port 8000

# Windows (Command Prompt)
start_backend.bat dev 8000     # Development mode on port 8000
start_backend.bat prod 8000    # Production mode on port 8000

# Windows (PowerShell)
.\start_backend.ps1 -Env dev -Port 8000    # Development mode on port 8000
.\start_backend.ps1 -Env prod -Port 8000   # Production mode on port 8000
```

---

## 🔄 Cross-Platform Compatibility

GreenTrack is designed to work seamlessly across different operating systems. We provide platform-specific scripts to ensure a consistent experience:

### 🖥️ Running the Full Application

```bash
# From project root

# macOS/Linux
./start_all.sh

# Windows (Command Prompt)
start_all.bat

# Windows (PowerShell)
.\start_all.ps1
```

These scripts start both frontend and backend servers simultaneously and provide URLs for accessing the application.

### 🔙 Backend Server Only

```bash
# From backend directory

# macOS/Linux
./start_backend.sh dev 8000    # Development mode on port 8000

# Windows (Command Prompt)
start_backend.bat dev 8000     # Development mode on port 8000

# Windows (PowerShell)
.\start_backend.ps1 -Env dev -Port 8000    # Development mode on port 8000
```

### 🖌️ Frontend Server Only

```bash
# From frontend directory

# macOS/Linux
./start_frontend.sh dev    # Development mode

# Using package manager directly
npm run dev               # Using npm
yarn dev                  # Using yarn
pnpm dev                  # Using pnpm
```

---

## 📁 Project Architecture

```
GreenTrack-Hackathon/
├── 📁 frontend/                 # Next.js React Application
│   ├── 📁 app/                 # App Router (Next.js 13+)
│   │   ├── 📄 page.tsx         # Home page with enhanced features
│   │   ├── 📄 layout.tsx       # Root layout component
│   │   ├── 📄 globals.css      # Global styles with animations
│   │   ├── 📁 dashboard/       # User dashboard with charts
│   │   ├── 📁 learn-more/      # Comprehensive info page
│   │   ├── 📁 data-input/      # Carbon footprint input forms
│   │   ├── 📁 gamification/    # Badges and achievements
│   │   ├── 📁 community-impact/# Community features
│   │   ├── 📁 login/           # Authentication pages
│   │   └── 📁 register/        # User registration
│   ├── 📁 components/          # Reusable React Components
│   │   ├── 📄 Navbar.tsx       # Navigation component
│   │   └── 📄 Footer.tsx       # Footer component
│   ├── 📁 public/              # Static Assets
│   ├── 📄 package.json         # Frontend dependencies
│   ├── 📄 tailwind.config.js   # Tailwind CSS configuration
│   ├── 📄 next.config.ts       # Next.js configuration
│   └── 📄 tsconfig.json        # TypeScript configuration
├── 📁 backend/                  # FastAPI Python Backend
│   ├── 📄 main.py              # FastAPI application entry point
│   ├── 📄 schemas.py           # Pydantic data models
│   ├── 📄 utils.py             # Carbon calculation utilities
│   ├── 📄 db.py                # Database operations (SQLite)
│   ├── 📄 model_utils.py       # ML model utilities
│   ├── 📄 requirements.txt     # Python dependencies
│   ├── 📄 data.db              # SQLite database file
│   ├── 📄 start_backend.bat    # Windows batch startup script
│   └── 📄 start_backend.ps1    # PowerShell startup script
├── 📄 README.md                # This comprehensive guide
├── 📄 package.json             # Root package.json for scripts
└── 📄 .gitignore               # Git ignore rules
```

---

## 📖 Features

### 🏠 **Enhanced Home Page**
- **Hero Section**: Compelling introduction with animated elements
- **Feature Showcase**: Interactive cards explaining platform benefits
- **Impact Statistics**: Real-time global impact data
- **Environmental Tips**: Actionable sustainability advice
- **User Testimonials**: Real feedback from platform users
- **Call-to-Action**: Strategic conversion points

### 📊 **Modern Dashboard**
- **Visual Analytics**: Beautiful charts using Chart.js
- **Progress Tracking**: Personal carbon footprint trends
- **Achievement System**: Gamified progress indicators
- **Insights Panel**: AI-powered personalized recommendations
- **Responsive Design**: Optimized for all screen sizes

### 📚 **Comprehensive Learn More Page**
- **Mission Statement**: Platform purpose and environmental goals
- **Feature Details**: In-depth explanation of all capabilities
- **Scientific Accuracy**: Information about calculation methodologies
- **Global Impact**: Community statistics and success stories
- **Getting Started**: Clear onboarding guidance

### 🎯 **Core Functionality**
- **🔒 Privacy-First**: Data is not stored by default (opt-in saving)
- **🧮 Carbon Calculator**: Accurate emissions from transport, energy, and diet
- **🤖 AI Recommendations**: Explainable suggestions with clear reasoning
- **⚡ Real-time Updates**: Live calculation as you input data
- **📱 Responsive UI**: Built with Next.js 15 and Tailwind CSS
- **🔧 RESTful API**: FastAPI backend with automatic documentation
- **🎮 Gamification**: Badges, streaks, and achievement system
- **👥 Community Features**: Global impact visualization and user engagement

### 🎨 **UI/UX Enhancements**
- **Modern Animations**: Smooth micro-interactions and transitions
- **Gradient Designs**: Beautiful color schemes representing nature
- **Interactive Elements**: Hover effects and responsive feedback
- **Accessibility**: ARIA labels and keyboard navigation support
- **Dark Mode**: Full dark theme support

---

## 🔧 API Reference

### 🌐 Base URL
```
http://127.0.0.1:8000
```

### 📋 Available Endpoints

| Method | Endpoint | Description | Parameters |
|--------|----------|-------------|------------|
| `POST` | `/calculate_footprint/` | Calculate carbon footprint | `save`: boolean (default: false) |
| `GET` | `/recommendations/` | Get personalized recommendations | Query params for consumption data |
| `GET` | `/history/` | View calculation history | `limit`: integer (default: 10) |
| `POST` | `/clear_history/` | Clear all saved data | None |
| `GET` | `/docs` | Interactive API documentation | None |
| `GET` | `/health` | Health check endpoint | None |

### 📝 Example API Usage

<details>
<summary><strong>Calculate Carbon Footprint</strong></summary>

```bash
curl -X POST "http://127.0.0.1:8000/calculate_footprint/?save=true" \
     -H "Content-Type: application/json" \
     -d '{
       "car_km": 50,
       "bus_km": 10,
       "train_km": 0,
       "flight_hrs": 2,
       "electricity_kwh": 15,
       "meat_kg": 1
     }'
```
</details>

<details>
<summary><strong>Get Recommendations</strong></summary>

```bash
curl "http://127.0.0.1:8000/recommendations/?car_km=50&electricity_kwh=15&meat_kg=1"
```
</details>

---

## 🏗 Development

### 🔥 Hot Reload Development
- **Frontend**: Runs on port 3000 with Turbopack for ultra-fast builds
- **Backend**: Runs on port 8000 with auto-reload on file changes

### 🧪 Available Scripts

#### Frontend Scripts
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

#### Backend Scripts
```bash
# Development
uvicorn main:app --reload --port 8000

# Production
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 🐛 Debugging

<details>
<summary><strong>Common Issues & Solutions</strong></summary>

**Port Already in Use**
```bash
# Kill process on port 3000 (macOS/Linux)
sudo lsof -t -i tcp:3000 | xargs kill -9

# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Python Module Not Found**
```bash
# Ensure virtual environment is activated
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows

# Reinstall requirements
pip install -r requirements.txt
```

**Node Modules Issues**
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```
</details>

---

## 📊 Tech Stack

### 🎨 **Frontend Technologies**
| Technology | Version | Purpose |
|------------|---------|----------|
| **Next.js** | 15.5.2 | React framework with App Router |
| **React** | 19.1.0 | UI component library |
| **TypeScript** | 5.x | Type-safe JavaScript |
| **Tailwind CSS** | 4.x | Utility-first CSS framework |
| **Chart.js** | 4.5.0 | Data visualization |
| **React Chart.js 2** | 5.3.0 | React wrapper for Chart.js |

### ⚡ **Backend Technologies**
| Technology | Version | Purpose |
|------------|---------|----------|
| **FastAPI** | Latest | High-performance Python web framework |
| **Python** | 3.8+ | Programming language |
| **Pydantic** | 2.0+ | Data validation using Python type hints |
| **SQLite** | Built-in | Lightweight database for data storage |
| **Scikit-learn** | 1.3+ | Machine learning recommendations |
| **Uvicorn** | Latest | ASGI server for FastAPI |
| **Pandas** | 2.0+ | Data manipulation and analysis |
| **NumPy** | 1.24+ | Numerical computing |
| **Joblib** | 1.3+ | Model persistence and parallel processing |

### 🛠 **Development Tools**
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting (optional)
- **Git**: Version control
- **npm/yarn/pnpm**: Package management
- **Virtual Environment**: Python dependency isolation

---

## 🚀 Deployment

### 🌐 Frontend Deployment (Vercel)

1. **Connect to Vercel**:
   ```bash
   cd frontend
   npm install -g vercel
   vercel login
   vercel --prod
   ```

2. **Environment Variables**:
   - Set `NEXT_PUBLIC_API_URL` to your backend URL
   - Configure any other environment-specific variables

### 🔌 Backend Deployment (Railway/Heroku)

<details>
<summary><strong>Railway Deployment</strong></summary>

1. **Install Railway CLI**:
   ```bash
   npm install -g @railway/cli
   ```

2. **Deploy**:
   ```bash
   cd backend
   railway login
   railway init
   railway up
   ```

3. **Environment Variables**:
   - Set `PYTHON_VERSION=3.11`
   - Configure `DATABASE_URL` if using external database
</details>

<details>
<summary><strong>Docker Deployment</strong></summary>

**Frontend Dockerfile** (frontend/Dockerfile):
```dockerfile
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM base AS build
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Backend Dockerfile** (backend/Dockerfile):
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Docker Compose** (docker-compose.yml):
```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
  
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    volumes:
      - ./backend/data.db:/app/data.db
```
</details>

---

## 🧪 Testing

### 🎯 Frontend Testing
```bash
cd frontend

# Install testing dependencies
npm install --save-dev jest @testing-library/react @testing-library/jest-dom

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

### 🔍 Backend Testing
```bash
cd backend

# Install testing dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest

# Run tests with coverage
pytest --cov=.
```

---

## 📈 Performance Optimization

### 🎨 Frontend Optimizations
- **Turbopack**: Ultra-fast bundling for development
- **Next.js Image Optimization**: Automatic image optimization
- **Code Splitting**: Automatic route-based code splitting
- **Static Generation**: Pre-rendered pages for better performance
- **CSS Optimization**: Tailwind CSS purging and minification

### ⚡ Backend Optimizations
- **FastAPI Performance**: High-performance async framework
- **SQLite WAL Mode**: Better read concurrency
- **Pydantic Validation**: Fast data validation and serialization
- **Uvicorn Server**: Production-ready ASGI server

---

## 🔒 Security

### 🛡 Security Features
- **Privacy by Design**: Data not stored by default
- **CORS Configuration**: Properly configured cross-origin requests
- **Input Validation**: Pydantic models for data validation
- **SQL Injection Prevention**: SQLite with parameterized queries
- **Environment Variables**: Sensitive data stored in env files

### 🔐 Security Best Practices
- Keep dependencies updated
- Use environment variables for sensitive data
- Implement proper authentication in production
- Regular security audits with `npm audit` and `pip-audit`

---

## 🤝 Contributing

### 🎆 How to Contribute

1. **Fork the repository**
2. **Create a feature branch**:
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Run tests**:
   ```bash
   npm test          # Frontend
   pytest            # Backend
   ```
5. **Commit your changes**:
   ```bash
   git commit -m 'Add amazing feature'
   ```
6. **Push to the branch**:
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### 📜 Code Style Guidelines

#### Frontend
- Use TypeScript for all new components
- Follow React best practices and hooks patterns
- Use Tailwind CSS for styling
- Maintain component modularity and reusability

#### Backend
- Follow PEP 8 style guide
- Use type hints for all functions
- Write comprehensive docstrings
- Maintain API documentation

### 🐛 Bug Reports
When reporting bugs, please include:
- Operating system and version
- Node.js and Python versions
- Steps to reproduce the issue
- Expected vs actual behavior
- Screenshots (if applicable)

### ✨ Feature Requests
For feature requests, please provide:
- Clear description of the feature
- Use case and benefits
- Possible implementation approach
- Any relevant mockups or examples

---

## 📜 Documentation

### 📁 Additional Resources
- **API Documentation**: Available at `http://127.0.0.1:8000/docs` when backend is running
- **Component Storybook**: (Future enhancement)
- **User Guide**: (Future enhancement)
- **Admin Documentation**: (Future enhancement)

### 🔗 Useful Links
- [Next.js Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Chart.js Documentation](https://www.chartjs.org/docs/)
- [React Documentation](https://react.dev/)

---

## 📊 Monitoring and Analytics

### 📈 Performance Monitoring
- **Frontend**: Web Vitals tracking with Next.js analytics
- **Backend**: Built-in FastAPI metrics and health checks
- **Database**: SQLite performance monitoring

### 📉 Analytics Integration
Ready for integration with:
- Google Analytics 4
- Mixpanel
- Amplitude
- Custom analytics solutions

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Climate Data Sources**: IPCC, EPA, Carbon Trust
- **Design Inspiration**: Modern sustainability platforms
- **Community**: Open source contributors and environmental advocates
- **Technologies**: Next.js, FastAPI, and all the amazing open-source projects we depend on

---

## 📞 Support

### 🎆 Getting Help
- 🐛 **Bug Reports**: [GitHub Issues](https://github.com/your-username/GreenTrack-Hackathon/issues)
- 💡 **Feature Requests**: [GitHub Discussions](https://github.com/your-username/GreenTrack-Hackathon/discussions)
- 💬 **Community**: Join our sustainability community
- 📧 **Contact**: [your-email@example.com](mailto:your-email@example.com)

### ⭐ Star History

If you find this project helpful, please consider giving it a star! ⭐

---

<div align="center">

### 🌱 **Together, we can make a difference!** 🌍

**Made with ❤️ for a sustainable future**

[![GitHub stars](https://img.shields.io/github/stars/your-username/GreenTrack-Hackathon?style=social)](https://github.com/your-username/GreenTrack-Hackathon/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/your-username/GreenTrack-Hackathon?style=social)](https://github.com/your-username/GreenTrack-Hackathon/network/members)
[![GitHub issues](https://img.shields.io/github/issues/your-username/GreenTrack-Hackathon)](https://github.com/your-username/GreenTrack-Hackathon/issues)

</div>

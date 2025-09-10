# GreenTrack-Hackathon

A privacy-first carbon footprint calculator with explainable recommendations built with Next.js frontend and FastAPI backend.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- Python (v3.8 or higher)

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   py -m pip install -r requirements.txt
   ```

3. Start the backend server:
   ```bash
   py -m uvicorn main:app --reload --port 8000
   ```

   Or use the startup scripts:
   - Windows: Double-click `start_backend.bat`
   - PowerShell: `.\start_backend.ps1`

4. API documentation available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

## 📁 Project Structure

```
GreenTrack-Hackathon/
├── frontend/           # Next.js React application
│   ├── app/           # App router pages
│   ├── components/    # Reusable React components
│   └── public/        # Static assets
├── backend/           # FastAPI Python backend
│   ├── main.py        # FastAPI application
│   ├── schemas.py     # Pydantic models
│   ├── utils.py       # Carbon calculation utilities
│   ├── db.py          # Database operations
│   └── model_utils.py # ML model utilities
└── README.md
```

## 🌱 Features

- **Privacy-First**: Data is not stored by default (opt-in saving)
- **Carbon Footprint Calculator**: Calculate emissions from transport, energy, and diet
- **Explainable Recommendations**: AI-powered suggestions with clear reasoning
- **Real-time Updates**: Live calculation as you input data
- **Modern UI**: Built with Next.js 15 and Tailwind CSS
- **RESTful API**: FastAPI backend with automatic documentation

## 🔧 API Endpoints

- `POST /calculate_footprint/` - Calculate carbon footprint
- `GET /recommendations/` - Get personalized recommendations
- `GET /history/` - View calculation history (if saved)
- `POST /clear_history/` - Clear all saved data

## 🛠 Development

Both frontend and backend support hot reload for development:
- Frontend: Runs on port 3000 with Turbopack
- Backend: Runs on port 8000 with auto-reload

## 📊 Tech Stack

**Frontend:**
- Next.js 15.5.2
- React 19.1.0
- TypeScript
- Tailwind CSS 4.1.13
- Chart.js for data visualization

**Backend:**
- FastAPI
- Python 3.13+
- Pydantic for data validation
- SQLite for optional data storage
- Scikit-learn for ML recommendations

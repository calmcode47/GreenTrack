# 🔗 GreenTrack Backend-Frontend Compatibility Guide

## ✅ Compatibility Status: **COMPLETE**

The GreenTrack backend has been fully updated to be compatible with the frontend API requirements. All endpoints, data models, and authentication flows now work seamlessly together.

## 🚀 Quick Start

### 1. Start the Backend
```bash
cd backend
python main.py
```
Backend will be available at: `http://localhost:8000`

### 2. Start the Frontend
```bash
cd frontend
npm run dev
```
Frontend will be available at: `http://localhost:3000`

## 🔌 API Endpoints

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration  
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Token refresh
- `GET /api/auth/profile` - Get user profile

### Carbon Footprint Endpoints
- `POST /api/footprint` - Submit carbon footprint data
- `GET /api/footprint` - Get footprint history (paginated)
- `GET /api/footprint/analytics` - Get analytics data
- `GET /api/footprint/recommendations` - Get AI recommendations

### Gamification Endpoints
- `GET /api/gamification/achievements` - Get achievements
- `GET /api/gamification/challenges` - Get challenges
- `POST /api/gamification/challenges/{id}/join` - Join challenge
- `GET /api/gamification/leaderboard` - Get leaderboard
- `GET /api/gamification/stats` - Get user stats

### Community Endpoints
- `GET /api/community/posts` - Get community posts (paginated)
- `POST /api/community/posts` - Create new post
- `POST /api/community/posts/{id}/like` - Like a post
- `POST /api/community/posts/{id}/comments` - Comment on post
- `POST /api/community/posts/{id}/share` - Share a post
- `POST /api/community/posts/{id}/report` - Report a post

### Analytics Endpoints
- `POST /api/analytics/events` - Track events
- `GET /api/analytics/dashboard` - Get dashboard data

### Health Check
- `GET /api/health` - Health check endpoint

## 📊 Data Models

### User Profile
```typescript
interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  settings: UserSettings;
  achievements: Achievement[];
  totalPoints: number;
  level: string;
  joinedAt: string;
  lastActive: string;
}
```

### Carbon Footprint Data
```typescript
interface CarbonFootprintData {
  id: string;
  userId: string;
  date: string;
  categories: {
    transportation: number;
    energy: number;
    food: number;
    waste: number;
    consumption: number;
  };
  total: number;
  recommendations: string[];
  comparisonData: {
    previousPeriod: number;
    average: number;
    percentile: number;
  };
}
```

### Achievement
```typescript
interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  points: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: string;
  progress?: {
    current: number;
    target: number;
    percentage: number;
  };
}
```

### Challenge
```typescript
interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  duration: number;
  participants: number;
  startDate: string;
  endDate: string;
  requirements: string[];
  rewards: string[];
  status: 'active' | 'completed' | 'expired';
}
```

## 🔐 Authentication Flow

1. **Registration**: `POST /api/auth/register`
   - Input: `{ name, email, password }`
   - Output: `{ user: UserProfile, token: string }`

2. **Login**: `POST /api/auth/login`
   - Input: `{ email, password }`
   - Output: `{ user: UserProfile, token: string }`

3. **Protected Requests**: Include `Authorization: Bearer <token>` header

4. **Token Refresh**: `POST /api/auth/refresh`
   - Requires valid token
   - Output: `{ token: string }`

## 📝 Sample Data

The backend includes comprehensive sample data for testing:

### Sample Users
- Default user: `user@example.com` / `password`

### Sample Achievements
- "First Steps" - Complete first carbon footprint calculation
- "Eco Warrior" - Reduce carbon footprint by 20%
- "Green Streak" - Log footprint for 7 consecutive days

### Sample Challenges
- "Car-Free Week" - Avoid personal vehicles for one week
- "Plant-Based Month" - Eat only plant-based meals for 30 days

### Sample Community Posts
- Achievement sharing posts
- Eco-tips and recommendations
- User success stories

## 🌐 CORS Configuration

The backend is configured to accept requests from:
- `http://localhost:3000` (Frontend development)
- `http://127.0.0.1:3000` (Alternative localhost)
- `http://localhost:8000` (Backend self-requests)
- Windows-specific origins for compatibility

## 📊 Response Format

All API responses follow a consistent format:

```typescript
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  success: boolean;
}
```

### Paginated Responses
```typescript
interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}
```

## 🔧 Configuration

### Backend Configuration
- Port: `8000`
- Host: `0.0.0.0` (accepts all connections)
- CORS: Enabled for frontend origins
- JWT Token Expiry: 30 minutes

### Frontend Configuration
Create `.env.local` in the frontend directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

## 🧪 Testing the Integration

### 1. Health Check
```bash
curl http://localhost:8000/api/health
```

### 2. Register a User
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Test User", "email": "test@example.com", "password": "password123"}'
```

### 3. Login
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

### 4. Submit Carbon Footprint (with token)
```bash
curl -X POST http://localhost:8000/api/footprint \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{"categories": {"transportation": 50, "energy": 30, "food": 20, "waste": 10, "consumption": 15}}'
```

## 🚨 Error Handling

The backend provides comprehensive error handling:

- **400 Bad Request**: Invalid input data
- **401 Unauthorized**: Missing or invalid authentication
- **404 Not Found**: Resource not found
- **422 Validation Error**: Data validation failed
- **500 Internal Server Error**: Server-side errors

All errors return a consistent format:
```json
{
  "detail": "Error message",
  "status": 400,
  "success": false
}
```

## 🔄 Data Flow

1. **User Registration/Login** → JWT Token issued
2. **Token Storage** → Frontend stores token in localStorage
3. **API Requests** → Include token in Authorization header
4. **Data Submission** → Carbon footprint, posts, etc.
5. **Real-time Updates** → Achievements, leaderboards, analytics

## 📈 Performance Features

- **In-Memory Storage**: Fast data access for demo
- **Pagination**: Efficient data loading
- **Caching**: Response caching for static data
- **Retry Logic**: Frontend automatically retries failed requests
- **Error Recovery**: Graceful handling of network issues

## 🔮 Future Enhancements

- **Database Integration**: Replace in-memory storage with PostgreSQL
- **Real-time Updates**: WebSocket support for live data
- **File Uploads**: Image support for community posts
- **Advanced Analytics**: More detailed carbon footprint analysis
- **AI Integration**: Enhanced recommendations using OpenAI/Anthropic

## ✅ Compatibility Checklist

- [x] Authentication endpoints match frontend expectations
- [x] Data models are consistent between frontend and backend
- [x] CORS configured for cross-origin requests
- [x] JWT token authentication working
- [x] All API endpoints implemented
- [x] Sample data available for testing
- [x] Error handling implemented
- [x] Pagination support added
- [x] Health check endpoint available
- [x] Environment configuration documented

## 🎯 Ready for Production

The GreenTrack backend is now fully compatible with the frontend and ready for:

1. **Development Testing**: Full feature testing with sample data
2. **Integration Testing**: End-to-end workflow validation
3. **Production Deployment**: Database integration and scaling
4. **Feature Enhancement**: Additional functionality development

---

**Status**: ✅ **FULLY COMPATIBLE**  
**Last Updated**: January 2025  
**Version**: 0.4.0
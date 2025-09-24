# Real-Time Achievements Implementation

## Overview

The achievements page has been completely transformed from using static mock data to fetching real-time data from multiple sources, including the backend API and external environmental data services. This implementation provides users with dynamic, up-to-date achievement tracking based on their actual carbon footprint data and real-world environmental benchmarks.

## Architecture

### 1. **API Service Layer** (`services/achievementsApi.ts`)

The core service layer handles all data fetching operations:

- **Backend Integration**: Fetches user stats, achievements, and carbon footprint data from the FastAPI backend
- **External APIs**: Integrates with environmental data sources for global carbon intensity benchmarks
- **Real-time Calculations**: Generates achievements based on actual user behavior and environmental metrics
- **Error Handling**: Robust error handling with graceful fallbacks

#### Key Functions:
- `fetchUserStats()`: Gets user gamification statistics
- `fetchAchievements()`: Retrieves available achievements
- `generateRealTimeAchievements()`: Creates dynamic achievements based on user data
- `fetchEnvironmentalBenchmarks()`: Gets real-time global carbon intensity data
- `fetchAllAchievementsData()`: Main function that orchestrates all data fetching

### 2. **React Hooks** (`hooks/useAchievements.ts`)

Custom hooks provide clean data management:

- **useAchievements**: Main hook for achievements data with loading states and error handling
- **useAnimatedStats**: Hook for animating numerical statistics with smooth transitions
- **Automatic Refresh**: Sets up periodic data refreshing (every 5 minutes)
- **Error Recovery**: Provides retry mechanisms and error clearing functions

#### Features:
- Loading states for initial data fetch and refreshing
- Error handling with retry functionality
- Data filtering by period and category
- Automatic periodic updates
- Optimized re-rendering with React.useCallback

### 3. **Environmental Benchmarks** (`components/EnvironmentalBenchmarks.tsx`)

Real-time environmental data display:

- **Global Carbon Intensity**: Shows current global CO₂ intensity from external APIs
- **User Comparison**: Compares user's carbon footprint against global averages
- **Visual Indicators**: Color-coded progress bars and trend indicators
- **Educational Content**: Explains carbon intensity scales and meanings

#### Data Sources:
- UK Carbon Intensity API for real-time global data
- Backup systems for when external APIs are unavailable
- User data comparison against global benchmarks

## Data Flow

### 1. **Initial Load**
```
User visits achievements page
↓
useAchievements hook initializes
↓
Parallel API calls:
├── Backend: User stats & footprint data
└── External: Environmental benchmarks
↓
Data transformation & achievement generation
↓
UI updates with real data
```

### 2. **Real-time Updates**
```
Every 5 minutes:
├── Background refresh of all data
├── Achievement recalculation
└── UI updates without page reload

Manual refresh available via refresh button
```

### 3. **Achievement Generation Logic**

Achievements are dynamically generated based on:

**Daily Achievements:**
- Morning tracking (completed before 10 AM)
- Low carbon footprint (< 20kg CO₂)
- Evening energy saving challenges

**Weekly Achievements:**
- Consistent logging (5+ days)
- Low weekly average (< 15kg CO₂/day)
- Energy reduction challenges with progress tracking

**Monthly Achievements:**
- Long-term consistency (20+ days)
- Significant carbon offset (100+ kg saved)
- Community engagement milestones

## Real-time Data Sources

### 1. **Backend API Endpoints**

#### User Statistics:
- `GET /api/gamification/stats`: User points, level, and achievement counts
- `GET /api/gamification/achievements`: Available achievements list
- `GET /api/carbon-footprint/history`: User's carbon footprint data over time

#### Authentication:
- Uses JWT tokens from localStorage/sessionStorage
- Automatic token refresh and error handling
- Secure API calls with proper headers

### 2. **External Environmental APIs**

#### Carbon Intensity API:
- **Endpoint**: `https://api.carbonintensity.org.uk/intensity`
- **Data**: Real-time global carbon intensity in gCO₂/kWh
- **Update Frequency**: Every 10 minutes
- **Fallback**: Default values if API is unavailable

#### Future Integrations:
- Weather data for seasonal adjustments
- Regional energy grid data
- Transportation carbon factors
- Renewable energy percentages

## Features

### 1. **Smart Achievement System**

- **Time-based**: Achievements that consider time of day (morning tracker)
- **Progress-based**: Achievements with dynamic progress calculations
- **Comparison-based**: Achievements based on performance vs. benchmarks
- **Streak-based**: Achievements that reward consistency

### 2. **Performance Optimizations**

- **Efficient Data Fetching**: Parallel API calls and Promise.allSettled
- **Smart Caching**: Avoids unnecessary re-fetches
- **Error Boundaries**: Graceful handling of failed requests
- **Loading States**: Smooth loading experiences with skeleton screens

### 3. **User Experience**

- **Real-time Feedback**: Immediate updates when data changes
- **Visual Progress**: Animated progress bars and statistics
- **Environmental Context**: Shows how user compares to global averages
- **Retry Mechanisms**: Easy recovery from network errors

### 4. **Error Handling**

- **Network Errors**: Retry buttons and graceful fallbacks
- **API Failures**: Default data when external services are down
- **Authentication Issues**: Clear error messages and login prompts
- **Data Validation**: Type-safe data handling with TypeScript

## Configuration

### Environment Variables (`.env.local`):
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ACHIEVEMENTS_REFRESH_INTERVAL=300000
NEXT_PUBLIC_ENVIRONMENTAL_DATA_REFRESH_INTERVAL=600000
```

### API Configuration:
- Backend API: Configurable base URL
- Authentication: JWT token-based
- External APIs: Fallback mechanisms for reliability

## Benefits of Real-time Implementation

### 1. **User Engagement**
- **Dynamic Content**: Always fresh and relevant achievements
- **Personal Progress**: Real progress based on actual behavior
- **Global Context**: Understanding of broader environmental impact
- **Immediate Feedback**: Instant recognition of eco-friendly actions

### 2. **Data Accuracy**
- **No Mock Data**: All information based on real measurements
- **Environmental Context**: Actual global carbon intensity data
- **Progress Tracking**: True reflection of user's environmental impact
- **Benchmarking**: Comparison against real-world data

### 3. **Scalability**
- **Modular Architecture**: Easy to add new data sources
- **Efficient Caching**: Reduced server load with smart data management
- **Error Resilience**: Continues working even when some services fail
- **Performance Optimized**: Fast loading and smooth interactions

### 4. **Educational Value**
- **Real Environmental Data**: Users learn about actual carbon intensity
- **Progress Visualization**: Clear understanding of personal impact
- **Global Perspective**: How individual actions compare globally
- **Achievement Context**: Meaningful rewards based on real impact

## Technical Implementation Details

### Data Transformation Pipeline:
1. **Raw API Data**: Fetch from multiple sources
2. **Validation**: Type checking and data sanitization
3. **Calculation**: Generate achievements based on user metrics
4. **Categorization**: Organize by period and category
5. **UI Mapping**: Transform to component-friendly format

### Achievement Calculation Logic:
```typescript
// Example: Low carbon achievement
if (metrics.avgCO2 < 20) {
  achievements.push({
    id: 'daily_low_carbon',
    title: 'Carbon Conscious',
    description: 'Keep daily carbon footprint under 20kg CO₂',
    points: 15,
    completedAt: now,
    co2Saved: 25 - metrics.avgCO2
  });
}
```

### Error Recovery Strategy:
```typescript
const [achievementsResult, environmentalResult] = await Promise.allSettled([
  fetchAllAchievementsData(),
  fetchEnvironmentalBenchmarks()
]);

// Handle partial failures gracefully
if (achievementsResult.status === 'fulfilled') {
  setAchievementsData(achievementsResult.value);
} else {
  console.error('Failed to fetch achievements:', achievementsResult.reason);
  setError('Failed to load achievements data');
}
```

## Future Enhancements

### 1. **Additional Data Sources**
- Weather APIs for seasonal adjustments
- Transportation APIs for commute optimization
- Energy grid APIs for regional carbon factors
- Social impact APIs for community features

### 2. **Machine Learning Integration**
- Predictive achievement suggestions
- Personalized goal recommendations
- Behavior pattern analysis
- Optimization suggestions

### 3. **Real-time Notifications**
- Push notifications for new achievements
- Daily goal reminders
- Environmental impact alerts
- Community achievement sharing

### 4. **Advanced Analytics**
- Historical trend analysis
- Peer comparison features
- Environmental impact forecasting
- Goal achievement probability

## Testing and Reliability

### Error Handling Tests:
- Network failure scenarios
- API timeout handling
- Data validation edge cases
- Authentication error recovery

### Performance Tests:
- Large dataset handling
- Concurrent user scenarios
- Memory usage optimization
- Loading time benchmarks

### Integration Tests:
- Backend API compatibility
- External API reliability
- Data transformation accuracy
- UI state management

## Conclusion

The real-time achievements implementation transforms the user experience from static, mock data to a dynamic, data-driven platform that provides meaningful environmental insights and personalized achievement tracking. Users now see their actual environmental impact, compare against global benchmarks, and earn achievements based on real behavior changes.

This implementation serves as a foundation for future enhancements and demonstrates how modern web applications can integrate multiple data sources to create engaging, educational, and impactful user experiences.
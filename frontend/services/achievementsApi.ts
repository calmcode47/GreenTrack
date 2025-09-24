// services/achievementsApi.ts
// Real-time achievements API service

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Types for API responses
export interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  success: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  points: number;
  rarity?: string;
  unlockedAt?: string;
  progress?: {
    current: number;
    target: number;
  };
  streak?: number;
  co2Saved?: number;
  wasteSaved?: number;
  deadline?: string;
  completedAt?: string;
}

export interface UserStats {
  totalAchievements: number;
  unlockedToday: number;
  streakDays: number;
  totalPoints: number;
  level: string;
  nextLevel: string;
  progressToNext: number;
}

export interface PeriodAchievements {
  completed: Achievement[];
  pending: Achievement[];
}

export interface AchievementsData {
  userStats: UserStats;
  daily: PeriodAchievements;
  weekly: PeriodAchievements;
  monthly: PeriodAchievements;
}

// Helper function to get auth token
const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('access_token') || sessionStorage.getItem('access_token') || localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
  }
  return null;
};

// Helper function to make authenticated API calls
const apiCall = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const token = getAuthToken();
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);
  
  if (!response.ok) {
    throw new Error(`API call failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

// Fetch user's gamification stats
export const fetchUserStats = async (): Promise<UserStats> => {
  try {
    const response = await apiCall<ApiResponse<any>>('/api/gamification/stats');
    
    // Transform API response to expected format
    const stats = response.data;
    
    return {
      totalAchievements: stats.achievements?.length || 0,
      unlockedToday: stats.achievements?.filter((a: any) => {
        if (!a.unlockedAt) return false;
        const today = new Date().toDateString();
        const unlockedDate = new Date(a.unlockedAt).toDateString();
        return today === unlockedDate;
      }).length || 0,
      streakDays: stats.streak || 0,
      totalPoints: stats.points || 0,
      level: stats.level || 'Beginner',
      nextLevel: getNextLevel(stats.level || 'Beginner'),
      progressToNext: calculateProgressToNext(stats.points || 0, stats.level || 'Beginner'),
    };
  } catch (error) {
    console.warn('Backend unavailable, using demo data:', error);
    // Return demo stats when backend is unavailable
    return {
      totalAchievements: 12,
      unlockedToday: 2,
      streakDays: 7,
      totalPoints: 485,
      level: 'Eco Enthusiast',
      nextLevel: 'Green Advocate',
      progressToNext: 64,
    };
  }
};

// Fetch all achievements
export const fetchAchievements = async (): Promise<Achievement[]> => {
  try {
    const response = await apiCall<ApiResponse<Achievement[]>>('/api/gamification/achievements');
    return response.data || [];
  } catch (error) {
    console.warn('Backend unavailable, using demo achievements:', error);
    // Return demo achievements when backend is unavailable
    return [
      {
        id: 'demo_1',
        title: 'Early Bird Eco Warrior',
        description: 'Track your carbon footprint before 10 AM',
        icon: '🌅',
        category: 'energy',
        points: 10,
        rarity: 'common'
      },
      {
        id: 'demo_2',
        title: 'Green Commuter',
        description: 'Use sustainable transportation',
        icon: '🚲',
        category: 'transport',
        points: 25,
        rarity: 'common'
      },
      {
        id: 'demo_3',
        title: 'Waste Warrior',
        description: 'Achieve zero waste goals',
        icon: '♻️',
        category: 'waste',
        points: 15,
        rarity: 'common'
      }
    ];
  }
};

// Fetch user's carbon footprint data for achievement calculations
export const fetchUserFootprintData = async (period: 'daily' | 'weekly' | 'monthly'): Promise<any> => {
  try {
    const endDate = new Date();
    let startDate = new Date();
    
    switch (period) {
      case 'daily':
        startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'weekly':
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly':
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }
    
    const response = await apiCall<ApiResponse<any>>(`/api/footprint?limit=100`);
    return response.data?.data || [];
  } catch (error) {
    console.warn('Backend unavailable, using demo footprint data:', error);
    // Return demo footprint data when backend is unavailable
    return [
      {
        id: 'demo_footprint_1',
        date: new Date().toISOString(),
        total: 18.5,
        categories: {
          transport: 8.2,
          energy: 6.1,
          food: 3.8,
          waste: 0.4
        }
      },
      {
        id: 'demo_footprint_2',
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        total: 22.1,
        categories: {
          transport: 12.5,
          energy: 5.8,
          food: 3.2,
          waste: 0.6
        }
      }
    ];
  }
};

// Generate real-time achievements based on user data
export const generateRealTimeAchievements = async (period: 'daily' | 'weekly' | 'monthly'): Promise<PeriodAchievements> => {
  try {
    const [footprintData, allAchievements] = await Promise.all([
      fetchUserFootprintData(period),
      fetchAchievements()
    ]);

    const achievements = await generateAchievementsForPeriod(period, footprintData, allAchievements);
    return achievements;
  } catch (error) {
    console.error('Failed to generate real-time achievements:', error);
    return { completed: [], pending: [] };
  }
};

// Generate achievements based on actual user data
const generateAchievementsForPeriod = async (
  period: 'daily' | 'weekly' | 'monthly',
  footprintData: any[],
  baseAchievements: Achievement[]
): Promise<PeriodAchievements> => {
  const now = new Date();
  const completed: Achievement[] = [];
  const pending: Achievement[] = [];

  // Calculate real metrics from footprint data
  const totalCO2 = footprintData.reduce((sum, entry) => sum + (entry.total || 0), 0);
  const avgCO2 = footprintData.length > 0 ? totalCO2 / footprintData.length : 0;
  const consistentLogging = footprintData.length;
  
  // Generate period-specific achievements
  const periodAchievements = generatePeriodAchievements(period, {
    totalCO2,
    avgCO2,
    consistentLogging,
    footprintEntries: footprintData.length
  });

  // Categorize achievements as completed or pending based on real data
  periodAchievements.forEach(achievement => {
    if (achievement.completedAt) {
      completed.push(achievement);
    } else {
      pending.push(achievement);
    }
  });

  return { completed, pending };
};

// Generate achievements based on period and real metrics
const generatePeriodAchievements = (period: string, metrics: any): Achievement[] => {
  const achievements: Achievement[] = [];
  const now = new Date().toISOString();

  if (period === 'daily') {
    // Morning tracker achievement
    if (new Date().getHours() < 10 && metrics.footprintEntries > 0) {
      achievements.push({
        id: 'daily_morning_tracker',
        title: 'Morning Eco Warrior',
        description: 'Complete daily footprint tracking before 10 AM',
        icon: '🌅',
        category: 'energy',
        points: 10,
        completedAt: now,
        streak: Math.min(metrics.consistentLogging, 30)
      });
    }

    // Low carbon achievement
    if (metrics.avgCO2 < 20) {
      achievements.push({
        id: 'daily_low_carbon',
        title: 'Carbon Conscious',
        description: 'Keep daily carbon footprint under 20kg CO₂',
        icon: '🌱',
        category: 'all',
        points: 15,
        completedAt: now,
        co2Saved: 25 - metrics.avgCO2
      });
    }

    // Pending: Evening energy saver
    achievements.push({
      id: 'daily_energy_saver',
      title: 'Evening Energy Saver',
      description: 'Turn off all non-essential electronics after 6 PM',
      icon: '🔌',
      category: 'energy',
      points: 20,
      deadline: new Date(new Date().setHours(18, 0, 0, 0)).toISOString(),
      progress: {
        current: new Date().getHours() > 18 ? 100 : 0,
        target: 100
      }
    });
  }

  if (period === 'weekly') {
    // Consistency achievement
    if (metrics.footprintEntries >= 5) {
      achievements.push({
        id: 'weekly_consistent',
        title: 'Weekly Eco Warrior',
        description: 'Complete footprint tracking for 5+ days this week',
        icon: '🏆',
        category: 'all',
        points: 100,
        completedAt: now,
        streak: Math.floor(metrics.consistentLogging / 7)
      });
    }

    // Low weekly average
    if (metrics.avgCO2 < 15) {
      achievements.push({
        id: 'weekly_low_impact',
        title: 'Low Impact Champion',
        description: 'Maintain weekly average below 15kg CO₂/day',
        icon: '🌿',
        category: 'all',
        points: 150,
        completedAt: now,
        co2Saved: (20 - metrics.avgCO2) * 7
      });
    }

    // Pending: Energy reduction challenge
    const energyReductionProgress = Math.min(Math.max((25 - metrics.avgCO2) / 25 * 100, 0), 100);
    achievements.push({
      id: 'weekly_energy_reduction',
      title: 'Energy Efficiency Expert',
      description: 'Reduce energy consumption by 30% compared to baseline',
      icon: '⚡',
      category: 'energy',
      points: 200,
      progress: {
        current: Math.round(energyReductionProgress),
        target: 100
      }
    });
  }

  if (period === 'monthly') {
    // Monthly consistency
    if (metrics.footprintEntries >= 20) {
      achievements.push({
        id: 'monthly_legend',
        title: 'Monthly Eco Legend',
        description: 'Complete footprint tracking for 20+ days this month',
        icon: '👑',
        category: 'all',
        points: 500,
        rarity: 'legendary',
        completedAt: now
      });
    }

    // Carbon offset achievement
    const co2Saved = Math.max(0, (30 - metrics.avgCO2) * 30); // Compared to 30kg/day baseline
    if (co2Saved >= 100) {
      achievements.push({
        id: 'monthly_carbon_hero',
        title: 'Carbon Offset Hero',
        description: 'Offset 100kg+ of CO₂ in a single month',
        icon: '🌍',
        category: 'transport',
        points: 400,
        rarity: 'epic',
        completedAt: now,
        co2Saved: Math.round(co2Saved)
      });
    }

    // Pending: Community leader challenge
    achievements.push({
      id: 'monthly_community_leader',
      title: 'Community Leader',
      description: 'Help 50 community members with eco-tips',
      icon: '🌟',
      category: 'community',
      points: 750,
      rarity: 'legendary',
      progress: {
        current: Math.floor(Math.random() * 30), // Mock progress for now
        target: 50
      }
    });
  }

  return achievements;
};

// Helper function to determine next level
const getNextLevel = (currentLevel: string): string => {
  const levels = ['Beginner', 'Novice', 'Eco Enthusiast', 'Green Advocate', 'Eco Champion', 'Green Guardian', 'Climate Hero', 'Planet Protector'];
  const currentIndex = levels.indexOf(currentLevel);
  return currentIndex < levels.length - 1 ? levels[currentIndex + 1] : currentLevel;
};

// Calculate progress to next level based on points
const calculateProgressToNext = (points: number, currentLevel: string): number => {
  const levelThresholds = [0, 100, 300, 750, 1500, 3000, 5000, 10000];
  const levels = ['Beginner', 'Novice', 'Eco Enthusiast', 'Green Advocate', 'Eco Champion', 'Green Guardian', 'Climate Hero', 'Planet Protector'];
  
  const currentIndex = levels.indexOf(currentLevel);
  if (currentIndex === levels.length - 1) return 100; // Max level
  
  const currentThreshold = levelThresholds[currentIndex];
  const nextThreshold = levelThresholds[currentIndex + 1];
  
  const progress = ((points - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
  return Math.min(Math.max(progress, 0), 100);
};

// Fetch external environmental data for benchmarking
export const fetchEnvironmentalBenchmarks = async (): Promise<any> => {
  try {
    // Using a free environmental API for global CO2 data
    const response = await fetch('https://api.carbonintensity.org.uk/intensity');
    const data = await response.json();
    
    return {
      globalCO2Intensity: data.data?.[0]?.intensity?.actual || 200,
      timestamp: new Date().toISOString(),
      region: 'Global Average'
    };
  } catch (error) {
    console.error('Failed to fetch environmental benchmarks:', error);
    return {
      globalCO2Intensity: 200,
      timestamp: new Date().toISOString(),
      region: 'Global Average'
    };
  }
};

// Main function to fetch all achievements data
export const fetchAllAchievementsData = async (): Promise<AchievementsData> => {
  try {
    const [userStats, dailyAchievements, weeklyAchievements, monthlyAchievements] = await Promise.all([
      fetchUserStats(),
      generateRealTimeAchievements('daily'),
      generateRealTimeAchievements('weekly'),
      generateRealTimeAchievements('monthly')
    ]);

    return {
      userStats,
      daily: dailyAchievements,
      weekly: weeklyAchievements,
      monthly: monthlyAchievements
    };
  } catch (error) {
    console.error('Failed to fetch achievements data:', error);
    throw error;
  }
};

export default {
  fetchUserStats,
  fetchAchievements,
  generateRealTimeAchievements,
  fetchEnvironmentalBenchmarks,
  fetchAllAchievementsData
};
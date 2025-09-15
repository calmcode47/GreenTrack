// Comprehensive API Service for GreenTrack Frontend-Backend Integration

interface ApiConfig {
  baseURL: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  success: boolean;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Configuration
const API_CONFIG: ApiConfig = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
};

// Types for API requests and responses
export interface UserProfile {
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

export interface UserSettings {
  notifications: boolean;
  darkMode: boolean;
  language: string;
  units: 'metric' | 'imperial';
  privacy: 'public' | 'private' | 'friends';
}

export interface CarbonFootprintData {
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

export interface Achievement {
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

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  duration: number; // in days
  participants: number;
  startDate: string;
  endDate: string;
  requirements: string[];
  rewards: string[];
  status: 'active' | 'completed' | 'expired';
}

export interface CommunityPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  images?: string[];
  type: 'tip' | 'achievement' | 'question' | 'celebration';
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
  tags: string[];
  location?: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userAvatar: string;
  points: number;
  level: string;
  achievements: number;
  location: string;
  streak: number;
}

// HTTP Client with retry logic
class ApiClient {
  private config: ApiConfig;

  constructor(config: ApiConfig) {
    this.config = config;
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async makeRequest<T>(
    url: string,
    options: RequestInit,
    attempt = 1
  ): Promise<ApiResponse<T>> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(`${this.config.baseURL}${url}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        data: data.data || data,
        status: response.status,
        message: data.message || 'Success',
        success: true,
      };
    } catch (error) {
      if (attempt < this.config.retryAttempts) {
        await this.delay(this.config.retryDelay * attempt);
        return this.makeRequest<T>(url, options, attempt + 1);
      }

      throw error;
    }
  }

  async get<T>(url: string, headers?: HeadersInit): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, { method: 'GET', headers });
  }

  async post<T>(url: string, data?: any, headers?: HeadersInit): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      method: 'POST',
      body: JSON.stringify(data),
      headers,
    });
  }

  async put<T>(url: string, data?: any, headers?: HeadersInit): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, {
      method: 'PUT',
      body: JSON.stringify(data),
      headers,
    });
  }

  async delete<T>(url: string, headers?: HeadersInit): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(url, { method: 'DELETE', headers });
  }
}

// Initialize API client
const apiClient = new ApiClient(API_CONFIG);

// Authentication token management
let authToken: string | null = null;

export const setAuthToken = (token: string) => {
  authToken = token;
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', token);
  }
};

export const getAuthToken = (): string | null => {
  if (authToken) return authToken;
  if (typeof window !== 'undefined') {
    return localStorage.getItem('authToken');
  }
  return null;
};

export const clearAuthToken = () => {
  authToken = null;
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken');
  }
};

const getAuthHeaders = (): HeadersInit => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// API Services
export const authService = {
  async login(email: string, password: string): Promise<ApiResponse<{ user: UserProfile; token: string }>> {
    const response = await apiClient.post<{ user: UserProfile; token: string }>('/auth/login', {
      email,
      password,
    });
    
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    
    return response;
  },

  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: UserProfile; token: string }>> {
    const response = await apiClient.post<{ user: UserProfile; token: string }>('/auth/register', userData);
    
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    
    return response;
  },

  async logout(): Promise<ApiResponse<{}>> {
    const response = await apiClient.post<{}>('/auth/logout', {}, getAuthHeaders());
    clearAuthToken();
    return response;
  },

  async refreshToken(): Promise<ApiResponse<{ token: string }>> {
    const response = await apiClient.post<{ token: string }>('/auth/refresh', {}, getAuthHeaders());
    
    if (response.success && response.data.token) {
      setAuthToken(response.data.token);
    }
    
    return response;
  },

  async getProfile(): Promise<ApiResponse<UserProfile>> {
    return apiClient.get<UserProfile>('/auth/profile', getAuthHeaders());
  },
};

export const carbonFootprintService = {
  async submitFootprint(data: Partial<CarbonFootprintData>): Promise<ApiResponse<CarbonFootprintData>> {
    return apiClient.post<CarbonFootprintData>('/footprint', data, getAuthHeaders());
  },

  async getFootprintHistory(
    page = 1,
    limit = 10,
    dateRange?: { start: string; end: string }
  ): Promise<ApiResponse<PaginatedResponse<CarbonFootprintData>>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(dateRange && { start: dateRange.start, end: dateRange.end }),
    });
    
    return apiClient.get<PaginatedResponse<CarbonFootprintData>>(`/footprint?${params}`, getAuthHeaders());
  },

  async getFootprintAnalytics(period: 'week' | 'month' | 'year' = 'month'): Promise<ApiResponse<{
    trends: { date: string; value: number }[];
    breakdown: { category: string; percentage: number; value: number }[];
    insights: string[];
    goals: { target: number; current: number; progress: number }[];
  }>> {
    return apiClient.get(`/footprint/analytics?period=${period}`, getAuthHeaders());
  },

  async getRecommendations(): Promise<ApiResponse<{
    personalized: string[];
    trending: string[];
    category: { [key: string]: string[] };
  }>> {
    return apiClient.get('/footprint/recommendations', getAuthHeaders());
  },
};

export const gamificationService = {
  async getAchievements(): Promise<ApiResponse<Achievement[]>> {
    return apiClient.get<Achievement[]>('/gamification/achievements', getAuthHeaders());
  },

  async getChallenges(status?: string): Promise<ApiResponse<Challenge[]>> {
    const params = status ? `?status=${status}` : '';
    return apiClient.get<Challenge[]>(`/gamification/challenges${params}`, getAuthHeaders());
  },

  async joinChallenge(challengeId: string): Promise<ApiResponse<{ success: boolean; challenge: Challenge }>> {
    return apiClient.post<{ success: boolean; challenge: Challenge }>(`/gamification/challenges/${challengeId}/join`, {}, getAuthHeaders());
  },

  async getLeaderboard(type: 'global' | 'friends' | 'local' = 'global', limit = 50): Promise<ApiResponse<LeaderboardEntry[]>> {
    return apiClient.get<LeaderboardEntry[]>(`/gamification/leaderboard?type=${type}&limit=${limit}`, getAuthHeaders());
  },

  async getUserStats(): Promise<ApiResponse<{
    points: number;
    level: string;
    rank: number;
    achievements: Achievement[];
    activeChallenges: Challenge[];
    streak: number;
  }>> {
    return apiClient.get('/gamification/stats', getAuthHeaders());
  },
};

export const communityService = {
  async getPosts(
    page = 1,
    limit = 10,
    type?: string,
    tag?: string
  ): Promise<ApiResponse<PaginatedResponse<CommunityPost>>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(type && { type }),
      ...(tag && { tag }),
    });
    
    return apiClient.get<PaginatedResponse<CommunityPost>>(`/community/posts?${params}`, getAuthHeaders());
  },

  async createPost(postData: {
    content: string;
    type: string;
    images?: string[];
    tags?: string[];
    location?: string;
  }): Promise<ApiResponse<CommunityPost>> {
    return apiClient.post<CommunityPost>('/community/posts', postData, getAuthHeaders());
  },

  async likePost(postId: string): Promise<ApiResponse<{ liked: boolean; likes: number }>> {
    return apiClient.post<{ liked: boolean; likes: number }>(`/community/posts/${postId}/like`, {}, getAuthHeaders());
  },

  async commentOnPost(postId: string, content: string): Promise<ApiResponse<{ comment: any }>> {
    return apiClient.post<{ comment: any }>(`/community/posts/${postId}/comments`, { content }, getAuthHeaders());
  },

  async sharePost(postId: string): Promise<ApiResponse<{ shared: boolean; shares: number }>> {
    return apiClient.post<{ shared: boolean; shares: number }>(`/community/posts/${postId}/share`, {}, getAuthHeaders());
  },

  async reportPost(postId: string, reason: string): Promise<ApiResponse<{ reported: boolean }>> {
    return apiClient.post<{ reported: boolean }>(`/community/posts/${postId}/report`, { reason }, getAuthHeaders());
  },
};

export const analyticsService = {
  async trackEvent(event: {
    name: string;
    category: string;
    label?: string;
    value?: number;
    userId?: string;
  }): Promise<ApiResponse<{ tracked: boolean }>> {
    return apiClient.post<{ tracked: boolean }>('/analytics/events', event, getAuthHeaders());
  },

  async getDashboardData(): Promise<ApiResponse<{
    totalUsers: number;
    totalFootprints: number;
    co2Saved: number;
    treesPlanted: number;
    activeChallenges: number;
    userGrowth: { date: string; users: number }[];
    popularChallenges: Challenge[];
    recentAchievements: Achievement[];
  }>> {
    return apiClient.get('/analytics/dashboard', getAuthHeaders());
  },
};

// Utility functions for error handling
export const handleApiError = (error: any): string => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error?.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
};

// Cache management
export const clearApiCache = () => {
  if (typeof window !== 'undefined' && 'caches' in window) {
    caches.keys().then(cacheNames => {
      cacheNames.forEach(cacheName => {
        caches.delete(cacheName);
      });
    });
  }
};

// Health check
export const healthCheck = async (): Promise<boolean> => {
  try {
    const response = await apiClient.get<{ status: string }>('/health');
    return response.success && response.data.status === 'ok';
  } catch {
    return false;
  }
};

export default {
  authService,
  carbonFootprintService,
  gamificationService,
  communityService,
  analyticsService,
  setAuthToken,
  getAuthToken,
  clearAuthToken,
  handleApiError,
  clearApiCache,
  healthCheck,
};
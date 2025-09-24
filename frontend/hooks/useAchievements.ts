// hooks/useAchievements.ts
// Custom hook for managing achievements data with real-time updates

import { useState, useEffect, useCallback } from 'react';
import { fetchAllAchievementsData, fetchEnvironmentalBenchmarks, AchievementsData, UserStats, Achievement } from '../services/achievementsApi';

interface UseAchievementsReturn {
  // Data
  achievementsData: AchievementsData | null;
  environmentalData: any | null;
  
  // Loading states
  isLoading: boolean;
  isRefreshing: boolean;
  
  // Error handling
  error: string | null;
  
  // Actions
  refreshData: () => Promise<void>;
  clearError: () => void;
  
  // Computed data
  filteredAchievements: (period: 'daily' | 'weekly' | 'monthly', category: string) => { completed: Achievement[], pending: Achievement[] };
}

export const useAchievements = (): UseAchievementsReturn => {
  const [achievementsData, setAchievementsData] = useState<AchievementsData | null>(null);
  const [environmentalData, setEnvironmentalData] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initial data fetch
  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      
      setError(null);

      // Fetch achievements and environmental data in parallel
      const [achievementsResult, environmentalResult] = await Promise.allSettled([
        fetchAllAchievementsData(),
        fetchEnvironmentalBenchmarks()
      ]);

      // Handle achievements data
      if (achievementsResult.status === 'fulfilled') {
        setAchievementsData(achievementsResult.value);
      } else {
        console.error('Failed to fetch achievements:', achievementsResult.reason);
        setError('Failed to load achievements data');
      }

      // Handle environmental data
      if (environmentalResult.status === 'fulfilled') {
        setEnvironmentalData(environmentalResult.value);
      } else {
        console.error('Failed to fetch environmental data:', environmentalResult.reason);
        // Environmental data failure is not critical, so we don't set error
      }

    } catch (err) {
      console.error('Error fetching achievements data:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while loading data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Refresh data function
  const refreshData = useCallback(() => fetchData(true), [fetchData]);

  // Clear error function
  const clearError = useCallback(() => setError(null), []);

  // Filter achievements by period and category
  const filteredAchievements = useCallback((period: 'daily' | 'weekly' | 'monthly', category: string) => {
    if (!achievementsData) return { completed: [], pending: [] };

    const periodData = achievementsData[period];
    
    if (category === 'all') {
      return periodData;
    }

    return {
      completed: periodData.completed.filter(achievement => achievement.category === category),
      pending: periodData.pending.filter(achievement => achievement.category === category)
    };
  }, [achievementsData]);

  // Initial data fetch on mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Set up periodic refresh (every 5 minutes)
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData();
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [refreshData]);

  return {
    achievementsData,
    environmentalData,
    isLoading,
    isRefreshing,
    error,
    refreshData,
    clearError,
    filteredAchievements
  };
};

// Hook for animated stats counter
export const useAnimatedStats = (targetStats: UserStats | null, duration = 2000) => {
  const [animatedStats, setAnimatedStats] = useState({
    totalAchievements: 0,
    unlockedToday: 0,
    streakDays: 0,
    totalPoints: 0
  });

  useEffect(() => {
    if (!targetStats) return;

    const steps = 60;
    const interval = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;

      setAnimatedStats({
        totalAchievements: Math.floor(targetStats.totalAchievements * progress),
        unlockedToday: Math.floor(targetStats.unlockedToday * progress),
        streakDays: Math.floor(targetStats.streakDays * progress),
        totalPoints: Math.floor(targetStats.totalPoints * progress)
      });

      if (step >= steps) {
        clearInterval(timer);
        // Ensure final values are exact
        setAnimatedStats({
          totalAchievements: targetStats.totalAchievements,
          unlockedToday: targetStats.unlockedToday,
          streakDays: targetStats.streakDays,
          totalPoints: targetStats.totalPoints
        });
      }
    }, interval);

    return () => clearInterval(timer);
  }, [targetStats, duration]);

  return animatedStats;
};

export default useAchievements;
import { useState, useEffect, useCallback } from 'react';

// Hook for API health monitoring
export const useApiHealth = () => {
  const [isHealthy, setIsHealthy] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const checkHealth = useCallback(async () => {
    setIsChecking(true);
    try {
      const response = await fetch('/api/health');
      setIsHealthy(response.ok);
      setLastCheck(new Date());
    } catch {
      setIsHealthy(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [checkHealth]);

  return {
    isHealthy,
    lastCheck,
    isChecking,
    checkHealth,
  };
};

// Hook for carbon footprint management
export const useCarbonFootprint = () => {
  const [footprintData, setFootprintData] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitFootprint = useCallback(async (data: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/footprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (response.ok) {
        const result = await response.json();
        setFootprintData(prev => [result, ...prev]);
        return result;
      }
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadFootprintHistory = useCallback(async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/footprint?page=${page}&limit=${limit}`);
      if (response.ok) {
        const result = await response.json();
        setFootprintData(result.data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    footprintData,
    analytics,
    recommendations,
    loading,
    error,
    submitFootprint,
    loadFootprintHistory,
  };
};

// Combined integration hook
export const useApiIntegration = () => {
  const apiHealth = useApiHealth();
  const carbonFootprint = useCarbonFootprint();

  return {
    apiHealth,
    carbonFootprint,
  };
};

export default useApiIntegration;
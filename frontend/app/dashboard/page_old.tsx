'use client';

import React, { useState, useEffect } from 'react';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
} from 'chart.js';
import {
  Calendar,
  TrendingDown,
  TrendingUp,
  Award,
  Target,
  Zap,
  Car,
  Home,
  Utensils,
  Recycle,
  Leaf,
  ChevronRight,
  Bell,
  Settings,
  Download,
  Share2,
  Filter,
  Eye,
  BarChart3,
  PieChart,
  Activity,
  Users,
  MapPin,
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const DashboardPage = () => {
  const { user, token, loading: authLoading } = useAuth();
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Get API URL with Windows compatibility
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    if (!authLoading && user) {
      // Use the authenticated user's email as user ID
      const userIdentifier = user.email || user.username || 'demo-user';
      fetchHistory(userIdentifier);
    } else if (!authLoading && !user) {
      setError('Please log in to view your dashboard');
      setIsLoading(false);
    }
  }, [user, authLoading]);

  const fetchHistory = async (userIdParam: string) => {
    if (!userIdParam) {
      setError('User ID is required');
      setIsLoading(false);
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/history/?user_id=${encodeURIComponent(userIdParam)}&limit=10`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setHistoryData(data.history || []);
    } catch (err) {
      console.error('Error fetching history:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch history');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate metrics from real data
  const dailyScore = historyData.length > 0 ? historyData[0]?.total || 0 : 0;
  const weeklyTrend = historyData.length >= 2 ? 
    (historyData[0]?.total > historyData[1]?.total ? 'up' : 'down') : 'stable';
  const totalEntries = historyData.length;

  // Prepare chart data from history
  const chartLabels = historyData.slice(0, 7).reverse().map((_, index) => `Entry ${index + 1}`);
  const chartData = historyData.slice(0, 7).reverse().map(entry => entry.total || 0);

  const lineData = {
    labels: chartLabels.length > 0 ? chartLabels : ['No Data'],
    datasets: [
      {
        label: 'Carbon Footprint (kg CO₂)',
        data: chartData.length > 0 ? chartData : [0],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.3,
      },
    ],
  };

  // Pie chart data for latest entry breakdown
  const latestEntry = historyData[0];
  const pieData = latestEntry ? {
    labels: ['Car', 'Bus', 'Train', 'Flight', 'Electricity', 'Meat'],
    datasets: [
      {
        data: [
          latestEntry.car_km * 0.17,
          latestEntry.bus_km * 0.105,
          latestEntry.train_km * 0.035,
          latestEntry.flight_hrs * 90.0,
          latestEntry.electricity_kwh * 0.47,
          latestEntry.meat_kg * 27.0,
        ],
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
        ],
        borderWidth: 2,
      },
    ],
  } : null;

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
        text: 'Carbon Footprint Over Time',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-8">
        <div className="container mx-auto px-4">
          <div className="bg-white dark:bg-gray-800 p-12 rounded-3xl shadow-2xl max-w-4xl mx-auto text-center">
            <div className="animate-bounce-in">
              <h1 className="text-5xl font-bold text-green-700 dark:text-green-400 mb-8">Your Eco Dashboard</h1>
              <div className="inline-block animate-wiggle">
                <div className="text-8xl mb-4">📊</div>
              </div>
              <p className="text-xl text-gray-600 dark:text-gray-400 animate-fade-in-up delay-300">Loading your sustainability insights...</p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-8">
      <div className="container mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-green-700 dark:text-green-400 mb-4 animate-bounce-in">
            🌿 Welcome{user?.full_name ? `, ${user.full_name}` : ''}!
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 animate-fade-in-up delay-200">
            Track your journey towards a sustainable future
          </p>
          {user && (
            <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/30 rounded-xl inline-block">
              <p className="text-green-700 dark:text-green-300 font-medium">
                ✅ Successfully signed in as {user.email}
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-6 py-4 rounded-2xl mb-8 max-w-4xl mx-auto animate-wiggle">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⚠️</span>
              <span className="font-semibold">Error loading data: {error}</span>
            </div>
            {error.includes('User ID') && (
              <div className="mt-4 text-center">
                <a href="/data-input" className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded inline-block">
                  Go to Data Input Page
                </a>
              </div>
            )}
          </div>
        )}
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 max-w-6xl mx-auto">
          <div className="bg-gradient-to-br from-green-100 to-green-200 dark:from-green-800 dark:to-green-900 p-8 rounded-3xl shadow-2xl hover-lift animate-card-flip delay-100">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-float">🌍</div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-3">Latest Carbon Score</h3>
              <p className="text-5xl font-extrabold text-green-600 dark:text-green-300 mb-2">{dailyScore.toFixed(1)}</p>
              <p className="text-lg text-gray-600 dark:text-gray-400">kg CO₂</p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-800 dark:to-blue-900 p-8 rounded-3xl shadow-2xl hover-lift animate-card-flip delay-200">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-float delay-200">
                {weeklyTrend === 'up' ? '📈' : weeklyTrend === 'down' ? '📉' : '📋'}
              </div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-3">Weekly Trend</h3>
              <p className="text-5xl font-extrabold text-blue-600 dark:text-blue-300 mb-2 capitalize">
                {weeklyTrend === 'up' ? 'Rising' : weeklyTrend === 'down' ? 'Falling' : 'Stable'}
              </p>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                {weeklyTrend === 'down' ? 'Great progress!' : weeklyTrend === 'up' ? 'Room for improvement' : 'Keep it steady'}
              </p>
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-800 dark:to-purple-900 p-8 rounded-3xl shadow-2xl hover-lift animate-card-flip delay-300">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-float delay-300">📊</div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-3">Total Entries</h3>
              <p className="text-5xl font-extrabold text-purple-600 dark:text-purple-300 mb-2">{totalEntries}</p>
              <p className="text-lg text-gray-600 dark:text-gray-400">data points</p>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Line Chart */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-2xl hover-glow animate-slide-in-left">
            <div className="flex items-center mb-6">
              <span className="text-4xl mr-4">📈</span>
              <h3 className="text-3xl font-bold text-gray-800 dark:text-gray-200">Carbon Journey</h3>
            </div>
            <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-gray-700 dark:to-gray-600 p-6 rounded-2xl">
              <Line data={lineData} options={{
                ...options,
                plugins: {
                  ...options.plugins,
                  legend: {
                    ...options.plugins?.legend,
                    labels: {
                      usePointStyle: true,
                      font: {
                        size: 14,
                        weight: 'bold'
                      }
                    }
                  }
                }
              }} />
            </div>
          </div>
          
          {/* Pie Chart */}
          {pieData && (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-2xl hover-glow animate-slide-in-right delay-200">
              <div className="flex items-center mb-6">
                <span className="text-4xl mr-4">🥧</span>
                <h3 className="text-3xl font-bold text-gray-800 dark:text-gray-200">Impact Breakdown</h3>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-gray-700 dark:to-gray-600 p-6 rounded-2xl">
                <Pie data={pieData} options={{ 
                  responsive: true, 
                  plugins: { 
                    legend: { 
                      position: 'bottom' as const,
                      labels: {
                        usePointStyle: true,
                        font: {
                          size: 12,
                          weight: 'bold'
                        },
                        padding: 20
                      }
                    }
                  }
                }} />
              </div>
            </div>
          )}
        </div>

        {/* Insights Section */}
        <div className="mt-12 max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-8 rounded-3xl shadow-2xl animate-zoom-in delay-500">
            <div className="text-center">
              <h3 className="text-4xl font-bold mb-4 animate-glow">🌱 Sustainability Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="bg-white bg-opacity-20 backdrop-blur-sm p-6 rounded-2xl hover-scale">
                  <div className="text-3xl mb-3">🏆</div>
                  <h4 className="text-xl font-semibold mb-2">Achievement</h4>
                  <p className="opacity-90">{totalEntries >= 5 ? 'Data tracking pro!' : 'Keep logging data!'}</p>
                </div>
                <div className="bg-white bg-opacity-20 backdrop-blur-sm p-6 rounded-2xl hover-scale delay-100">
                  <div className="text-3xl mb-3">💯</div>
                  <h4 className="text-xl font-semibold mb-2">Progress</h4>
                  <p className="opacity-90">{weeklyTrend === 'down' ? 'Reducing emissions!' : 'Track more to improve!'}</p>
                </div>
                <div className="bg-white bg-opacity-20 backdrop-blur-sm p-6 rounded-2xl hover-scale delay-200">
                  <div className="text-3xl mb-3">🚀</div>
                  <h4 className="text-xl font-semibold mb-2">Next Step</h4>
                  <p className="opacity-90">Log more activities to see detailed patterns!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default DashboardPage;

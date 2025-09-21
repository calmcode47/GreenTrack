'use client';

import React from 'react';
import { Line, Bar, Doughnut, Radar, Pie } from 'react-chartjs-2';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardBackground from '@/components/DashboardBackground';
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
  Sparkles,
  Globe,
  TreePine,
  Flame,
  Droplets,
  Wind,
  Sun,
  Moon,
  Lightbulb,
  Gauge,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Calendar as CalendarIcon,
  Shield,
  Star,
  Trophy,
  Coins,
  Timer,
  RotateCcw,
  TrendingUp as TrendUp,
  AlertTriangle,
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
  const [historyData, setHistoryData] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  
  // Get API URL with Windows compatibility
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  React.useEffect(() => {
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

  // Mock data for enhanced visualization
  const mockData = {
    carbonFootprint: {
      current: 4.2,
      target: 3.0,
      previous: 4.8,
      unit: 'kg CO₂'
    },
    energyUsage: {
      current: 320,
      target: 280,
      previous: 350,
      unit: 'kWh'
    },
    waterConsumption: {
      current: 180,
      target: 150,
      previous: 200,
      unit: 'L'
    },
    recyclingRate: {
      current: 72,
      target: 85,
      previous: 68,
      unit: '%'
    },
    transportEmissions: {
      current: 2.1,
      target: 1.5,
      previous: 2.4,
      unit: 'kg CO₂'
    },
    sustainabilityScore: {
      current: 78,
      target: 90,
      previous: 74,
      unit: '/100'
    },
    // New enhanced metrics
    totalImpact: {
      carbonSaved: 156.7,
      treesEquivalent: 12,
      moneySaved: 89.50,
      unit: 'kg CO₂'
    },
    monthlyMetrics: {
      reduction: 23.4,
      saved: 45.20,
      streak: 15,
      unit: '%'
    },
    achievements: [
      { id: 1, title: 'Carbon Reducer', description: 'Reduced emissions for 7 days', icon: '🌱', unlocked: true, date: '2024-01-15' },
      { id: 2, title: 'Eco Warrior', description: 'Maintained streak for 15 days', icon: '⚔️', unlocked: true, date: '2024-01-20' },
      { id: 3, title: 'Green Champion', description: 'Saved 100kg CO₂ total', icon: '🏆', unlocked: true, date: '2024-01-25' },
      { id: 4, title: 'Sustainability Master', description: 'Reach 90+ eco score', icon: '🎯', unlocked: false, progress: 78 },
      { id: 5, title: 'Data Enthusiast', description: 'Log data for 30 days', icon: '📊', unlocked: false, progress: 15 },
      { id: 6, title: 'Community Leader', description: 'Top 10% in your area', icon: '👑', unlocked: false, progress: 65 }
    ],
    quickActions: [
      { id: 1, title: 'Log Today\'s Data', description: 'Track your daily emissions', icon: '📝', action: '/data-input', color: 'emerald' },
      { id: 2, title: 'View Trends', description: 'Analyze your progress', icon: '📈', action: '/analytics', color: 'blue' },
      { id: 3, title: 'Play Eco Games', description: 'Learn while having fun', icon: '🎮', action: '/games', color: 'purple' },
      { id: 4, title: 'Community Impact', description: 'See collective progress', icon: '🌍', action: '/community-impact', color: 'teal' },
      { id: 5, title: 'Achievements', description: 'Check your badges', icon: '🏆', action: '/achievements', color: 'amber' },
      { id: 6, title: 'Learn More', description: 'Sustainability tips', icon: '💡', action: '/learn-more', color: 'green' }
    ]
  };

  // Generate mock historical data for charts
  const generateMockHistory = () => {
    const labels = ['6 days ago', '5 days ago', '4 days ago', '3 days ago', '2 days ago', 'Yesterday', 'Today'];
    const carbonData = [5.2, 4.8, 4.5, 4.1, 3.9, 4.2, 3.8];
    const energyData = [380, 350, 340, 320, 310, 320, 295];
    const waterData = [220, 200, 190, 180, 175, 180, 165];
    return { labels, carbonData, energyData, waterData };
  };

  const mockHistory = generateMockHistory();

  // Calculate metrics from real data or use mock data as fallback
  const dailyScore = historyData.length > 0 ? historyData[0]?.total || 0 : mockData.carbonFootprint.current;
  const weeklyTrend = historyData.length >= 2 ? 
    (historyData[0]?.total > historyData[1]?.total ? 'up' : 'down') : 
    (mockData.carbonFootprint.current < mockData.carbonFootprint.previous ? 'down' : 'up');
  const totalEntries = historyData.length > 0 ? historyData.length : 24;

  // Prepare chart data from history or use mock data
  const chartLabels = historyData.length > 0 
    ? historyData.slice(0, 7).reverse().map((_: any, index: number) => `Entry ${index + 1}`)
    : mockHistory.labels;
  const chartData = historyData.length > 0 
    ? historyData.slice(0, 7).reverse().map((entry: any) => entry.total || 0)
    : mockHistory.carbonData;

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

  // Pie chart data for latest entry breakdown or mock data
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
  } : {
    // Mock pie chart data when no real data is available
    labels: ['Transport', 'Energy', 'Food', 'Water', 'Waste', 'Other'],
    datasets: [
      {
        data: [1.8, 1.2, 0.8, 0.3, 0.2, 0.1],
        backgroundColor: [
          '#EF4444',
          '#3B82F6',
          '#F59E0B',
          '#10B981',
          '#8B5CF6',
          '#F97316',
        ],
        borderWidth: 2,
      },
    ],
  };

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
      <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 dark:from-gray-900 dark:via-green-900/20 dark:to-gray-800 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="bg-white/80 backdrop-blur-xl dark:bg-gray-800/80 p-12 rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/20 text-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="inline-block mb-6"
            >
              <div className="text-8xl">🌱</div>
            </motion.div>
            <h1 className="text-6xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent mb-4">
              Eco Dashboard
            </h1>
            <motion.div 
              className="flex justify-center items-center space-x-2 mb-8"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="w-3 h-3 bg-emerald-500 rounded-full animate-bounce" />
              <div className="w-3 h-3 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
              <div className="w-3 h-3 bg-cyan-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            </motion.div>
            <p className="text-xl text-gray-600 dark:text-gray-300 font-medium">Loading your sustainability insights...</p>
          </motion.div>
        </div>
      </main>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const cardVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  return (
    <ProtectedRoute>
      <main className="min-h-screen relative overflow-hidden">
      {/* Dynamic Animated Background */}
      <DashboardBackground />
      <div className="fixed inset-0 bg-gradient-to-br from-slate-50/80 via-white/80 to-gray-100/80 dark:from-slate-900/80 dark:via-gray-900/80 dark:to-slate-800/80 backdrop-blur-sm">
        {/* Subtle Corporate Grid */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.08]">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px'
          }} />
        </div>

        {/* Floating Data Visualization Elements */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`chart-${i}`}
            className="absolute opacity-5 dark:opacity-10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${80 + Math.random() * 60}px`,
              height: `${80 + Math.random() * 60}px`,
            }}
            animate={{
              y: [0, -40, 0],
              rotate: [0, 180, 360],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 20 + Math.random() * 10,
              repeat: Infinity,
              delay: i * 3,
              ease: "easeInOut"
            }}
          >
            <div className={`w-full h-full ${
              i % 4 === 0 ? 'bg-blue-500 rounded-lg' :
              i % 4 === 1 ? 'bg-indigo-500 rounded-full' :
              i % 4 === 2 ? 'bg-purple-500 rotate-45 rounded-lg' :
              'bg-cyan-500 rounded-full'
            }`} />
          </motion.div>
        ))}

        {/* Professional Gradient Orbs */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`orb-${i}`}
            className="absolute rounded-full blur-3xl opacity-10 dark:opacity-20"
            style={{
              width: `${300 + Math.random() * 200}px`,
              height: `${300 + Math.random() * 200}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: [
                'radial-gradient(circle, rgba(59, 130, 246, 0.4), transparent)',
                'radial-gradient(circle, rgba(99, 102, 241, 0.4), transparent)',
                'radial-gradient(circle, rgba(139, 92, 246, 0.4), transparent)'
              ][i % 3]
            }}
            animate={{
              x: [0, 150, -100, 0],
              y: [0, -120, 80, 0],
              scale: [1, 1.3, 0.9, 1],
            }}
            transition={{
              duration: 25 + i * 8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 5
            }}
          />
        ))}

        {/* Subtle Data Points */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={`point-${i}`}
            className="absolute w-2 h-2 bg-blue-400/30 dark:bg-blue-400/50 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              scale: [0.5, 2, 0.5],
              opacity: [0.3, 0.8, 0.3],
              y: [0, -30, 0],
            }}
            transition={{
              duration: 4 + Math.random() * 3,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      <motion.div 
        className="max-w-7xl mx-auto relative z-10 py-12 px-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >

        {/* Professional Header Section */}
        <motion.div 
          className="text-center mb-8 relative"
          variants={itemVariants}
        >
          <motion.div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 shadow-xl mb-8"
            animate={{ 
              scale: [1, 1.05, 1],
              boxShadow: [
                "0 10px 30px rgba(59, 130, 246, 0.3)",
                "0 15px 40px rgba(99, 102, 241, 0.4)",
                "0 10px 30px rgba(59, 130, 246, 0.3)"
              ]
            }}
            transition={{ 
              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              boxShadow: { duration: 3, repeat: Infinity }
            }}
          >
            <BarChart3 className="h-10 w-10 text-white" />
          </motion.div>
          
          <motion.h1 
            className="text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Analytics
            <motion.span 
              className="block text-3xl lg:text-4xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent"
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
              }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              Dashboard
            </motion.span>
          </motion.h1>
          
          <motion.p 
            className="text-xl text-gray-600 dark:text-gray-300 font-medium mb-8"
            variants={itemVariants}
          >
            Welcome{user?.full_name ? `, ${user.full_name}` : ''}! Track your sustainability progress with data-driven insights
          </motion.p>
          
          {user && (
            <motion.div 
              className="inline-flex items-center space-x-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl px-6 py-4 rounded-2xl border border-gray-200/50 dark:border-gray-700/50 shadow-lg"
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
            >
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-gray-700 dark:text-gray-300 font-medium">Signed in as {user.email}</span>
            </motion.div>
          )}
        </motion.div>

        {/* Error Display */}
        {error && (
          <motion.div 
            className="bg-red-50/80 dark:bg-red-900/30 backdrop-blur-xl border border-red-200/50 dark:border-red-700/50 text-red-800 dark:text-red-300 p-6 rounded-2xl mb-8 max-w-4xl mx-auto shadow-lg"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center space-x-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <AlertTriangle className="h-6 w-6" />
              </motion.div>
              <span className="font-semibold">Error loading data: {error}</span>
            </div>
            {error.includes('User ID') && (
              <div className="mt-4">
                <motion.a 
                  href="/data-input" 
                  className="inline-flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span>Go to Data Input</span>
                  <ChevronRight className="h-4 w-4" />
                </motion.a>
              </div>
            )}
          </motion.div>
        )}

        {/* Circular Progress Cards Section - Moved after error */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 lg:gap-8 mb-8"
          variants={containerVariants}
        >
          {/* Carbon Footprint Circle */}
          <motion.div
            className="group bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ scale: 1.02, rotateY: 2 }}
          >
            <div className="text-center">
              <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4 md:mb-6 flex items-center justify-center">
                <motion.span 
                  className="mr-2 md:mr-3 text-2xl md:text-3xl"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  🌍
                </motion.span>
                <span className="text-sm md:text-base lg:text-lg">Carbon Impact</span>
              </h3>
              
              {/* Circular Progress */}
              <div className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mx-auto mb-4 md:mb-6">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                  {/* Background circle */}
                  <circle
                    cx="100"
                    cy="100"
                    r="85"
                    stroke="rgba(239, 68, 68, 0.1)"
                    strokeWidth="12"
                    fill="none"
                  />
                  {/* Progress circle */}
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="85"
                    stroke="url(#carbonGradient)"
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 85}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 85 }}
                    animate={{ 
                      strokeDashoffset: 2 * Math.PI * 85 * (1 - (mockData.carbonFootprint.target / mockData.carbonFootprint.current))
                    }}
                    transition={{ duration: 2, delay: 0.5, ease: "easeOut" }}
                  />
                  <defs>
                    <linearGradient id="carbonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#EF4444" />
                      <stop offset="100%" stopColor="#F97316" />
                    </linearGradient>
                  </defs>
                </svg>
                
                {/* Center content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.div 
                    className="text-2xl md:text-3xl lg:text-4xl font-black text-red-500 mb-1"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {mockData.carbonFootprint.current}
                  </motion.div>
                  <div className="text-xs md:text-sm text-gray-600 dark:text-gray-400">{mockData.carbonFootprint.unit}</div>
                  <div className="text-xs text-gray-500 mt-1">Target: {mockData.carbonFootprint.target}</div>
                </div>
              </div>
              
              {/* Enhanced Stats */}
              <div className="space-y-3 md:space-y-4">
                <div className="flex justify-between text-xs md:text-sm">
                  <div className="text-center">
                    <div className="text-gray-500 dark:text-gray-400">Previous</div>
                    <div className="font-bold text-gray-700 dark:text-gray-300">{mockData.carbonFootprint.previous}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500 dark:text-gray-400">Change</div>
                    <motion.div 
                      className="font-bold text-green-500"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      -{((mockData.carbonFootprint.previous - mockData.carbonFootprint.current) / mockData.carbonFootprint.previous * 100).toFixed(1)}%
                    </motion.div>
                  </div>
                </div>
                
                {/* Additional Details */}
                <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl p-3 md:p-4">
                  <div className="grid grid-cols-2 gap-2 md:gap-4 text-xs">
                    <div className="text-center">
                      <div className="text-red-600 dark:text-red-400 font-semibold">Weekly Avg</div>
                      <div className="text-gray-700 dark:text-gray-300">{(mockData.carbonFootprint.current * 7).toFixed(1)} kg</div>
                    </div>
                    <div className="text-center">
                      <div className="text-orange-600 dark:text-orange-400 font-semibold">Monthly Est</div>
                      <div className="text-gray-700 dark:text-gray-300">{(mockData.carbonFootprint.current * 30).toFixed(1)} kg</div>
                    </div>
                    <div className="text-center">
                      <div className="text-green-600 dark:text-green-400 font-semibold">Target Days</div>
                      <div className="text-gray-700 dark:text-gray-300">28 days left</div>
                    </div>
                    <div className="text-center">
                      <div className="text-blue-600 dark:text-blue-400 font-semibold">Rank</div>
                      <div className="text-gray-700 dark:text-gray-300">#12 of 50</div>
                    </div>
                  </div>
                  <div className="mt-2 md:mt-3 text-center">
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Daily Goal Progress</div>
                    <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <motion.div 
                        className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-full h-2"
                        initial={{ width: 0 }}
                        animate={{ width: `${(mockData.carbonFootprint.target / mockData.carbonFootprint.current) * 100}%` }}
                        transition={{ duration: 2, delay: 1 }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Energy Usage Circle */}
          <motion.div
            className="group bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ scale: 1.02, rotateY: -2 }}
          >
            <div className="text-center">
              <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4 md:mb-6 flex items-center justify-center">
                <motion.span 
                  className="mr-2 md:mr-3 text-2xl md:text-3xl"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  ⚡
                </motion.span>
                <span className="text-sm md:text-base lg:text-lg">Energy Usage</span>
              </h3>
              
              <div className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mx-auto mb-4 md:mb-6">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                  <circle
                    cx="100"
                    cy="100"
                    r="85"
                    stroke="rgba(59, 130, 246, 0.1)"
                    strokeWidth="12"
                    fill="none"
                  />
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="85"
                    stroke="url(#energyGradient)"
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 85}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 85 }}
                    animate={{ 
                      strokeDashoffset: 2 * Math.PI * 85 * (1 - (mockData.energyUsage.current / 400))
                    }}
                    transition={{ duration: 2, delay: 0.7, ease: "easeOut" }}
                  />
                  <defs>
                    <linearGradient id="energyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#1D4ED8" />
                    </linearGradient>
                  </defs>
                </svg>
                
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.div 
                    className="text-2xl md:text-3xl lg:text-4xl font-black text-blue-500 mb-1"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  >
                    {mockData.energyUsage.current}
                  </motion.div>
                  <div className="text-xs md:text-sm text-gray-600 dark:text-gray-400">{mockData.energyUsage.unit}</div>
                  <div className="text-xs text-gray-500 mt-1">Target: {mockData.energyUsage.target}</div>
                </div>
              </div>
              
              <div className="space-y-3 md:space-y-4">
                <div className="flex justify-between text-xs md:text-sm">
                  <div className="text-center">
                    <div className="text-gray-500 dark:text-gray-400">Previous</div>
                    <div className="font-bold text-gray-700 dark:text-gray-300">{mockData.energyUsage.previous}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500 dark:text-gray-400">Change</div>
                    <div className="font-bold text-green-500">
                      -{((mockData.energyUsage.previous - mockData.energyUsage.current) / mockData.energyUsage.previous * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
                
                {/* Energy Details */}
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-3 md:p-4">
                  <div className="grid grid-cols-2 gap-2 md:gap-4 text-xs">
                    <div className="text-center">
                      <div className="text-blue-600 dark:text-blue-400 font-semibold">Cost Today</div>
                      <div className="text-gray-700 dark:text-gray-300">${(mockData.energyUsage.current * 0.12).toFixed(2)}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-cyan-600 dark:text-cyan-400 font-semibold">Peak Hours</div>
                      <div className="text-gray-700 dark:text-gray-300">3-7 PM</div>
                    </div>
                    <div className="text-center">
                      <div className="text-indigo-600 dark:text-indigo-400 font-semibold">Efficiency</div>
                      <div className="text-gray-700 dark:text-gray-300">87%</div>
                    </div>
                    <div className="text-center">
                      <div className="text-teal-600 dark:text-teal-400 font-semibold">Renewable</div>
                      <div className="text-gray-700 dark:text-gray-300">34%</div>
                    </div>
                  </div>
                  <div className="mt-2 md:mt-3">
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1 text-center">Smart Tips</div>
                    <div className="text-xs text-center bg-white/50 dark:bg-gray-800/50 rounded-lg p-2">
                      <span className="text-blue-600 dark:text-blue-400 font-medium">💡 Tip:</span> Use appliances during off-peak hours (11PM-6AM) to save 30%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Sustainability Score Circle */}
          <motion.div
            className="group bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ scale: 1.02, rotateY: 2 }}
          >
            <div className="text-center">
              <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4 md:mb-6 flex items-center justify-center">
                <motion.span 
                  className="mr-2 md:mr-3 text-2xl md:text-3xl"
                  animate={{ 
                    rotate: [0, 360],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ 
                    rotate: { duration: 15, repeat: Infinity, ease: "linear" },
                    scale: { duration: 3, repeat: Infinity }
                  }}
                >
                  🏆
                </motion.span>
                <span className="text-sm md:text-base lg:text-lg">Eco Score</span>
              </h3>
              
              <div className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mx-auto mb-4 md:mb-6">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                  <circle
                    cx="100"
                    cy="100"
                    r="85"
                    stroke="rgba(16, 185, 129, 0.1)"
                    strokeWidth="12"
                    fill="none"
                  />
                  <motion.circle
                    cx="100"
                    cy="100"
                    r="85"
                    stroke="url(#scoreGradient)"
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 85}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 85 }}
                    animate={{ 
                      strokeDashoffset: 2 * Math.PI * 85 * (1 - (mockData.sustainabilityScore.current / 100))
                    }}
                    transition={{ duration: 2, delay: 0.9, ease: "easeOut" }}
                  />
                  <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                </svg>
                
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.div 
                    className="text-2xl md:text-3xl lg:text-4xl font-black text-emerald-500 mb-1"
                    animate={{ 
                      scale: [1, 1.15, 1],
                      textShadow: [
                        "0 0 10px rgba(16, 185, 129, 0.5)",
                        "0 0 20px rgba(16, 185, 129, 0.8)",
                        "0 0 10px rgba(16, 185, 129, 0.5)"
                      ]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    {mockData.sustainabilityScore.current}
                  </motion.div>
                  <div className="text-xs md:text-sm text-gray-600 dark:text-gray-400">{mockData.sustainabilityScore.unit}</div>
                  <div className="text-xs text-gray-500 mt-1">Target: {mockData.sustainabilityScore.target}</div>
                </div>
              </div>
              
              <div className="space-y-3 md:space-y-4">
                <div className="flex justify-between text-xs md:text-sm">
                  <div className="text-center">
                    <div className="text-gray-500 dark:text-gray-400">Previous</div>
                    <div className="font-bold text-gray-700 dark:text-gray-300">{mockData.sustainabilityScore.previous}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-gray-500 dark:text-gray-400">Change</div>
                    <motion.div 
                      className="font-bold text-emerald-500"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                    >
                      +{((mockData.sustainabilityScore.current - mockData.sustainabilityScore.previous) / mockData.sustainabilityScore.previous * 100).toFixed(1)}%
                    </motion.div>
                  </div>
                </div>
                
                {/* Eco Score Details */}
                <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-xl p-3 md:p-4">
                  <div className="grid grid-cols-2 gap-2 md:gap-4 text-xs">
                    <div className="text-center">
                      <div className="text-emerald-600 dark:text-emerald-400 font-semibold">Badge Level</div>
                      <div className="text-gray-700 dark:text-gray-300">Eco Warrior</div>
                    </div>
                    <div className="text-center">
                      <div className="text-green-600 dark:text-green-400 font-semibold">Global Rank</div>
                      <div className="text-gray-700 dark:text-gray-300">#234</div>
                    </div>
                    <div className="text-center">
                      <div className="text-teal-600 dark:text-teal-400 font-semibold">Streak</div>
                      <div className="text-gray-700 dark:text-gray-300">15 days</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lime-600 dark:text-lime-400 font-semibold">Next Level</div>
                      <div className="text-gray-700 dark:text-gray-300">12 pts</div>
                    </div>
                  </div>
                  <div className="mt-2 md:mt-3">
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1 text-center">Achievement Unlocked</div>
                    <div className="flex items-center justify-center space-x-2 bg-white/50 dark:bg-gray-800/50 rounded-lg p-2">
                      <span className="text-lg">🏆</span>
                      <div className="text-xs text-center">
                        <div className="text-emerald-600 dark:text-emerald-400 font-medium">Carbon Reducer</div>
                        <div className="text-gray-600 dark:text-gray-400">Reduced emissions for 7 days</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Charts Section - Right after circular cards */}
        <motion.div 
          className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6 lg:gap-8 mb-8"
          variants={containerVariants}
        >
          {/* Enhanced Line Chart */}
          <motion.div
            className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 md:mb-8">
              <div className="flex items-center space-x-3 md:space-x-4 mb-4 sm:mb-0">
                <motion.div
                  className="p-2 md:p-3 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl md:rounded-2xl shadow-lg"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <TrendUp className="h-4 w-4 md:h-5 lg:h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Carbon Journey</h3>
                  <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Your emission trends over time</p>
                </div>
              </div>
              <motion.div 
                className="flex items-center space-x-2 bg-emerald-50/50 dark:bg-emerald-900/20 px-3 md:px-4 py-2 rounded-lg md:rounded-xl"
                whileHover={{ scale: 1.05 }}
              >
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-xs md:text-sm font-medium text-emerald-600 dark:text-emerald-400">Live Data</span>
              </motion.div>
            </div>
            <motion.div 
              className="relative bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-gray-700/50 dark:to-gray-600/50 p-3 md:p-4 lg:p-6 rounded-xl md:rounded-2xl backdrop-blur-sm"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {/* Animated Chart Container */}
              <div className="relative h-48 sm:h-64 md:h-72 lg:h-80">
                <Line 
                  data={{
                    ...lineData,
                    datasets: lineData.datasets.map(dataset => ({
                      ...dataset,
                      borderColor: 'rgb(16, 185, 129)',
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      borderWidth: 3,
                      pointBackgroundColor: 'rgb(16, 185, 129)',
                      pointBorderColor: '#ffffff',
                      pointBorderWidth: 3,
                      pointRadius: 6,
                      pointHoverRadius: 8,
                      fill: true,
                    }))
                  }} 
                  options={{
                    ...options,
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      ...options.plugins,
                      legend: {
                        display: false
                      },
                      tooltip: {
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        titleColor: '#374151',
                        bodyColor: '#374151',
                        borderColor: 'rgb(16, 185, 129)',
                        borderWidth: 2,
                        cornerRadius: 12,
                        displayColors: false,
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        grid: {
                          color: 'rgba(16, 185, 129, 0.1)',
                        },
                        ticks: {
                          color: '#6B7280',
                          font: { weight: 'bold' }
                        }
                      },
                      x: {
                        grid: {
                          display: false,
                        },
                        ticks: {
                          color: '#6B7280',
                          font: { weight: 'bold' }
                        }
                      }
                    },
                    elements: {
                      point: {
                        hoverBackgroundColor: 'rgb(16, 185, 129)',
                      }
                    }
                  }} 
                />
              </div>
            </motion.div>
          </motion.div>
          
          {/* Enhanced Pie Chart */}
          <motion.div
            className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl md:rounded-3xl p-4 md:p-6 lg:p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ scale: 1.01 }}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 md:mb-8">
              <div className="flex items-center space-x-3 md:space-x-4 mb-4 sm:mb-0">
                <motion.div
                  className="p-2 md:p-3 bg-gradient-to-br from-purple-400 to-pink-600 rounded-xl md:rounded-2xl shadow-lg"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                >
                  <PieChart className="h-4 w-4 md:h-5 lg:h-6 text-white" />
                </motion.div>
                <div>
                  <h3 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Impact Breakdown</h3>
                  <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Emission sources analysis</p>
                </div>
              </div>
            </div>
            <motion.div 
              className="relative bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-gray-700/50 dark:to-gray-600/50 p-3 md:p-4 lg:p-6 rounded-xl md:rounded-2xl backdrop-blur-sm"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <div className="relative h-48 sm:h-64 md:h-72 lg:h-80">
                <Pie 
                  data={{
                    ...pieData,
                    datasets: pieData.datasets.map(dataset => ({
                      ...dataset,
                      backgroundColor: [
                        'rgba(239, 68, 68, 0.8)',
                        'rgba(59, 130, 246, 0.8)', 
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(139, 92, 246, 0.8)',
                        'rgba(249, 115, 22, 0.8)',
                      ],
                      borderColor: [
                        'rgb(239, 68, 68)',
                        'rgb(59, 130, 246)',
                        'rgb(245, 158, 11)',
                        'rgb(16, 185, 129)',
                        'rgb(139, 92, 246)',
                        'rgb(249, 115, 22)',
                      ],
                      borderWidth: 3,
                      hoverOffset: 8,
                    }))
                  }} 
                  options={{ 
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { 
                      legend: { 
                        position: 'bottom' as const,
                        labels: {
                          usePointStyle: true,
                          font: {
                            size: 12,
                            weight: 'bold'
                          },
                          padding: 20,
                          color: '#374151'
                        }
                      },
                      tooltip: {
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        titleColor: '#374151',
                        bodyColor: '#374151',
                        borderWidth: 2,
                        cornerRadius: 12,
                      }
                    },
                    animation: {
                      animateRotate: true,
                      animateScale: true
                    }
                  }} 
                />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
        
        {/* Enhanced Total Impact Section with Advanced Animations */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 lg:gap-8 mb-8"
          variants={containerVariants}
        >
          {/* Card 1: Total Impact - Enhanced with 3D effects and particle system */}
          <motion.div
            className="group relative overflow-hidden bg-gradient-to-br from-green-500 via-emerald-600 to-teal-700 rounded-3xl p-8 text-white shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-700"
            variants={cardVariants}
            whileHover={{ 
              scale: 1.08, 
              rotateY: 8, 
              rotateX: 3,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)"
            }}
            style={{
              transformStyle: "preserve-3d",
              perspective: "1000px"
            }}
          >
            {/* Animated background particles */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-white/40 rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    y: [0, -20, 0],
                    x: [0, Math.sin(i) * 10, 0],
                    opacity: [0.2, 0.8, 0.2],
                    scale: [0.5, 1.2, 0.5]
                  }}
                  transition={{
                    duration: 3 + Math.random() * 2,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>

            {/* Glowing border effect */}
            <motion.div
              className="absolute inset-0 rounded-3xl"
              animate={{
                boxShadow: [
                  "inset 0 0 20px rgba(255, 255, 255, 0.1)",
                  "inset 0 0 40px rgba(255, 255, 255, 0.2)",
                  "inset 0 0 20px rgba(255, 255, 255, 0.1)"
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />

            <div className="relative z-10 text-center">
              <motion.div
                className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-6 shadow-lg"
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.1, 1],
                  boxShadow: [
                    "0 0 20px rgba(255, 255, 255, 0.3)",
                    "0 0 40px rgba(255, 255, 255, 0.5)",
                    "0 0 20px rgba(255, 255, 255, 0.3)"
                  ]
                }}
                transition={{ 
                  rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                  scale: { duration: 4, repeat: Infinity },
                  boxShadow: { duration: 3, repeat: Infinity }
                }}
                whileHover={{ scale: 1.2, rotate: 45 }}
              >
                <TreePine className="h-10 w-10 text-white drop-shadow-lg" />
              </motion.div>
              
              <motion.h3 
                className="text-3xl font-bold mb-4"
                animate={{ 
                  textShadow: [
                    "0 0 10px rgba(255, 255, 255, 0.5)",
                    "0 0 20px rgba(255, 255, 255, 0.8)",
                    "0 0 10px rgba(255, 255, 255, 0.5)"
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Total Impact
              </motion.h3>
              
              <motion.div 
                className="text-6xl font-black mb-2 relative"
                animate={{ 
                  scale: [1, 1.15, 1],
                  rotateX: [0, 5, 0],
                  textShadow: [
                    "0 4px 8px rgba(0, 0, 0, 0.3)",
                    "0 8px 16px rgba(0, 0, 0, 0.4)",
                    "0 4px 8px rgba(0, 0, 0, 0.3)"
                  ]
                }}
                transition={{ duration: 3, repeat: Infinity }}
                whileHover={{ scale: 1.2, rotateY: 10 }}
              >
                {mockData.totalImpact.carbonSaved}
                <motion.div
                  className="absolute -top-2 -right-2 w-4 h-4 bg-yellow-400 rounded-full"
                  animate={{ 
                    scale: [0, 1.2, 0],
                    rotate: [0, 180, 360]
                  }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                />
              </motion.div>
              
              <motion.p 
                className="text-xl opacity-90 mb-6 font-medium"
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                kg CO₂ saved
              </motion.p>
              
              <motion.div 
                className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.25)" }}
                transition={{ duration: 0.3 }}
              >
                <div className="grid grid-cols-2 gap-6 text-sm">
                  <motion.div
                    whileHover={{ scale: 1.1, rotateY: 5 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="text-white/80 mb-2">Trees Equivalent</div>
                    <motion.div 
                      className="text-2xl font-bold"
                      animate={{ 
                        scale: [1, 1.1, 1],
                        color: ["#ffffff", "#86efac", "#ffffff"]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {mockData.totalImpact.treesEquivalent}
                    </motion.div>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.1, rotateY: -5 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="text-white/80 mb-2">Money Saved</div>
                    <motion.div 
                      className="text-2xl font-bold"
                      animate={{ 
                        scale: [1, 1.1, 1],
                        color: ["#ffffff", "#fbbf24", "#ffffff"]
                      }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                    >
                      ${mockData.totalImpact.moneySaved}
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Card 2: Monthly Reduction - Enhanced with wave animations */}
          <motion.div
            className="group relative overflow-hidden bg-gradient-to-br from-blue-500 via-cyan-600 to-indigo-700 rounded-3xl p-8 text-white shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-700"
            variants={cardVariants}
            whileHover={{ 
              scale: 1.08, 
              rotateY: -8, 
              rotateX: 3,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)"
            }}
            style={{
              transformStyle: "preserve-3d",
              perspective: "1000px"
            }}
          >
            {/* Animated wave background */}
            <div className="absolute inset-0">
              <motion.div
                className="absolute inset-0 opacity-20"
                style={{
                  background: "linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%)"
                }}
                animate={{
                  x: ["-100%", "100%"]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </div>

            {/* Floating elements */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-white/30 rounded-full"
                  style={{
                    left: `${20 + Math.random() * 60}%`,
                    top: `${20 + Math.random() * 60}%`,
                  }}
                  animate={{
                    y: [0, -30, 0],
                    rotate: [0, 360],
                    scale: [0.5, 1.5, 0.5],
                    opacity: [0.3, 0.8, 0.3]
                  }}
                  transition={{
                    duration: 4 + Math.random() * 2,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>

            <div className="relative z-10 text-center">
              <motion.div
                className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-6 shadow-lg"
                animate={{ 
                  scale: [1, 1.3, 1],
                  rotateX: [0, 360, 0],
                  boxShadow: [
                    "0 0 20px rgba(59, 130, 246, 0.4)",
                    "0 0 40px rgba(59, 130, 246, 0.6)",
                    "0 0 20px rgba(59, 130, 246, 0.4)"
                  ]
                }}
                transition={{ 
                  scale: { duration: 2, repeat: Infinity },
                  rotateX: { duration: 8, repeat: Infinity, ease: "linear" },
                  boxShadow: { duration: 3, repeat: Infinity }
                }}
                whileHover={{ scale: 1.3, rotateZ: 180 }}
              >
                <TrendingDown className="h-10 w-10 text-white drop-shadow-lg" />
              </motion.div>
              
              <motion.h3 
                className="text-3xl font-bold mb-4"
                animate={{ 
                  scale: [1, 1.05, 1],
                  textShadow: [
                    "0 0 10px rgba(59, 130, 246, 0.5)",
                    "0 0 20px rgba(59, 130, 246, 0.8)",
                    "0 0 10px rgba(59, 130, 246, 0.5)"
                  ]
                }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                Monthly Reduction
              </motion.h3>
              
              <motion.div 
                className="text-6xl font-black mb-2 relative"
                animate={{ 
                  scale: [1, 1.15, 1],
                  rotateZ: [0, 2, -2, 0],
                  textShadow: [
                    "0 4px 8px rgba(0, 0, 0, 0.3)",
                    "0 8px 16px rgba(0, 0, 0, 0.4)",
                    "0 4px 8px rgba(0, 0, 0, 0.3)"
                  ]
                }}
                transition={{ duration: 2.5, repeat: Infinity }}
                whileHover={{ scale: 1.2, rotateY: -10 }}
              >
                {mockData.monthlyMetrics.reduction}%
                <motion.div
                  className="absolute -top-1 -right-1 text-2xl"
                  animate={{ 
                    rotate: [0, 360],
                    scale: [0.8, 1.2, 0.8]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  ⬇️
                </motion.div>
              </motion.div>
              
              <motion.p 
                className="text-xl opacity-90 mb-6 font-medium"
                animate={{ 
                  y: [0, -3, 0],
                  opacity: [0.9, 1, 0.9]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                emissions reduced
              </motion.p>
              
              <motion.div 
                className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.25)" }}
              >
                <div className="text-sm text-white/80 mb-3 font-medium">This Month's Progress</div>
                <div className="bg-white/20 rounded-full h-4 overflow-hidden">
                  <motion.div 
                    className="bg-gradient-to-r from-white via-blue-200 to-white rounded-full h-4 relative"
                    initial={{ width: 0 }}
                    animate={{ width: `${mockData.monthlyMetrics.reduction}%` }}
                    transition={{ duration: 2, delay: 0.5, ease: "easeOut" }}
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Card 3: Current Streak - Enhanced with fire effects */}
          <motion.div
            className="group relative overflow-hidden bg-gradient-to-br from-purple-500 via-pink-600 to-rose-700 rounded-3xl p-8 text-white shadow-2xl border border-white/20 hover:shadow-3xl transition-all duration-700"
            variants={cardVariants}
            whileHover={{ 
              scale: 1.08, 
              rotateY: 8, 
              rotateX: 3,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)"
            }}
            style={{
              transformStyle: "preserve-3d",
              perspective: "1000px"
            }}
          >
            {/* Fire particle effects */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(15)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: `${2 + Math.random() * 4}px`,
                    height: `${2 + Math.random() * 4}px`,
                    left: `${Math.random() * 100}%`,
                    top: `${80 + Math.random() * 20}%`,
                    background: ["#ff6b6b", "#ff8e53", "#ff6b9d", "#c44569"][Math.floor(Math.random() * 4)]
                  }}
                  animate={{
                    y: [0, -100 - Math.random() * 50],
                    x: [0, (Math.random() - 0.5) * 30],
                    opacity: [0.8, 0],
                    scale: [1, 0.3]
                  }}
                  transition={{
                    duration: 2 + Math.random() * 2,
                    repeat: Infinity,
                    delay: i * 0.1,
                    ease: "easeOut"
                  }}
                />
              ))}
            </div>

            {/* Pulsing glow effect */}
            <motion.div
              className="absolute inset-0 rounded-3xl"
              animate={{
                boxShadow: [
                  "inset 0 0 30px rgba(255, 105, 180, 0.2)",
                  "inset 0 0 60px rgba(255, 105, 180, 0.4)",
                  "inset 0 0 30px rgba(255, 105, 180, 0.2)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />

            <div className="relative z-10 text-center">
              <motion.div
                className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-6 shadow-lg"
                animate={{ 
                  rotate: [0, 360],
                  scale: [1, 1.2, 1],
                  boxShadow: [
                    "0 0 20px rgba(255, 105, 180, 0.4)",
                    "0 0 40px rgba(255, 105, 180, 0.6)",
                    "0 0 60px rgba(255, 105, 180, 0.8)",
                    "0 0 40px rgba(255, 105, 180, 0.6)",
                    "0 0 20px rgba(255, 105, 180, 0.4)"
                  ]
                }}
                transition={{ 
                  rotate: { duration: 10, repeat: Infinity, ease: "linear" },
                  scale: { duration: 3, repeat: Infinity },
                  boxShadow: { duration: 2, repeat: Infinity }
                }}
                whileHover={{ scale: 1.3, rotate: 45 }}
              >
                <Flame className="h-10 w-10 text-white drop-shadow-lg" />
              </motion.div>
              
              <motion.h3 
                className="text-3xl font-bold mb-4"
                animate={{ 
                  textShadow: [
                    "0 0 10px rgba(255, 105, 180, 0.5)",
                    "0 0 20px rgba(255, 105, 180, 0.8)",
                    "0 0 30px rgba(255, 105, 180, 1)",
                    "0 0 20px rgba(255, 105, 180, 0.8)",
                    "0 0 10px rgba(255, 105, 180, 0.5)"
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Current Streak
              </motion.h3>
              
              <motion.div 
                className="text-6xl font-black mb-2 relative"
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotateX: [0, 10, 0],
                  textShadow: [
                    "0 4px 8px rgba(0, 0, 0, 0.3), 0 0 20px rgba(255, 105, 180, 0.5)",
                    "0 8px 16px rgba(0, 0, 0, 0.4), 0 0 40px rgba(255, 105, 180, 0.8)",
                    "0 4px 8px rgba(0, 0, 0, 0.3), 0 0 20px rgba(255, 105, 180, 0.5)"
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                whileHover={{ scale: 1.25, rotateY: 10 }}
              >
                {mockData.monthlyMetrics.streak}
                <motion.div
                  className="absolute -top-2 -right-2 text-3xl"
                  animate={{ 
                    rotate: [0, 360],
                    scale: [0.8, 1.3, 0.8]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  🔥
                </motion.div>
              </motion.div>
              
              <motion.p 
                className="text-xl opacity-90 mb-6 font-medium"
                animate={{ 
                  y: [0, -2, 0],
                  opacity: [0.9, 1, 0.9]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                days active
              </motion.p>
              
              <motion.div 
                className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.25)" }}
              >
                <div className="text-sm text-white/80 mb-3 font-medium">Keep it up!</div>
                <div className="flex items-center justify-center space-x-2">
                  {[...Array(7)].map((_, i) => (
                    <motion.div
                      key={i}
                      className={`w-4 h-4 rounded-full ${i < 5 ? 'bg-white shadow-lg' : 'bg-white/30'}`}
                      animate={{ 
                        scale: i < 5 ? [1, 1.4, 1] : [1, 1.1, 1],
                        boxShadow: i < 5 ? [
                          "0 0 10px rgba(255, 255, 255, 0.5)",
                          "0 0 20px rgba(255, 255, 255, 0.8)",
                          "0 0 10px rgba(255, 255, 255, 0.5)"
                        ] : []
                      }}
                      transition={{ 
                        duration: 1, 
                        delay: i * 0.1, 
                        repeat: Infinity 
                      }}
                      whileHover={{ scale: 1.5, rotate: 180 }}
                    />
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        {/* Stats Cards Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 lg:gap-8 mb-8"
          variants={containerVariants}
        >
          {/* Carbon Score Card */}
          <motion.div
            className="group relative overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ 
              scale: 1.05,
              rotateY: 5,
              rotateX: 5,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/20 to-teal-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <motion.div
                  className="p-4 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl shadow-lg"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <Globe className="h-8 w-8 text-white" />
                </motion.div>
                <motion.div
                  className="text-emerald-500"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {weeklyTrend === 'down' ? <TrendingDown className="h-6 w-6" /> : <TrendingUp className="h-6 w-6" />}
                </motion.div>
              </div>
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2">Carbon Footprint</h3>
              <motion.p 
                className="text-4xl font-black text-emerald-600 dark:text-emerald-400 mb-1"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                {dailyScore.toFixed(1)}
              </motion.p>
              <p className="text-sm text-gray-500 dark:text-gray-400">kg CO₂ latest entry</p>
            </div>
          </motion.div>

          {/* Trend Card */}
          <motion.div
            className="group relative overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ 
              scale: 1.05,
              rotateY: -5,
              rotateX: 5,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <motion.div
                  className="p-4 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-2xl shadow-lg"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Activity className="h-8 w-8 text-white" />
                </motion.div>
                <motion.div className="text-cyan-500">
                  <BarChart3 className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2">Weekly Trend</h3>
              <motion.p 
                className="text-4xl font-black text-cyan-600 dark:text-cyan-400 mb-1 capitalize"
                animate={{ 
                  color: weeklyTrend === 'down' ? '#10B981' : weeklyTrend === 'up' ? '#EF4444' : '#6B7280'
                }}
                transition={{ duration: 1 }}
              >
                {weeklyTrend === 'up' ? 'Rising' : weeklyTrend === 'down' ? 'Falling' : 'Stable'}
              </motion.p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {weeklyTrend === 'down' ? 'Great progress!' : weeklyTrend === 'up' ? 'Room for improvement' : 'Keep it steady'}
              </p>
            </div>
          </motion.div>

          {/* Total Entries Card */}
          <motion.div
            className="group relative overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ 
              scale: 1.05,
              rotateY: 5,
              rotateX: -5,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <motion.div
                  className="p-4 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl shadow-lg"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                >
                  <Target className="h-8 w-8 text-white" />
                </motion.div>
                <motion.div className="text-purple-500">
                  <Gauge className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2">Total Entries</h3>
              <motion.p 
                className="text-4xl font-black text-purple-600 dark:text-purple-400 mb-1"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: "easeOut" }}
              >
                {totalEntries}
              </motion.p>
              <p className="text-sm text-gray-500 dark:text-gray-400">data points logged</p>
            </div>
          </motion.div>

          {/* Eco Score Card */}
          <motion.div
            className="group relative overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500"
            variants={cardVariants}
            whileHover={{ 
              scale: 1.05,
              rotateY: -5,
              rotateX: -5,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-amber-400/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <motion.div
                  className="p-4 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl shadow-lg"
                  animate={{ 
                    boxShadow: [
                      "0 4px 20px rgba(245, 158, 11, 0.3)",
                      "0 4px 40px rgba(245, 158, 11, 0.5)",
                      "0 4px 20px rgba(245, 158, 11, 0.3)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Star className="h-8 w-8 text-white" />
                </motion.div>
                <motion.div className="text-amber-500">
                  <Trophy className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200 mb-2">Eco Score</h3>
              <motion.p 
                className="text-4xl font-black text-amber-600 dark:text-amber-400 mb-1"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                {Math.max(0, 100 - Math.round(dailyScore * 10))}
              </motion.p>
              <p className="text-sm text-gray-500 dark:text-gray-400">sustainability points</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Quick Actions Section */}
        <motion.div 
          className="mb-8"
          variants={containerVariants}
        >
          <motion.div 
            className="text-center mb-8"
            variants={itemVariants}
          >
            <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-4">
              Quick Actions
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Take action to improve your sustainability journey
            </p>
          </motion.div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"
            variants={containerVariants}
          >
            {mockData.quickActions.map((action, index) => (
              <motion.a
                key={action.id}
                href={action.action}
                className={`group relative overflow-hidden bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/20 dark:border-gray-700/20 hover:shadow-2xl transition-all duration-500 cursor-pointer`}
                variants={cardVariants}
                whileHover={{ 
                  scale: 1.05,
                  rotateY: index % 2 === 0 ? 5 : -5,
                }}
                whileTap={{ scale: 0.95 }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${
                  action.color === 'emerald' ? 'from-emerald-400/20 to-teal-500/20' :
                  action.color === 'blue' ? 'from-blue-400/20 to-cyan-500/20' :
                  action.color === 'purple' ? 'from-purple-400/20 to-pink-500/20' :
                  action.color === 'teal' ? 'from-teal-400/20 to-cyan-500/20' :
                  action.color === 'amber' ? 'from-amber-400/20 to-orange-500/20' :
                  'from-green-400/20 to-emerald-500/20'
                } opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <motion.div
                      className={`p-3 rounded-xl shadow-lg ${
                        action.color === 'emerald' ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' :
                        action.color === 'blue' ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
                        action.color === 'purple' ? 'bg-gradient-to-br from-purple-400 to-purple-600' :
                        action.color === 'teal' ? 'bg-gradient-to-br from-teal-400 to-teal-600' :
                        action.color === 'amber' ? 'bg-gradient-to-br from-amber-400 to-amber-600' :
                        'bg-gradient-to-br from-green-400 to-green-600'
                      }`}
                      animate={{ rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 4, repeat: Infinity, delay: index * 0.2 }}
                    >
                      <span className="text-2xl">{action.icon}</span>
                    </motion.div>
                    <motion.div
                      className={`${
                        action.color === 'emerald' ? 'text-emerald-500' :
                        action.color === 'blue' ? 'text-blue-500' :
                        action.color === 'purple' ? 'text-purple-500' :
                        action.color === 'teal' ? 'text-teal-500' :
                        action.color === 'amber' ? 'text-amber-500' :
                        'text-green-500'
                      }`}
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: index * 0.3 }}
                    >
                      <ChevronRight className="h-6 w-6" />
                    </motion.div>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                    {action.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {action.description}
                  </p>
                </div>
              </motion.a>
            ))}
          </motion.div>
        </motion.div>

        {/* Achievements Section */}
        <motion.div 
          className="mb-8"
          variants={containerVariants}
        >
          <motion.div 
            className="text-center mb-8"
            variants={itemVariants}
          >
            <h2 className="text-4xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-4">
              Achievements
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Your sustainability milestones and badges
            </p>
          </motion.div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"
            variants={containerVariants}
          >
            {mockData.achievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                className={`group relative overflow-hidden backdrop-blur-xl rounded-2xl p-6 shadow-xl border transition-all duration-500 ${
                  achievement.unlocked 
                    ? 'bg-gradient-to-br from-amber-50/80 to-orange-50/80 dark:from-amber-900/20 dark:to-orange-900/20 border-amber-200/50 dark:border-amber-700/50' 
                    : 'bg-white/60 dark:bg-gray-800/60 border-gray-200/50 dark:border-gray-700/50'
                }`}
                variants={cardVariants}
                whileHover={{ 
                  scale: achievement.unlocked ? 1.05 : 1.02,
                  rotateY: index % 2 === 0 ? 3 : -3,
                }}
              >
                <div className={`absolute inset-0 ${
                  achievement.unlocked 
                    ? 'bg-gradient-to-br from-amber-400/20 to-orange-500/20 opacity-0 group-hover:opacity-100' 
                    : 'bg-gradient-to-br from-gray-400/10 to-gray-500/10 opacity-0 group-hover:opacity-100'
                } transition-opacity duration-500`} />
                
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <motion.div
                      className={`p-3 rounded-xl shadow-lg ${
                        achievement.unlocked 
                          ? 'bg-gradient-to-br from-amber-400 to-amber-600' 
                          : 'bg-gradient-to-br from-gray-400 to-gray-600'
                      }`}
                      animate={achievement.unlocked ? { 
                        rotate: [0, 360],
                        scale: [1, 1.1, 1]
                      } : {}}
                      transition={achievement.unlocked ? { 
                        rotate: { duration: 10, repeat: Infinity, ease: "linear" },
                        scale: { duration: 3, repeat: Infinity }
                      } : {}}
                    >
                      <span className="text-2xl">{achievement.icon}</span>
                    </motion.div>
                    {achievement.unlocked && (
                      <motion.div
                        className="text-amber-500"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Trophy className="h-6 w-6" />
                      </motion.div>
                    )}
                  </div>
                  
                  <h3 className={`text-lg font-bold mb-2 ${
                    achievement.unlocked 
                      ? 'text-amber-800 dark:text-amber-200' 
                      : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    {achievement.title}
                  </h3>
                  
                  <p className={`text-sm mb-4 ${
                    achievement.unlocked 
                      ? 'text-amber-700 dark:text-amber-300' 
                      : 'text-gray-500 dark:text-gray-500'
                  }`}>
                    {achievement.description}
                  </p>
                  
                  {achievement.unlocked ? (
                    <div className="bg-amber-100/50 dark:bg-amber-900/20 rounded-lg p-3">
                      <div className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                        Unlocked on {achievement.date}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-100/50 dark:bg-gray-800/50 rounded-lg p-3">
                      <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                        Progress: {achievement.progress}%
                      </div>
                      <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <motion.div 
                          className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-full h-2"
                          initial={{ width: 0 }}
                          animate={{ width: `${achievement.progress}%` }}
                          transition={{ duration: 2, delay: index * 0.1 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 rounded-3xl p-12 text-white text-center mb-8"
          variants={cardVariants}
          whileHover={{ scale: 1.02 }}
        >
          {/* Animated background elements */}
          <div className="absolute inset-0">
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-white/30 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>
          
          <div className="relative z-10 text-center">
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-8"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="h-10 w-10 text-white" />
            </motion.div>
            
            <motion.h3 
              className="text-5xl font-black mb-8"
              animate={{ 
                textShadow: [
                  "0 0 20px rgba(255,255,255,0.5)",
                  "0 0 40px rgba(255,255,255,0.8)",
                  "0 0 20px rgba(255,255,255,0.5)"
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              Sustainability Insights
            </motion.h3>
            
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
              variants={containerVariants}
            >
              <motion.div 
                className="bg-white/20 backdrop-blur-md p-8 rounded-2xl hover:bg-white/30 transition-all duration-300 border border-white/10"
                variants={itemVariants}
                whileHover={{ scale: 1.05, rotateY: 5 }}
              >
                <motion.div 
                  className="text-5xl mb-4"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  🏆
                </motion.div>
                <h4 className="text-2xl font-bold mb-3">Achievement Level</h4>
                <p className="text-lg opacity-90 leading-relaxed">
                  {totalEntries >= 10 ? 'Data Master!' : totalEntries >= 5 ? 'Tracking Pro!' : 'Getting Started!'}
                </p>
                <motion.div 
                  className="mt-4 bg-white/20 rounded-full h-2"
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2, delay: 1 }}
                >
                  <div 
                    className="bg-white rounded-full h-2 transition-all duration-2000"
                    style={{ width: `${Math.min(100, (totalEntries / 10) * 100)}%` }}
                  />
                </motion.div>
              </motion.div>
              
              <motion.div 
                className="bg-white/20 backdrop-blur-md p-8 rounded-2xl hover:bg-white/30 transition-all duration-300 border border-white/10"
                variants={itemVariants}
                whileHover={{ scale: 1.05, rotateY: -5 }}
              >
                <motion.div 
                  className="text-5xl mb-4"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  💚
                </motion.div>
                <h4 className="text-2xl font-bold mb-3">Progress Status</h4>
                <p className="text-lg opacity-90 leading-relaxed">
                  {weeklyTrend === 'down' ? 'Reducing emissions beautifully!' : 
                   weeklyTrend === 'up' ? 'Track more to find improvements!' : 
                   'Maintaining steady progress!'}
                </p>
                <div className="mt-4 flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    weeklyTrend === 'down' ? 'bg-green-400' :
                    weeklyTrend === 'up' ? 'bg-red-400' : 'bg-yellow-400'
                  } animate-pulse`} />
                  <span className="text-sm font-medium opacity-75">
                    {weeklyTrend === 'down' ? 'Excellent' : 
                     weeklyTrend === 'up' ? 'Needs Focus' : 'Stable'}
                  </span>
                </div>
              </motion.div>
              
              <motion.div 
                className="bg-white/20 backdrop-blur-md p-8 rounded-2xl hover:bg-white/30 transition-all duration-300 border border-white/10"
                variants={itemVariants}
                whileHover={{ scale: 1.05, rotateY: 5 }}
              >
                <motion.div 
                  className="text-5xl mb-4"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  🚀
                </motion.div>
                <h4 className="text-2xl font-bold mb-3">Next Milestone</h4>
                <p className="text-lg opacity-90 leading-relaxed">
                  {totalEntries < 5 ? 'Log 5 entries to unlock trends!' :
                   totalEntries < 10 ? 'Reach 10 entries for detailed analytics!' :
                   'Explore gamification features!'}
                </p>
                <motion.div 
                  className="mt-4 flex items-center space-x-2"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 1, delay: 0.5 }}
                >
                  <ChevronRight className="h-4 w-4" />
                  <span className="text-sm font-medium">Take Action</span>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </main>
    </ProtectedRoute>
  );
};

export default DashboardPage;

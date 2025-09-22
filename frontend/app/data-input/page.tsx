'use client';
// @ts-nocheck

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageBackground from '@/components/PageBackground';
import { generateCarbonFootprintPDF } from '@/utils/pdfGenerator';
import ProtectedRoute from '@/components/ProtectedRoute';
import { 
  Car, 
  Bus, 
  Train, 
  Plane, 
  Zap, 
  Utensils, 
  User,
  ChevronLeft,
  ChevronRight,
  Calculator,
  Leaf,
  TrendingDown,
  TrendingUp,
  Target,
  CheckCircle,
  AlertTriangle,
  Download,
  Share2,
  RotateCcw,
  Lightbulb,
  MapPin,
  Calendar,
  BarChart3,
  Sparkles,
  Globe,
  Activity,
  Award,
  Flame,
  TreePine,
  Recycle,
  Home,
  Factory,
  ShoppingCart,
  Coffee,
  Rocket,
  Star,
  Heart,
  ArrowRight,
  Play,
  Pause,
  RefreshCw,
  Eye,
  EyeOff,
  Settings,
  Info,
  Shield,
  Clock,
  Gauge
} from 'lucide-react';

const CalculatorPage = () => {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<any>(null);
  const [recommendations, setRecommendations] = React.useState<any[]>([]);
  const [error, setError] = React.useState('');
  const [progress, setProgress] = React.useState(0);
  const [isGeneratingPDF, setIsGeneratingPDF] = React.useState(false);
  // Avoid hydration mismatch for elements using Math.random()
  const [isMounted, setIsMounted] = React.useState(false);
  React.useEffect(() => setIsMounted(true), []);
  
  // Enhanced form data with more features
  const [formData, setFormData] = React.useState({
    userId: '',
    transport: {
      car: { distance: '', days: '', efficiency: 'average', fuelType: 'gasoline' },
      bus: { distance: '', days: '' },
      train: { distance: '', days: '' },
      flight: { hours: '', type: 'domestic' },
      motorcycle: { distance: '', days: '', efficiency: 'average' },
      bicycle: { distance: '', days: '' }
    },
    energy: {
      electricity: { kwh: '', greenEnergy: false, solarPanels: false },
      heating: { type: 'gas', usage: '', insulation: 'average' },
      cooling: { type: 'electric', usage: '', efficiency: 'average' },
      appliances: { refrigerator: 'standard', washingMachine: 'standard', dryer: 'standard' }
    },
    lifestyle: {
      meat: { kg: '', type: 'mixed' },
      waste: { kg: '', recycling: 0, composting: false },
      shopping: { clothing: 'moderate', electronics: 'low', localProducts: 50 },
      water: { usage: 'average', conservation: false }
    },
    housing: {
      type: 'apartment',
      size: '',
      occupants: 1,
      age: 'modern',
      energyRating: 'C'
    },
    digital: {
      streaming: 'moderate',
      cloudStorage: 'low',
      devices: 'average',
      onlineActivities: 'moderate'
    }
  });

  // Real-time calculation state
  const [liveCalculation, setLiveCalculation] = React.useState({
    transport: 0,
    energy: 0,
    lifestyle: 0,
    total: 0
  });

  // Enhanced form steps with new design
  const steps = [
    {
      id: 'welcome',
      title: 'Welcome to Your Carbon Journey',
      subtitle: 'Let\'s start measuring your environmental impact',
      icon: Rocket,
      color: 'from-blue-500 via-indigo-500 to-purple-500',
      bgPattern: '🚀',
      description: "Ready to discover your carbon footprint? This journey will help you understand your environmental impact and find ways to reduce it."
    },
    {
      id: 'transport',
      title: 'Transportation Footprint',
      subtitle: 'How do you get around?',
      icon: Car,
      color: 'from-blue-500 via-cyan-500 to-teal-500',
      bgPattern: '🚗',
      description: "Transportation is often the largest part of our carbon footprint. Let's see how your daily commute and travel affect the environment."
    },
    {
      id: 'energy',
      title: 'Home Energy Usage',
      subtitle: 'Power consumption at home',
      icon: Zap,
      color: 'from-yellow-500 via-orange-500 to-amber-500',
      bgPattern: '⚡',
      description: "Your home's energy consumption plays a significant role in your carbon footprint. Let's calculate your electricity and heating usage."
    },
    {
      id: 'lifestyle',
      title: 'Lifestyle & Consumption',
      subtitle: 'Food, waste, and daily habits',
      icon: Heart,
      color: 'from-green-500 via-emerald-500 to-teal-500',
      bgPattern: '🌱',
      description: "Your daily choices around food, waste, and consumption all contribute to your environmental impact. Every choice matters!"
    }
  ];

  // Calculate live emissions
  const calculateLive = () => {
    const transport = (
      (parseFloat(formData.transport.car.distance) || 0) * (parseFloat(formData.transport.car.days) || 0) * 0.17 +
      (parseFloat(formData.transport.bus.distance) || 0) * (parseFloat(formData.transport.bus.days) || 0) * 0.105 +
      (parseFloat(formData.transport.train.distance) || 0) * (parseFloat(formData.transport.train.days) || 0) * 0.035 +
      (parseFloat(formData.transport.flight.hours) || 0) * (formData.transport.flight.type === 'international' ? 120 : 90)
    );
    
    const energy = (
      (parseFloat(formData.energy.electricity.kwh) || 0) * (formData.energy.electricity.greenEnergy ? 0.2 : 0.47) +
      (parseFloat(formData.energy.heating.usage) || 0) * (formData.energy.heating.type === 'gas' ? 0.23 : 0.1)
    );
    
    const lifestyle = (
      (parseFloat(formData.lifestyle.meat.kg) || 0) * (formData.lifestyle.meat.type === 'beef' ? 60 : formData.lifestyle.meat.type === 'pork' ? 30 : 20) +
      (parseFloat(formData.lifestyle.waste.kg) || 0) * 0.5 * (1 - formData.lifestyle.waste.recycling / 100)
    );
    
    const total = transport + energy + lifestyle;
    
    setLiveCalculation({ transport, energy, lifestyle, total });
  };

  // Update progress and live calculation
  React.useEffect(() => {
    setProgress((currentStep / (steps.length - 1)) * 100);
    calculateLive();
  }, [currentStep, formData]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      submitCalculation();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const submitCalculation = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const payload = {
        car_km: parseFloat(formData.transport.car.distance) * parseFloat(formData.transport.car.days) || 0,
        bus_km: parseFloat(formData.transport.bus.distance) * parseFloat(formData.transport.bus.days) || 0,
        train_km: parseFloat(formData.transport.train.distance) * parseFloat(formData.transport.train.days) || 0,
        flight_hrs: parseFloat(formData.transport.flight.hours) || 0,
        electricity_kwh: parseFloat(formData.energy.electricity.kwh) || 0,
        meat_kg: parseFloat(formData.lifestyle.meat.kg) || 0,
        user_id: formData.userId || 'anonymous',
      };

      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      
      const response = await fetch(`${API_BASE_URL}/calculate_footprint/?save=true`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      // Normalize response to consistent breakdown shape
      const num = (v: any) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
      };
      const breakdown = data?.breakdown || {
        car: num(data?.car ?? data?.car_kg ?? data?.transport_car ?? data?.transport?.car),
        bus: num(data?.bus ?? data?.bus_kg ?? data?.transport_bus ?? data?.transport?.bus),
        train: num(data?.train ?? data?.train_kg ?? data?.transport_train ?? data?.transport?.train),
        flight: num(data?.flight ?? data?.flight_kg ?? data?.transport_flight ?? data?.transport?.flight),
        electricity: num(data?.electricity ?? data?.electricity_kg ?? data?.energy_electricity ?? data?.energy?.electricity),
        meat: num(data?.meat ?? data?.meat_kg ?? data?.food_meat ?? data?.food?.meat),
      };
      const total = num(
        data?.breakdown?.total ??
        data?.total ??
        data?.total_kg ??
        breakdown.car + breakdown.bus + breakdown.train + breakdown.flight + breakdown.electricity + breakdown.meat
      );
      const normalized = {
        ...data,
        breakdown: {
          ...breakdown,
          total,
        },
      };
      setResult(normalized);
      
      // Get AI recommendations
      try {
        const stringPayload = Object.fromEntries(
          Object.entries(payload).map(([key, value]) => [key, String(value)])
        );
        const recResponse = await fetch(`${API_BASE_URL}/recommendations/?${new URLSearchParams(stringPayload)}`);
        if (recResponse.ok) {
          const recData = await recResponse.json();
          setRecommendations(recData.recommendations || []);
        }
      } catch (recError) {
        console.warn('Failed to fetch recommendations:', recError);
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calculation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      userId: '',
      transport: {
        car: { distance: '', days: '', efficiency: 'average' },
        bus: { distance: '', days: '' },
        train: { distance: '', days: '' },
        flight: { hours: '', type: 'domestic' }
      },
      energy: {
        electricity: { kwh: '', greenEnergy: false },
        heating: { type: 'gas', usage: '' }
      },
      lifestyle: {
        meat: { kg: '', type: 'mixed' },
        waste: { kg: '', recycling: 0 }
      }
    });
    setCurrentStep(0);
    setResult(null);
    setRecommendations([]);
    setError('');
  };

  const handleDownloadPDF = async () => {
    if (!result) return;
    
    setIsGeneratingPDF(true);
    try {
      const userName = formData.userId || 'Anonymous User';
      // Include recommendations in the PDF data for a complete report
      await generateCarbonFootprintPDF({ ...result, recommendations }, userName);
    } catch (error) {
      console.error('PDF generation error:', error);
      setError('Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Results page
  if (result) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900 relative overflow-hidden">
        {/* Animated Background (client-only to avoid SSR hydration diff) */}
        {isMounted && (
          <div className="absolute inset-0">
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-emerald-400/30 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -100, 0],
                  opacity: [0.3, 1, 0.3],
                  scale: [0.5, 1.5, 0.5]
                }}
                transition={{
                  duration: 8 + Math.random() * 4,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>
        )}

        <div className="container mx-auto px-4 py-12 relative z-10">
          {/* Results Header */}
          <motion.div 
            className="text-center mb-12"
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-block p-6 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full text-white text-6xl mb-6 shadow-2xl"
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              🎉
            </motion.div>
            <h1 className="text-6xl lg:text-8xl font-black text-white mb-6">
              Your Results Are In!
            </h1>
            <p className="text-2xl text-emerald-200 max-w-3xl mx-auto leading-relaxed">
              Here's your complete carbon footprint analysis with personalized action plan
            </p>
          </motion.div>

          {/* Main Results Card */}
          <motion.div
            className="max-w-6xl mx-auto bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20 mb-12"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Total Impact */}
              <div className="text-center">
                <motion.div
                  className="text-8xl font-black text-white mb-4"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1, type: "spring", bounce: 0.6, delay: 0.5 }}
                >
                  {result.breakdown.total.toFixed(1)}
                </motion.div>
                <p className="text-3xl text-emerald-200 mb-6">kg CO₂ per week</p>
                
                <div className="flex items-center justify-center mb-8">
                  {result.breakdown.total < 50 ? (
                    <motion.div 
                      className="flex items-center space-x-3 bg-green-500/20 px-6 py-3 rounded-full"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <CheckCircle className="h-8 w-8 text-green-400" />
                      <span className="text-green-300 font-bold text-xl">Excellent Impact!</span>
                    </motion.div>
                  ) : result.breakdown.total < 100 ? (
                    <motion.div 
                      className="flex items-center space-x-3 bg-yellow-500/20 px-6 py-3 rounded-full"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Target className="h-8 w-8 text-yellow-400" />
                      <span className="text-yellow-300 font-bold text-xl">Good Progress</span>
                    </motion.div>
                  ) : (
                    <motion.div 
                      className="flex items-center space-x-3 bg-red-500/20 px-6 py-3 rounded-full"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <AlertTriangle className="h-8 w-8 text-red-400" />
                      <span className="text-red-300 font-bold text-xl">Room for Improvement</span>
                    </motion.div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.button 
                    onClick={handleDownloadPDF}
                    disabled={isGeneratingPDF}
                    className="flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-4 px-8 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: isGeneratingPDF ? 1 : 1.05, y: isGeneratingPDF ? 0 : -2 }}
                    whileTap={{ scale: isGeneratingPDF ? 1 : 0.95 }}
                  >
                    {isGeneratingPDF ? (
                      <>
                        <motion.div
                          className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <span>Generating PDF...</span>
                      </>
                    ) : (
                      <>
                        <Download className="h-6 w-6" />
                        <span>Download Report</span>
                      </>
                    )}
                  </motion.button>
                  
                  <motion.button 
                    onClick={resetForm}
                    className="flex items-center justify-center space-x-2 bg-white/20 text-white py-4 px-8 rounded-2xl font-bold text-lg border border-white/30 hover:bg-white/30 transition-all"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <RotateCcw className="h-6 w-6" />
                    <span>Calculate Again</span>
                  </motion.button>
                </div>
              </div>

              {/* Breakdown Chart */}
              <div className="space-y-6">
                <h3 className="text-3xl font-bold text-white mb-6">Impact Breakdown</h3>
                {[
                  { 
                    label: 'Transportation', 
                    value: result.breakdown.car + result.breakdown.bus + result.breakdown.train + result.breakdown.flight, 
                    icon: Car, 
                    color: 'from-blue-400 to-cyan-400',
                    bgColor: 'bg-blue-500'
                  },
                  { 
                    label: 'Energy Usage', 
                    value: result.breakdown.electricity, 
                    icon: Zap, 
                    color: 'from-yellow-400 to-orange-400',
                    bgColor: 'bg-yellow-500'
                  },
                  { 
                    label: 'Lifestyle', 
                    value: result.breakdown.meat, 
                    icon: Heart, 
                    color: 'from-green-400 to-emerald-400',
                    bgColor: 'bg-green-500'
                  },
                ].map((item, index) => {
                  const Icon = item.icon;
                  const percentage = result.breakdown.total > 0 ? (item.value / result.breakdown.total) * 100 : 0;
                  return (
                    <motion.div
                      key={item.label}
                      className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
                      initial={{ x: 100, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.8 + index * 0.2, duration: 0.6 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className={`p-3 ${item.bgColor} rounded-xl`}>
                            <Icon className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-white">{item.label}</h4>
                            <p className="text-white/70">{item.value.toFixed(1)} kg CO₂</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">{percentage.toFixed(0)}%</div>
                        </div>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <motion.div
                          className={`h-3 rounded-full bg-gradient-to-r ${item.color}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 1, delay: 1 + index * 0.2 }}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <motion.div
              className="max-w-6xl mx-auto"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.2 }}
            >
              <div className="text-center mb-8">
                <h2 className="text-4xl font-bold text-white mb-4">🚀 Your Action Plan</h2>
                <p className="text-xl text-emerald-200">AI-powered recommendations to reduce your impact</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map((rec: any, index: number) => (
                  <motion.div
                    key={index}
                    className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all cursor-pointer group"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 1.4 + index * 0.1, duration: 0.5 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                  >
                    <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">💡</div>
                    <h4 className="text-xl font-bold text-white mb-3">{rec.title}</h4>
                    <p className="text-emerald-200 mb-4 leading-relaxed">{rec.reason}</p>
                    <div className="flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full">
                      <TrendingDown className="h-5 w-5 text-green-400" />
                      <span className="text-green-300 font-bold">
                        Save {rec.estimated_saving_kg}kg CO₂
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <>
        {/* Modern Scientific Background - Teal/Cyan Theme */}
        <div className="fixed inset-0 bg-gradient-to-br from-teal-950 via-cyan-900 to-slate-900">
        {/* Scientific Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.08]">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(20, 184, 166, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(20, 184, 166, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Floating Scientific Elements (client-only) */}
        {isMounted && (
          <>
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={`science-${i}`}
                className="absolute opacity-15"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  width: `${40 + Math.random() * 30}px`,
                  height: `${40 + Math.random() * 30}px`,
                }}
                animate={{
                  y: [0, -40, 0],
                  rotate: [0, 180, 360],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                  duration: 12 + Math.random() * 8,
                  repeat: Infinity,
                  delay: i * 1.5,
                  ease: "easeInOut"
                }}
              >
                <div className={`w-full h-full ${
                  i % 4 === 0 ? 'bg-teal-400 rounded-full' :
                  i % 4 === 1 ? 'bg-cyan-400 rotate-45 rounded-lg' :
                  i % 4 === 2 ? 'bg-emerald-400 rounded-full border-2 border-teal-300' :
                  'bg-sky-400 rounded-lg'
                }`} />
              </motion.div>
            ))}
          </>
        )}

        {/* Scientific Data Visualization Elements (client-only) */}
        {isMounted && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={`data-${i}`}
                className="absolute opacity-10"
                style={{
                  left: `${10 + i * 15}%`,
                  top: `${20 + Math.random() * 60}%`,
                  width: '2px',
                  height: `${50 + Math.random() * 100}px`,
                }}
                animate={{
                  scaleY: [0.5, 1.5, 0.5],
                  opacity: [0.1, 0.3, 0.1],
                }}
                transition={{
                  duration: 3 + i * 0.5,
                  repeat: Infinity,
                  delay: i * 0.3,
                  ease: "easeInOut"
                }}
              >
                <div className="w-full h-full bg-gradient-to-t from-teal-400 to-cyan-300 rounded-full" />
              </motion.div>
            ))}
          </>
        )}

        {/* Floating Molecules/Atoms (client-only) */}
        {isMounted && (
          <>
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={`molecule-${i}`}
                className="absolute"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  x: [0, 50, -30, 0],
                  y: [0, -30, 40, 0],
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 15 + Math.random() * 10,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 2
                }}
              >
                <div className="relative">
                  <div className="w-4 h-4 bg-teal-400 rounded-full opacity-20" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-cyan-300 rounded-full opacity-30" />
                  <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-emerald-400 rounded-full opacity-25" />
                </div>
              </motion.div>
            ))}
          </>
        )}

        {/* Scientific Gradient Orbs (client-only) */}
        {isMounted && (
          <>
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={`sci-orb-${i}`}
                className="absolute rounded-full blur-3xl opacity-15"
                style={{
                  width: `${150 + Math.random() * 100}px`,
                  height: `${150 + Math.random() * 100}px`,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  background: [
                    'radial-gradient(circle, rgba(20, 184, 166, 0.4), transparent)',
                    'radial-gradient(circle, rgba(6, 182, 212, 0.4), transparent)',
                    'radial-gradient(circle, rgba(16, 185, 129, 0.4), transparent)',
                    'radial-gradient(circle, rgba(14, 165, 233, 0.4), transparent)',
                    'radial-gradient(circle, rgba(34, 197, 94, 0.4), transparent)'
                  ][i % 5]
                }}
                animate={{
                  x: [0, 80, -40, 0],
                  y: [0, -60, 50, 0],
                  scale: [1, 1.3, 0.9, 1],
                }}
                transition={{
                  duration: 18 + i * 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 2.5
                }}
              />
            ))}
          </>
        )}

        {/* Depth Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-teal-950/60 via-transparent to-cyan-900/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/30 via-transparent to-teal-900/30" />
      </div>

      <div className="min-h-screen relative overflow-hidden">
        <div className="container mx-auto px-4 py-8 relative z-10">
          {/* Professional Header */}
          <motion.div 
            className="text-center mb-16"
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-teal-500 via-cyan-500 to-emerald-500 rounded-2xl mb-8 shadow-xl relative overflow-hidden"
              animate={{ 
                scale: [1, 1.05, 1],
                boxShadow: [
                  "0 10px 30px rgba(20, 184, 166, 0.4)",
                  "0 15px 40px rgba(6, 182, 212, 0.5)",
                  "0 10px 30px rgba(20, 184, 166, 0.4)"
                ]
              }}
              transition={{ 
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                boxShadow: { duration: 3, repeat: Infinity }
              }}
            >
              <Calculator className="h-12 w-12 text-white relative z-10" />
              
              {/* Scientific Elements */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-teal-400/20 to-cyan-400/20 rounded-2xl"
                animate={{ 
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
            
            <motion.h1 
              className="text-5xl lg:text-7xl font-bold text-white mb-4 leading-tight"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Scientific Carbon
              <motion.span 
                className="block text-3xl lg:text-5xl bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent"
                animate={{ 
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                Analysis Platform
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-xl text-teal-100 max-w-3xl mx-auto leading-relaxed mb-8"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              Advanced environmental impact assessment using cutting-edge algorithms and real-time data processing
            </motion.p>

            {/* Scientific Feature Cards */}
            <motion.div 
              className="flex flex-wrap justify-center gap-6 mb-8"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {[
                { icon: Activity, label: 'Real-time', desc: 'Live Processing', color: 'from-teal-500 to-cyan-500' },
                { icon: Shield, label: 'Validated', desc: 'Scientific Methods', color: 'from-cyan-500 to-emerald-500' },
                { icon: BarChart3, label: 'Precise', desc: 'Data Analytics', color: 'from-emerald-500 to-teal-500' }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-4 border border-teal-400/30 shadow-lg"
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.4 + index * 0.1, duration: 0.4 }}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -4,
                    boxShadow: "0 15px 35px rgba(20, 184, 166, 0.2)"
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div 
                    className={`p-3 bg-gradient-to-br ${stat.color} rounded-xl shadow-md`}
                    whileHover={{ rotate: 5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <stat.icon className="h-5 w-5 text-white" />
                  </motion.div>
                  <div className="text-left">
                    <div className="font-semibold text-white text-base">{stat.label}</div>
                    <div className="text-sm text-teal-200">{stat.desc}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

        {/* Main Calculator Container */}
        <div className="max-w-7xl mx-auto">
          {/* Nature-Themed Progress Indicator */}
          <motion.div
            className="mb-16"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="bg-white/80 dark:bg-emerald-900/80 backdrop-blur-2xl rounded-3xl p-8 border border-emerald-200/50 dark:border-emerald-700/50 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-3xl font-bold text-emerald-900 dark:text-emerald-100 mb-2">Your Eco Journey</h3>
                  <p className="text-emerald-700 dark:text-emerald-300">Step {currentStep + 1} of {steps.length}</p>
                </div>
                <div className="text-right">
                  <motion.div 
                    className="text-4xl font-black text-emerald-600 mb-1"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {Math.round(progress)}%
                  </motion.div>
                  <div className="text-sm text-emerald-500 dark:text-emerald-400">Complete</div>
                </div>
              </div>
              
              {/* Nature-Themed Progress Bar */}
              <div className="relative w-full bg-emerald-100/50 dark:bg-emerald-800/50 rounded-full h-8 mb-8 overflow-hidden border border-emerald-200/50">
                <motion.div
                  className="h-full bg-gradient-to-r from-emerald-400 via-teal-500 to-green-500 rounded-full relative"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                >
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent rounded-full"
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white text-sm font-bold">
                    🌱
                  </div>
                </motion.div>
              </div>

              {/* Nature-Themed Step Indicators */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = index === currentStep;
                  const isCompleted = index < currentStep;
                  
                  return (
                    <motion.div
                      key={step.id}
                      className={`relative p-6 rounded-2xl transition-all duration-300 ${
                        isActive 
                          ? 'bg-gradient-to-br from-emerald-400/20 to-teal-400/20 border-2 border-emerald-400/50 shadow-lg' 
                          : isCompleted 
                            ? 'bg-gradient-to-br from-green-400/20 to-emerald-400/20 border-2 border-green-400/50'
                            : 'bg-white/60 dark:bg-emerald-800/30 border-2 border-emerald-200/30 dark:border-emerald-700/30'
                      }`}
                      animate={isActive ? { 
                        scale: [1, 1.02, 1],
                        boxShadow: [
                          '0 10px 25px rgba(16, 185, 129, 0.1)',
                          '0 15px 35px rgba(16, 185, 129, 0.2)',
                          '0 10px 25px rgba(16, 185, 129, 0.1)'
                        ]
                      } : { scale: 1 }}
                      transition={{ duration: 2, repeat: isActive ? Infinity : 0 }}
                      whileHover={{ scale: 1.05, y: -2 }}
                    >
                      {/* Status Indicator */}
                      <div className="absolute -top-2 -right-2">
                        {isCompleted && (
                          <motion.div 
                            className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg"
                            animate={{ rotate: [0, 360] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          >
                            <CheckCircle className="h-5 w-5 text-white" />
                          </motion.div>
                        )}
                        {isActive && (
                          <motion.div 
                            className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg"
                            animate={{ 
                              scale: [1, 1.2, 1],
                              boxShadow: [
                                '0 0 0 0 rgba(16, 185, 129, 0.7)',
                                '0 0 0 10px rgba(16, 185, 129, 0)',
                                '0 0 0 0 rgba(16, 185, 129, 0)'
                              ]
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Sparkles className="h-4 w-4 text-white" />
                          </motion.div>
                        )}
                      </div>

                      <motion.div 
                        className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${
                          isActive 
                            ? `bg-gradient-to-br ${step.color}` 
                            : isCompleted 
                              ? 'bg-gradient-to-br from-green-400 to-emerald-500'
                              : 'bg-emerald-200/50 dark:bg-emerald-700/50'
                        }`}
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                      >
                        <Icon className="h-8 w-8 text-white" />
                      </motion.div>
                      
                      <h4 className={`font-bold text-lg mb-2 ${
                        isActive || isCompleted 
                          ? 'text-emerald-900 dark:text-emerald-100' 
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {step.title.split(' ').slice(0, 2).join(' ')}
                      </h4>
                      
                      <p className={`text-sm ${
                        isActive || isCompleted 
                          ? 'text-emerald-700 dark:text-emerald-300' 
                          : 'text-emerald-500 dark:text-emerald-500'
                      }`}>
                        {step.subtitle}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 lg:p-12 border border-white/20 shadow-2xl"
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -50, scale: 0.95 }}
              transition={{ duration: 0.6 }}
            >
              {/* Step Header */}
              <div className="text-center mb-12">
                <motion.div
                  className={`inline-block p-6 bg-gradient-to-r ${steps[currentStep].color} rounded-full text-6xl mb-6 shadow-2xl`}
                  animate={{ 
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  {steps[currentStep].bgPattern}
                </motion.div>
                <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">
                  {steps[currentStep].title}
                </h2>
                <p className="text-lg lg:text-xl text-gray-300 mb-6">
                  {steps[currentStep].subtitle}
                </p>
                <p className="text-lg text-gray-400 max-w-3xl mx-auto leading-relaxed">
                  {steps[currentStep].description}
                </p>
              </div>

              {/* Step Content */}
              <div className="max-w-5xl mx-auto">
                {/* Welcome Step */}
                {currentStep === 0 && (
                  <motion.div
                    className="space-y-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="bg-white/10 rounded-2xl p-8 border border-white/20">
                      <div className="flex items-center space-x-4 mb-6">
                        <User className="h-8 w-8 text-purple-400" />
                        <h3 className="text-2xl font-bold text-white">Your Identity</h3>
                      </div>
                      <input
                        type="text"
                        value={formData.userId}
                        onChange={(e: any) => setFormData((prev: any) => ({ ...prev, userId: e.target.value }))}
                        className="w-full p-6 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 text-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm"
                        placeholder="Enter your email or username"
                      />
                    </div>
                    
                    <motion.div 
                      className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl p-8 border border-blue-400/30"
                      animate={{ scale: [1, 1.02, 1] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="text-4xl">🔒</div>
                        <div>
                          <h4 className="text-xl font-bold text-white mb-2">Privacy First</h4>
                          <p className="text-gray-300 leading-relaxed">
                            Your data is completely secure and private. We use it only to provide personalized recommendations and save your progress. No data is ever sold or shared with third parties.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                )}

                {/* Transportation Step */}
                {currentStep === 1 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {[
                      { 
                        icon: Car, 
                        title: 'Personal Vehicle', 
                        color: 'from-blue-500 to-cyan-500',
                        fields: [
                          { label: 'Distance per day (km)', key: 'distance', placeholder: 'e.g., 25' },
                          { label: 'Days per week', key: 'days', placeholder: 'e.g., 5', max: 7 }
                        ],
                        category: 'car'
                      },
                      { 
                        icon: Bus, 
                        title: 'Public Transport', 
                        color: 'from-green-500 to-emerald-500',
                        fields: [
                          { label: 'Distance per day (km)', key: 'distance', placeholder: 'e.g., 15' },
                          { label: 'Days per week', key: 'days', placeholder: 'e.g., 5', max: 7 }
                        ],
                        category: 'bus'
                      },
                      { 
                        icon: Train, 
                        title: 'Train Travel', 
                        color: 'from-purple-500 to-pink-500',
                        fields: [
                          { label: 'Distance per week (km)', key: 'distance', placeholder: 'e.g., 100' }
                        ],
                        category: 'train'
                      },
                      { 
                        icon: Plane, 
                        title: 'Air Travel', 
                        color: 'from-red-500 to-orange-500',
                        fields: [
                          { label: 'Hours per month', key: 'hours', placeholder: 'e.g., 3' },
                          { label: 'Flight type', key: 'type', type: 'select', options: [
                            { value: 'domestic', label: 'Domestic' },
                            { value: 'international', label: 'International' }
                          ]}
                        ],
                        category: 'flight'
                      }
                    ].map((transport, index) => {
                      const Icon = transport.icon;
                      return (
                        <motion.div
                          key={transport.title}
                          className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:bg-white/20 transition-all group"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileHover={{ scale: 1.02, y: -5 }}
                        >
                          <div className="flex items-center space-x-4 mb-6">
                            <div className={`p-4 bg-gradient-to-r ${transport.color} rounded-2xl group-hover:scale-110 transition-transform`}>
                              <Icon className="h-8 w-8 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-white">{transport.title}</h3>
                          </div>
                          
                          <div className="space-y-4">
                            {transport.fields.map((field, fieldIndex) => (
                              <div key={fieldIndex}>
                                <label className="block text-gray-300 mb-2 font-medium">
                                  {field.label}
                                </label>
                                {field.type === 'select' ? (
                                  <select
                                    value={formData.transport[transport.category][field.key]}
                                    onChange={(e) => setFormData(prev => ({
                                      ...prev,
                                      transport: {
                                        ...prev.transport,
                                        [transport.category]: { 
                                          ...prev.transport[transport.category], 
                                          [field.key]: e.target.value 
                                        }
                                      }
                                    }))}
                                    className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm"
                                  >
                                    {field.options?.map(option => (
                                      <option key={option.value} value={option.value} className="bg-gray-800">
                                        {option.label}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <input
                                    type="number"
                                    max={field.max}
                                    value={formData.transport[transport.category][field.key]}
                                    onChange={(e) => setFormData(prev => ({
                                      ...prev,
                                      transport: {
                                        ...prev.transport,
                                        [transport.category]: { 
                                          ...prev.transport[transport.category], 
                                          [field.key]: e.target.value 
                                        }
                                      }
                                    }))}
                                    className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm"
                                    placeholder={field.placeholder}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {/* Energy Step */}
                {currentStep === 2 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <motion.div
                      className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:bg-white/20 transition-all group"
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      whileHover={{ scale: 1.02, y: -5 }}
                    >
                      <div className="flex items-center space-x-4 mb-6">
                        <div className="p-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl group-hover:scale-110 transition-transform">
                          <Zap className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-white">Electricity Usage</h3>
                      </div>
                      
                      <div className="space-y-6">
                        <div>
                          <label className="block text-gray-300 mb-2 font-medium">
                            Monthly kWh consumption
                          </label>
                          <input
                            type="number"
                            value={formData.energy.electricity.kwh}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              energy: {
                                ...prev.energy,
                                electricity: { ...prev.energy.electricity, kwh: e.target.value }
                              }
                            }))}
                            className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent backdrop-blur-sm"
                            placeholder="e.g., 350"
                          />
                        </div>
                        
                        <div className="flex items-center space-x-4 p-4 bg-green-500/20 rounded-xl border border-green-400/30">
                          <input
                            type="checkbox"
                            id="greenEnergy"
                            checked={formData.energy.electricity.greenEnergy}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              energy: {
                                ...prev.energy,
                                electricity: { ...prev.energy.electricity, greenEnergy: e.target.checked }
                              }
                            }))}
                            className="w-6 h-6 rounded focus:ring-2 focus:ring-green-500"
                          />
                          <label htmlFor="greenEnergy" className="text-green-300 font-medium text-lg">
                            🌱 I use renewable energy sources
                          </label>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:bg-white/20 transition-all group"
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                      whileHover={{ scale: 1.02, y: -5 }}
                    >
                      <div className="flex items-center space-x-4 mb-6">
                        <div className="p-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl group-hover:scale-110 transition-transform">
                          <Home className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-white">Home Heating</h3>
                      </div>
                      
                      <div className="space-y-6">
                        <div>
                          <label className="block text-gray-300 mb-2 font-medium">
                            Heating source
                          </label>
                          <select
                            value={formData.energy.heating.type}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              energy: {
                                ...prev.energy,
                                heating: { ...prev.energy.heating, type: e.target.value }
                              }
                            }))}
                            className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent backdrop-blur-sm"
                          >
                            <option value="gas" className="bg-gray-800">Natural Gas</option>
                            <option value="electric" className="bg-gray-800">Electric</option>
                            <option value="oil" className="bg-gray-800">Oil</option>
                            <option value="renewable" className="bg-gray-800">Renewable</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-gray-300 mb-2 font-medium">
                            Monthly usage (units)
                          </label>
                          <input
                            type="number"
                            value={formData.energy.heating.usage}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              energy: {
                                ...prev.energy,
                                heating: { ...prev.energy.heating, usage: e.target.value }
                              }
                            }))}
                            className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent backdrop-blur-sm"
                            placeholder="e.g., 150"
                          />
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}

                {/* Lifestyle Step */}
                {currentStep === 3 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <motion.div
                      className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:bg-white/20 transition-all group"
                      initial={{ opacity: 0, y: 50 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      whileHover={{ scale: 1.02, y: -5 }}
                    >
                      <div className="flex items-center space-x-4 mb-6">
                        <div className="p-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl group-hover:scale-110 transition-transform">
                          <Utensils className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-white">Food Consumption</h3>
                      </div>
                      
                      <div className="space-y-6">
                        <div>
                          <label className="block text-gray-300 mb-2 font-medium">
                            Meat consumption per week (kg)
                          </label>
                          <input
                            type="number"
                            value={formData.lifestyle.meat.kg}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              lifestyle: {
                                ...prev.lifestyle,
                                meat: { ...prev.lifestyle.meat, kg: e.target.value }
                              }
                            }))}
                            className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-sm"
                            placeholder="e.g., 2.5"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-300 mb-2 font-medium">
                            Diet preference
                          </label>
                          <select
                            value={formData.lifestyle.meat.type}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              lifestyle: {
                                ...prev.lifestyle,
                                meat: { ...prev.lifestyle.meat, type: e.target.value }
                              }
                            }))}
                            className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent backdrop-blur-sm"
                          >
                            <option value="mixed" className="bg-gray-800">Mixed Diet</option>
                            <option value="beef" className="bg-gray-800">Beef Heavy</option>
                            <option value="pork" className="bg-gray-800">Pork/Chicken</option>
                            <option value="fish" className="bg-gray-800">Pescatarian</option>
                            <option value="vegetarian" className="bg-gray-800">Vegetarian</option>
                          </select>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div
                      className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 hover:bg-white/20 transition-all group"
                      initial={{ opacity: 0, y: 50 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      whileHover={{ scale: 1.02, y: -5 }}
                    >
                      <div className="flex items-center space-x-4 mb-6">
                        <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl group-hover:scale-110 transition-transform">
                          <Recycle className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold text-white">Waste Management</h3>
                      </div>
                      
                      <div className="space-y-6">
                        <div>
                          <label className="block text-gray-300 mb-2 font-medium">
                            Weekly waste production (kg)
                          </label>
                          <input
                            type="number"
                            value={formData.lifestyle.waste.kg}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              lifestyle: {
                                ...prev.lifestyle,
                                waste: { ...prev.lifestyle.waste, kg: e.target.value }
                              }
                            }))}
                            className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm"
                            placeholder="e.g., 8"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-300 mb-3 font-medium">
                            Recycling rate: {formData.lifestyle.waste.recycling}%
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={formData.lifestyle.waste.recycling}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              lifestyle: {
                                ...prev.lifestyle,
                                waste: { ...prev.lifestyle.waste, recycling: parseInt(e.target.value) }
                              }
                            }))}
                            className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
                          />
                          <div className="flex justify-between text-sm text-gray-400 mt-2">
                            <span>0% - No recycling</span>
                            <span>100% - Everything recycled</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center mt-12 pt-8 border-t border-white/20">
                <motion.button
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className={`flex items-center space-x-3 px-8 py-4 rounded-2xl font-bold text-lg transition-all ${
                    currentStep === 0
                      ? 'bg-white/10 text-gray-500 cursor-not-allowed'
                      : 'bg-white/20 text-white hover:bg-white/30 border border-white/30'
                  }`}
                  whileHover={currentStep > 0 ? { scale: 1.05, x: -5 } : {}}
                  whileTap={currentStep > 0 ? { scale: 0.95 } : {}}
                >
                  <ChevronLeft className="h-6 w-6" />
                  <span>Previous</span>
                </motion.button>

                <motion.button
                  onClick={nextStep}
                  disabled={isLoading}
                  className="flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-white rounded-2xl font-bold text-lg shadow-2xl hover:shadow-purple-500/25 transition-all disabled:opacity-50"
                  whileHover={{ scale: 1.05, x: 5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isLoading ? (
                    <>
                      <motion.div
                        className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      />
                      <span>Calculating...</span>
                    </>
                  ) : (
                    <>
                      <span>{currentStep === steps.length - 1 ? 'Calculate Impact' : 'Continue'}</span>
                      <ChevronRight className="h-6 w-6" />
                    </>
                  )}
                </motion.button>
              </div>

              {error && (
                <motion.div 
                  className="mt-6 p-6 bg-red-500/20 border border-red-400/30 rounded-2xl flex items-start space-x-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <AlertTriangle className="h-6 w-6 text-red-400 mt-1" />
                  <div className="text-red-300 font-medium">{error}</div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Live Preview Sidebar */}
          <motion.div
            className="fixed right-8 top-1/2 transform -translate-y-1/2 w-80 bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-2xl hidden xl:block"
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <div className="flex items-center space-x-3 mb-6">
              <Activity className="h-6 w-6 text-purple-400" />
              <h3 className="text-xl font-bold text-white">Live Preview</h3>
            </div>

            <motion.div 
              className="text-center p-6 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl mb-6 border border-purple-400/30"
              key={liveCalculation.total}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 0.5 }}
            >
              <motion.div 
                className="text-4xl font-black text-white mb-2"
                animate={liveCalculation.total > 0 ? { 
                  color: ["#ffffff", "#a855f7", "#ec4899", "#ffffff"] 
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {liveCalculation.total.toFixed(1)}
              </motion.div>
              <p className="text-gray-300">kg CO₂ per week</p>
              <div className="flex items-center justify-center mt-3">
                {liveCalculation.total === 0 ? (
                  <span className="text-sm text-gray-400">Enter data to see results</span>
                ) : liveCalculation.total < 50 ? (
                  <div className="flex items-center space-x-2 text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Excellent!</span>
                  </div>
                ) : liveCalculation.total < 100 ? (
                  <div className="flex items-center space-x-2 text-yellow-400">
                    <Target className="h-4 w-4" />
                    <span className="text-sm font-medium">Good</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-red-400">
                    <TrendingUp className="h-4 w-4" />
                    <span className="text-sm font-medium">High</span>
                  </div>
                )}
              </div>
            </motion.div>

            <div className="space-y-4">
              {[
                { label: 'Transport', value: liveCalculation.transport, color: 'bg-blue-500', icon: Car },
                { label: 'Energy', value: liveCalculation.energy, color: 'bg-yellow-500', icon: Zap },
                { label: 'Lifestyle', value: liveCalculation.lifestyle, color: 'bg-green-500', icon: Heart },
              ].map((item, index) => {
                const Icon = item.icon;
                const percentage = liveCalculation.total > 0 ? (item.value / liveCalculation.total) * 100 : 0;
                return (
                  <motion.div
                    key={item.label}
                    className="flex items-center space-x-3"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                  >
                    <div className={`p-2 ${item.color} text-white rounded-lg`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-300">{item.label}</span>
                        <span className="text-sm font-bold text-white">{item.value.toFixed(1)} kg</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-2">
                        <motion.div
                          className={`h-2 rounded-full ${item.color}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.8, delay: 0.8 + index * 0.1 }}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <motion.div 
              className="mt-6 p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl border border-yellow-400/30"
              animate={{ opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="flex items-start space-x-3">
                <Lightbulb className="h-5 w-5 text-yellow-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-300 mb-1">💡 Quick Tip</p>
                  <p className="text-xs text-yellow-200 leading-relaxed">
                    {currentStep === 0 && "Your journey to sustainability starts with understanding your current impact."}
                    {currentStep === 1 && "Transportation often accounts for 40-50% of personal carbon footprints."}
                    {currentStep === 2 && "Switching to renewable energy can reduce your footprint by up to 70%."}
                    {currentStep === 3 && "Small lifestyle changes can have surprisingly large environmental benefits!"}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
        </div>
      </div>
      </>
    </ProtectedRoute>
  );
};

export default CalculatorPage;
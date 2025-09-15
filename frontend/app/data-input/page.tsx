'use client';
// @ts-nocheck

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  BarChart3
} from 'lucide-react';

const CalculatorPage = () => {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<any>(null);
  const [recommendations, setRecommendations] = React.useState<any[]>([]);
  const [error, setError] = React.useState('');
  const [progress, setProgress] = React.useState(0);
  
  // Form data with enhanced structure
  const [formData, setFormData] = React.useState({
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

  // Real-time calculation state
  const [liveCalculation, setLiveCalculation] = React.useState({
    transport: 0,
    energy: 0,
    lifestyle: 0,
    total: 0
  });

  // Form steps configuration
  const steps = [
    {
      id: 'user',
      title: 'User Information',
      description: "Let's personalize your carbon footprint journey",
      icon: User,
      color: 'from-purple-500 to-pink-600',
      fields: ['userId']
    },
    {
      id: 'transport',
      title: 'Transportation',
      description: 'Tell us about your daily commute and travel',
      icon: Car,
      color: 'from-blue-500 to-cyan-600',
      fields: ['car', 'bus', 'train', 'flight']
    },
    {
      id: 'energy',
      title: 'Energy Usage',
      description: 'How much energy does your home consume?',
      icon: Zap,
      color: 'from-yellow-500 to-orange-600',
      fields: ['electricity', 'heating']
    },
    {
      id: 'lifestyle',
      title: 'Lifestyle Choices',
      description: 'Your food and waste habits matter too',
      icon: Utensils,
      color: 'from-green-500 to-emerald-600',
      fields: ['meat', 'waste']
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
      setResult(data);
      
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

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1
      }
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      transition: { duration: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  if (result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 py-8">
        <motion.div
          className="container mx-auto px-4"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Results Header */}
          <motion.div 
            className="text-center mb-8"
            variants={itemVariants}
          >
            <motion.div
              className="inline-block p-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full text-white text-4xl mb-4"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              🌱
            </motion.div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
              Your Carbon Footprint
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Here's your environmental impact analysis with personalized recommendations
            </p>
          </motion.div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Total Impact */}
            <motion.div 
              className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-lg"
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
            >
              <div className="text-center mb-8">
                <motion.div
                  className="text-6xl font-bold text-gray-800 mb-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                >
                  {result.breakdown.total.toFixed(1)}
                </motion.div>
                <p className="text-2xl text-gray-600 mb-4">kg CO₂ per week</p>
                <div className="flex items-center justify-center space-x-2">
                  {result.breakdown.total < 50 ? (
                    <><CheckCircle className="h-6 w-6 text-green-500" /><span className="text-green-600 font-medium">Excellent!</span></>
                  ) : result.breakdown.total < 100 ? (
                    <><Target className="h-6 w-6 text-yellow-500" /><span className="text-yellow-600 font-medium">Good progress</span></>
                  ) : (
                    <><AlertTriangle className="h-6 w-6 text-red-500" /><span className="text-red-600 font-medium">Room for improvement</span></>
                  )}
                </div>
              </div>

              {/* Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: 'Transport', value: result.breakdown.car + result.breakdown.bus + result.breakdown.train + result.breakdown.flight, icon: Car, color: 'bg-blue-500' },
                  { label: 'Energy', value: result.breakdown.electricity, icon: Zap, color: 'bg-yellow-500' },
                  { label: 'Food & Waste', value: result.breakdown.meat, icon: Utensils, color: 'bg-green-500' },
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.label}
                      className="text-center p-4 bg-gray-50 rounded-xl"
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.5 + index * 0.2 }}
                      whileHover={{ y: -5 }}
                    >
                      <div className={`inline-flex p-3 ${item.color} text-white rounded-xl mb-3`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="text-2xl font-bold text-gray-800 mb-1">
                        {item.value.toFixed(1)}
                      </div>
                      <div className="text-sm text-gray-600">{item.label}</div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div 
              className="space-y-6"
              variants={itemVariants}
            >
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
                <div className="space-y-4">
                  <motion.button 
                    className="w-full flex items-center justify-center space-x-2 bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-xl font-medium transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {}}
                  >
                    <Download className="h-5 w-5" />
                    <span>Download Report</span>
                  </motion.button>
                  
                  <motion.button 
                    className="w-full flex items-center justify-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-xl font-medium transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Share2 className="h-5 w-5" />
                    <span>Share Results</span>
                  </motion.button>
                  
                  <motion.button 
                    onClick={resetForm}
                    className="w-full flex items-center justify-center space-x-2 bg-gray-500 hover:bg-gray-600 text-white py-3 px-4 rounded-xl font-medium transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <RotateCcw className="h-5 w-5" />
                    <span>New Calculation</span>
                  </motion.button>
                </div>
              </div>

              {/* Comparison */}
              <motion.div 
                className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg"
                whileHover={{ scale: 1.02 }}
              >
                <h3 className="text-xl font-bold mb-4">Comparison</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Your footprint</span>
                    <span className="font-bold">{result.breakdown.total.toFixed(1)} kg</span>
                  </div>
                  <div className="flex items-center justify-between opacity-80">
                    <span>National average</span>
                    <span>156.2 kg</span>
                  </div>
                  <div className="flex items-center justify-between opacity-80">
                    <span>Global target</span>
                    <span>42.0 kg</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <motion.div 
              className="bg-white rounded-2xl p-8 shadow-lg"
              variants={itemVariants}
            >
              <div className="flex items-center space-x-3 mb-6">
                <Lightbulb className="h-8 w-8 text-yellow-500" />
                <h2 className="text-3xl font-bold text-gray-800">AI-Powered Recommendations</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map((rec: any, index: number) => (
                  <motion.div
                    key={index}
                    className="p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl border border-green-200 hover:border-green-300 transition-all cursor-pointer"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                  >
                    <div className="text-2xl mb-3">💡</div>
                    <h4 className="font-bold text-gray-800 mb-2">{rec.title}</h4>
                    <p className="text-gray-600 text-sm mb-4">{rec.reason}</p>
                    <div className="flex items-center space-x-2">
                      <TrendingDown className="h-4 w-4 text-green-500" />
                      <span className="text-green-600 font-medium text-sm">
                        Save {rec.estimated_saving_kg}kg CO₂
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-full text-white text-4xl mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            <Calculator className="h-8 w-8" />
          </motion.div>
          <h1 className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Carbon Footprint Calculator
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Calculate your environmental impact with our advanced, step-by-step calculator
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Calculator */}
            <div className="lg:col-span-2">
              {/* Progress Bar */}
              <motion.div 
                className="bg-white rounded-2xl p-6 mb-8 shadow-lg"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-800">Progress</h3>
                  <span className="text-sm text-gray-600">{currentStep + 1} of {steps.length}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                <div className="flex justify-between mt-2">
                  {steps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <motion.div
                        key={step.id}
                        className={`flex flex-col items-center ${
                          index <= currentStep ? 'text-green-600' : 'text-gray-400'
                        }`}
                        animate={index === currentStep ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                        transition={{ duration: 0.5, repeat: index === currentStep ? Infinity : 0, repeatDelay: 2 }}
                      >
                        <Icon className={`h-6 w-6 mb-1 ${
                          index <= currentStep ? 'text-green-600' : 'text-gray-400'
                        }`} />
                        <span className="text-xs font-medium hidden sm:block">{step.title}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>

              {/* Form Steps */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  className="bg-white rounded-2xl p-8 shadow-lg"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {/* Step Header */}
                  <motion.div 
                    className="text-center mb-8"
                    variants={itemVariants}
                  >
                    <div className={`inline-block p-4 bg-gradient-to-r ${steps[currentStep].color} rounded-full text-white text-2xl mb-4`}>
                      {React.createElement(steps[currentStep].icon, { className: "h-8 w-8" })}
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">{steps[currentStep].title}</h2>
                    <p className="text-gray-600">{steps[currentStep].description}</p>
                  </motion.div>

                  {/* Step Content */}
                  <motion.div variants={itemVariants}>
                    {/* User Information Step */}
                    {currentStep === 0 && (
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            <User className="h-4 w-4 inline mr-2" />
                            User ID
                          </label>
                          <motion.input
                            type="text"
                            value={formData.userId}
                            onChange={(e: any) => setFormData((prev: any) => ({ ...prev, userId: e.target.value }))}
                            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                            placeholder="Enter your user ID or email"
                            whileFocus={{ scale: 1.02 }}
                          />
                        </div>
                        <motion.div 
                          className="bg-blue-50 border border-blue-200 rounded-xl p-4"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                        >
                          <div className="flex items-start space-x-2">
                            <div className="text-blue-500 text-xl">ℹ️</div>
                            <div className="text-sm text-blue-800">
                              <strong>Why do we need this?</strong>
                              <p className="mt-1">Your user ID helps us save your progress and provide personalized recommendations. We respect your privacy and never share your data.</p>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    )}

                    {/* Transportation Step */}
                    {currentStep === 1 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Car */}
                        <motion.div 
                          className="p-6 border border-gray-200 rounded-xl hover:border-blue-300 transition-colors"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-2 mb-4">
                            <Car className="h-5 w-5 text-blue-500" />
                            <h4 className="font-semibold text-gray-800">Car Travel</h4>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Distance per day (km)</label>
                              <input
                                type="number"
                                value={formData.transport.car.distance}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  transport: {
                                    ...prev.transport,
                                    car: { ...prev.transport.car, distance: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., 25"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Days per week</label>
                              <input
                                type="number"
                                max="7"
                                value={formData.transport.car.days}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  transport: {
                                    ...prev.transport,
                                    car: { ...prev.transport.car, days: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., 5"
                              />
                            </div>
                          </div>
                        </motion.div>

                        {/* Bus */}
                        <motion.div 
                          className="p-6 border border-gray-200 rounded-xl hover:border-green-300 transition-colors"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-2 mb-4">
                            <Bus className="h-5 w-5 text-green-500" />
                            <h4 className="font-semibold text-gray-800">Bus Travel</h4>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Distance per day (km)</label>
                              <input
                                type="number"
                                value={formData.transport.bus.distance}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  transport: {
                                    ...prev.transport,
                                    bus: { ...prev.transport.bus, distance: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                placeholder="e.g., 15"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Days per week</label>
                              <input
                                type="number"
                                max="7"
                                value={formData.transport.bus.days}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  transport: {
                                    ...prev.transport,
                                    bus: { ...prev.transport.bus, days: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                placeholder="e.g., 5"
                              />
                            </div>
                          </div>
                        </motion.div>

                        {/* Train */}
                        <motion.div 
                          className="p-6 border border-gray-200 rounded-xl hover:border-purple-300 transition-colors"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-2 mb-4">
                            <Train className="h-5 w-5 text-purple-500" />
                            <h4 className="font-semibold text-gray-800">Train Travel</h4>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Distance per week (km)</label>
                              <input
                                type="number"
                                value={formData.transport.train.distance}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  transport: {
                                    ...prev.transport,
                                    train: { ...prev.transport.train, distance: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                placeholder="e.g., 100"
                              />
                            </div>
                          </div>
                        </motion.div>

                        {/* Flight */}
                        <motion.div 
                          className="p-6 border border-gray-200 rounded-xl hover:border-red-300 transition-colors"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-2 mb-4">
                            <Plane className="h-5 w-5 text-red-500" />
                            <h4 className="font-semibold text-gray-800">Flight Travel</h4>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Hours per month</label>
                              <input
                                type="number"
                                value={formData.transport.flight.hours}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  transport: {
                                    ...prev.transport,
                                    flight: { ...prev.transport.flight, hours: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                placeholder="e.g., 3"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Flight type</label>
                              <select
                                value={formData.transport.flight.type}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  transport: {
                                    ...prev.transport,
                                    flight: { ...prev.transport.flight, type: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                              >
                                <option value="domestic">Domestic</option>
                                <option value="international">International</option>
                              </select>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    )}

                    {/* Energy Step */}
                    {currentStep === 2 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Electricity */}
                        <motion.div 
                          className="p-6 border border-gray-200 rounded-xl hover:border-yellow-300 transition-colors"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-2 mb-4">
                            <Zap className="h-5 w-5 text-yellow-500" />
                            <h4 className="font-semibold text-gray-800">Electricity Usage</h4>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">kWh per month</label>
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
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                                placeholder="e.g., 350"
                              />
                            </div>
                            <div className="flex items-center space-x-2">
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
                                className="rounded focus:ring-2 focus:ring-green-500"
                              />
                              <label htmlFor="greenEnergy" className="text-sm text-gray-600">
                                Using renewable energy
                              </label>
                            </div>
                          </div>
                        </motion.div>

                        {/* Heating */}
                        <motion.div 
                          className="p-6 border border-gray-200 rounded-xl hover:border-orange-300 transition-colors"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-2 mb-4">
                            <div className="text-orange-500 text-xl">🏠</div>
                            <h4 className="font-semibold text-gray-800">Home Heating</h4>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Heating type</label>
                              <select
                                value={formData.energy.heating.type}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  energy: {
                                    ...prev.energy,
                                    heating: { ...prev.energy.heating, type: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                              >
                                <option value="gas">Natural Gas</option>
                                <option value="electric">Electric</option>
                                <option value="oil">Oil</option>
                                <option value="renewable">Renewable</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Monthly usage (units)</label>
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
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                placeholder="e.g., 150"
                              />
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    )}

                    {/* Lifestyle Step */}
                    {currentStep === 3 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Food */}
                        <motion.div 
                          className="p-6 border border-gray-200 rounded-xl hover:border-green-300 transition-colors"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-2 mb-4">
                            <Utensils className="h-5 w-5 text-green-500" />
                            <h4 className="font-semibold text-gray-800">Food Consumption</h4>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Meat per week (kg)</label>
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
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                placeholder="e.g., 2.5"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Diet type</label>
                              <select
                                value={formData.lifestyle.meat.type}
                                onChange={(e) => setFormData(prev => ({
                                  ...prev,
                                  lifestyle: {
                                    ...prev.lifestyle,
                                    meat: { ...prev.lifestyle.meat, type: e.target.value }
                                  }
                                }))}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                              >
                                <option value="mixed">Mixed Diet</option>
                                <option value="beef">Beef Heavy</option>
                                <option value="pork">Pork/Chicken</option>
                                <option value="fish">Pescatarian</option>
                                <option value="vegetarian">Vegetarian</option>
                              </select>
                            </div>
                          </div>
                        </motion.div>

                        {/* Waste */}
                        <motion.div 
                          className="p-6 border border-gray-200 rounded-xl hover:border-purple-300 transition-colors"
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-2 mb-4">
                            <div className="text-purple-500 text-xl">🗑️</div>
                            <h4 className="font-semibold text-gray-800">Waste Management</h4>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Waste per week (kg)</label>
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
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                placeholder="e.g., 8"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">Recycling rate (%)</label>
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
                                className="w-full accent-purple-500"
                              />
                              <div className="flex justify-between text-sm text-gray-500 mt-1">
                                <span>0%</span>
                                <span className="font-medium text-purple-600">{formData.lifestyle.waste.recycling}%</span>
                                <span>100%</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </motion.div>

                  {/* Navigation */}
                  <motion.div 
                    className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200"
                    variants={itemVariants}
                  >
                    <motion.button
                      onClick={prevStep}
                      disabled={currentStep === 0}
                      className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all ${
                        currentStep === 0
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                      whileHover={currentStep > 0 ? { scale: 1.05 } : {}}
                      whileTap={currentStep > 0 ? { scale: 0.95 } : {}}
                    >
                      <ChevronLeft className="h-5 w-5" />
                      <span>Previous</span>
                    </motion.button>

                    <motion.button
                      onClick={nextStep}
                      disabled={isLoading}
                      className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl font-medium hover:from-green-600 hover:to-blue-600 transition-all disabled:opacity-50"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {isLoading ? (
                        <motion.div
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                      ) : (
                        <>
                          <span>{currentStep === steps.length - 1 ? 'Calculate' : 'Next'}</span>
                          <ChevronRight className="h-5 w-5" />
                        </>
                      )}
                    </motion.button>
                  </motion.div>

                  {error && (
                    <motion.div 
                      className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                      <div className="text-red-700 text-sm">{error}</div>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Live Preview Sidebar */}
            <div className="lg:col-span-1">
              <motion.div 
                className="sticky top-8 bg-white rounded-2xl p-6 shadow-lg"
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <div className="flex items-center space-x-2 mb-6">
                  <BarChart3 className="h-6 w-6 text-green-500" />
                  <h3 className="text-xl font-bold text-gray-800">Live Preview</h3>
                </div>

                {/* Live Total */}
                <motion.div 
                  className="text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl mb-6"
                  key={liveCalculation.total}
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div 
                    className="text-4xl font-bold text-gray-800 mb-2"
                    animate={liveCalculation.total > 0 ? { color: ["#374151", "#059669", "#374151"] } : {}}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    {liveCalculation.total.toFixed(1)}
                  </motion.div>
                  <p className="text-gray-600">kg CO₂ per week</p>
                  <div className="flex items-center justify-center mt-2">
                    {liveCalculation.total === 0 ? (
                      <span className="text-sm text-gray-500">Enter data to see results</span>
                    ) : liveCalculation.total < 50 ? (
                      <><CheckCircle className="h-4 w-4 text-green-500 mr-1" /><span className="text-green-600 text-sm">Excellent!</span></>
                    ) : liveCalculation.total < 100 ? (
                      <><Target className="h-4 w-4 text-yellow-500 mr-1" /><span className="text-yellow-600 text-sm">Good</span></>
                    ) : (
                      <><TrendingUp className="h-4 w-4 text-red-500 mr-1" /><span className="text-red-600 text-sm">High</span></>
                    )}
                  </div>
                </motion.div>

                {/* Breakdown */}
                <div className="space-y-4">
                  {[
                    { label: 'Transport', value: liveCalculation.transport, color: 'bg-blue-500', icon: Car },
                    { label: 'Energy', value: liveCalculation.energy, color: 'bg-yellow-500', icon: Zap },
                    { label: 'Lifestyle', value: liveCalculation.lifestyle, color: 'bg-green-500', icon: Utensils },
                  ].map((item, index) => {
                    const Icon = item.icon;
                    const percentage = liveCalculation.total > 0 ? (item.value / liveCalculation.total) * 100 : 0;
                    return (
                      <motion.div
                        key={item.label}
                        className="flex items-center space-x-3"
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                      >
                        <div className={`p-2 ${item.color} text-white rounded-lg`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">{item.label}</span>
                            <span className="text-sm font-bold text-gray-800">{item.value.toFixed(1)} kg</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <motion.div
                              className={`h-2 rounded-full ${item.color}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ duration: 0.5 }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Tips */}
                <motion.div 
                  className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                >
                  <div className="flex items-start space-x-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800 mb-1">Quick Tip</p>
                      <p className="text-xs text-yellow-700">
                        {currentStep === 0 && "Setting up your profile helps us provide personalized insights."}
                        {currentStep === 1 && "Consider combining trips or using public transport to reduce emissions."}
                        {currentStep === 2 && "Switching to renewable energy can significantly reduce your footprint."}
                        {currentStep === 3 && "Even small changes in diet and waste habits make a big difference!"}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculatorPage;
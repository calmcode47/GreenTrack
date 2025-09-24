// components/EnvironmentalBenchmarks.tsx
// Real-time environmental data display component

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Globe, TrendingUp, TrendingDown, Activity, Clock } from 'lucide-react';

interface EnvironmentalBenchmarksProps {
  environmentalData: {
    globalCO2Intensity: number;
    timestamp: string;
    region: string;
  } | null;
  userAverage?: number;
}

const EnvironmentalBenchmarks: React.FC<EnvironmentalBenchmarksProps> = ({
  environmentalData,
  userAverage = 0
}) => {
  if (!environmentalData) {
    return (
      <motion.div
        className="bg-white/90 backdrop-blur-sm border-2 border-gray-200 rounded-3xl p-6 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl flex items-center justify-center">
            <Globe className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800">Environmental Benchmarks</h3>
            <p className="text-sm text-gray-600">Loading real-time data...</p>
          </div>
        </div>
        
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </motion.div>
    );
  }

  const { globalCO2Intensity, timestamp, region } = environmentalData;
  const userComparison = userAverage > 0 ? ((userAverage - globalCO2Intensity) / globalCO2Intensity) * 100 : null;
  const isUserBetter = userComparison !== null && userComparison < 0;

  return (
    <motion.div
      className="bg-white/90 backdrop-blur-sm border-2 border-blue-200 rounded-3xl p-6 shadow-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-xl flex items-center justify-center shadow-lg">
          <Globe className="h-6 w-6 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">Environmental Benchmarks</h3>
          <p className="text-sm text-gray-600">Real-time global carbon intensity</p>
        </div>
      </div>

      {/* Global CO2 Intensity */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-700 font-medium">Global CO₂ Intensity</span>
          <div className="flex items-center space-x-1">
            <Activity className="h-4 w-4 text-blue-500" />
            <span className="text-lg font-bold text-gray-800">
              {globalCO2Intensity.toFixed(0)} gCO₂/kWh
            </span>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3">
          <motion.div
            className={`h-3 rounded-full ${
              globalCO2Intensity < 200 
                ? 'bg-gradient-to-r from-green-400 to-emerald-500'
                : globalCO2Intensity < 400
                ? 'bg-gradient-to-r from-yellow-400 to-orange-500'
                : 'bg-gradient-to-r from-orange-500 to-red-500'
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((globalCO2Intensity / 600) * 100, 100)}%` }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </div>
        
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Clean (0-200)</span>
          <span>Moderate (200-400)</span>
          <span>High (400+)</span>
        </div>
      </div>

      {/* User Comparison */}
      {userComparison !== null && (
        <div className="mb-4 p-4 bg-gray-50 rounded-2xl">
          <div className="flex items-center space-x-2 mb-2">
            {isUserBetter ? (
              <>
                <TrendingDown className="h-5 w-5 text-green-600" />
                <span className="text-green-700 font-semibold">You're doing great!</span>
              </>
            ) : (
              <>
                <TrendingUp className="h-5 w-5 text-orange-600" />
                <span className="text-orange-700 font-semibold">Room for improvement</span>
              </>
            )}
          </div>
          <p className="text-sm text-gray-600">
            Your average is{' '}
            <span className={`font-bold ${isUserBetter ? 'text-green-600' : 'text-orange-600'}`}>
              {Math.abs(userComparison).toFixed(1)}%{' '}
              {isUserBetter ? 'better' : 'higher'}
            </span>{' '}
            than the global average
          </p>
        </div>
      )}

      {/* Data Source Info */}
      <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-200 pt-3">
        <div className="flex items-center space-x-1">
          <Clock className="h-3 w-3" />
          <span>Updated: {new Date(timestamp).toLocaleTimeString()}</span>
        </div>
        <span>Source: {region}</span>
      </div>

      {/* Carbon Intensity Scale Legend */}
      <div className="mt-4 p-3 bg-blue-50 rounded-2xl">
        <h4 className="text-sm font-semibold text-gray-800 mb-2">Carbon Intensity Scale</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            <span className="text-gray-600">0-200 gCO₂/kWh: Clean energy (wind, solar, hydro)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
            <span className="text-gray-600">200-400 gCO₂/kWh: Mixed energy sources</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-400 rounded-full"></div>
            <span className="text-gray-600">400+ gCO₂/kWh: High carbon (coal, oil)</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EnvironmentalBenchmarks;
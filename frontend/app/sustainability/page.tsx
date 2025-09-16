e'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TreePine, Globe, Users, Zap, Award, TrendingDown, BarChart3, Download } from 'lucide-react';

const SustainabilityPage = () => {
  const metrics = [
    { icon: '🌱', value: '2.5M kg', label: 'CO₂ Prevented', change: '+45%' },
    { icon: '👥', value: '1M+', label: 'Users Engaged', change: '+120%' },
    { icon: '🌍', value: '195', label: 'Countries', change: '+25%' },
    { icon: '⚡', value: '100%', label: 'Renewable Energy', change: 'Maintained' }
  ];

  const initiatives = [
    {
      title: 'Carbon Neutral Operations',
      description: 'All our operations are carbon neutral through renewable energy and verified offsets',
      impact: '500 tons CO₂ offset annually',
      icon: '🌿'
    },
    {
      title: 'Remote-First Culture',
      description: 'Reducing commute emissions by maintaining a distributed workforce',
      impact: '75% reduction in office emissions',
      icon: '🏠'
    },
    {
      title: 'Sustainable Partnerships',
      description: 'Working only with environmentally responsible vendors and partners',
      impact: '100% green supply chain',
      icon: '🤝'
    },
    {
      title: 'Digital-First Approach',
      description: 'Minimizing paper usage and promoting digital documentation',
      impact: '99% paperless operations',
      icon: '📱'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-800 to-teal-900">
      <div className="container mx-auto px-4 py-12">
        <motion.div
          className="text-center mb-16"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <TreePine className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent mb-6">
            Sustainability Report
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Our commitment to environmental responsibility goes beyond our platform. See how we're walking the walk in our own operations.
          </p>
        </motion.div>

        {/* Key Metrics */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">2024 Impact Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
              <motion.div
                key={metric.label}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className="text-4xl mb-3">{metric.icon}</div>
                <div className="text-3xl font-bold text-white mb-2">{metric.value}</div>
                <div className="text-gray-300 text-sm mb-2">{metric.label}</div>
                <div className="text-green-400 text-xs font-medium">{metric.change} vs 2023</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Our Initiatives */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">Our Sustainability Initiatives</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {initiatives.map((initiative, index) => (
              <motion.div
                key={initiative.title}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
              >
                <div className="text-6xl mb-6">{initiative.icon}</div>
                <h3 className="text-2xl font-bold text-white mb-4">{initiative.title}</h3>
                <p className="text-gray-300 leading-relaxed mb-4">{initiative.description}</p>
                <div className="inline-flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-400/30">
                  <TrendingDown className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 font-medium text-sm">{initiative.impact}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Goals */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">2025 Goals</h2>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-5xl mb-4">🎯</div>
                <h3 className="text-xl font-bold text-white mb-2">Carbon Negative</h3>
                <p className="text-gray-300 text-sm">Remove more CO₂ than we emit</p>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-4">🌍</div>
                <h3 className="text-xl font-bold text-white mb-2">10M Users</h3>
                <p className="text-gray-300 text-sm">Help 10 million people track their impact</p>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-4">🏆</div>
                <h3 className="text-xl font-bold text-white mb-2">B Corp Certified</h3>
                <p className="text-gray-300 text-sm">Meet highest standards of social and environmental performance</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Download Report */}
        <motion.div
          className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-4">Full Sustainability Report</h2>
          <p className="text-xl mb-6 opacity-90">
            Download our complete 2024 sustainability report with detailed metrics and future commitments.
          </p>
          <motion.button
            className="inline-flex items-center space-x-2 bg-white text-green-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Download className="h-5 w-5" />
            <span>Download Report (PDF)</span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default SustainabilityPage;
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Image, Video, Users, Award, Globe, Calendar } from 'lucide-react';

const PressKitPage = () => {
  const assets = [
    { name: 'Logo Package', type: 'ZIP', size: '2.4 MB', icon: '🎨' },
    { name: 'Brand Guidelines', type: 'PDF', size: '1.8 MB', icon: '📋' },
    { name: 'Product Screenshots', type: 'ZIP', size: '15.2 MB', icon: '📸' },
    { name: 'Executive Photos', type: 'ZIP', size: '8.7 MB', icon: '👥' },
    { name: 'Company Fact Sheet', type: 'PDF', size: '0.5 MB', icon: '📊' },
    { name: 'Demo Videos', type: 'ZIP', size: '45.3 MB', icon: '🎥' }
  ];

  const news = [
    {
      date: '2024-01-15',
      title: 'GreenTrack Raises $25M Series A to Accelerate Climate Action',
      outlet: 'TechCrunch',
      type: 'Funding'
    },
    {
      date: '2023-12-08',
      title: 'Named Best Sustainability App of 2023',
      outlet: 'Fast Company',
      type: 'Award'
    },
    {
      date: '2023-11-22',
      title: 'GreenTrack Reaches 1 Million Users Milestone',
      outlet: 'VentureBeat',
      type: 'Milestone'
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
            <FileText className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent mb-6">
            Press Kit
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Everything you need to know about GreenTrack. Download our media assets, company information, and latest news.
          </p>
        </motion.div>

        {/* Quick Facts */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">Quick Facts</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: '📅', label: 'Founded', value: '2023' },
              { icon: '👥', label: 'Users', value: '1M+' },
              { icon: '🌍', label: 'Countries', value: '195' },
              { icon: '💰', label: 'Funding', value: '$25M' }
            ].map((fact, index) => (
              <motion.div
                key={fact.label}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className="text-4xl mb-3">{fact.icon}</div>
                <div className="text-2xl font-bold text-white mb-1">{fact.value}</div>
                <div className="text-gray-300 text-sm">{fact.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Media Assets */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">Media Assets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assets.map((asset, index) => (
              <motion.div
                key={asset.name}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 hover:bg-white/20 transition-all cursor-pointer group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="text-4xl">{asset.icon}</div>
                  <motion.button
                    className="p-2 bg-green-500 rounded-lg hover:bg-green-600 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Download className="h-5 w-5 text-white" />
                  </motion.button>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{asset.name}</h3>
                <div className="flex justify-between text-sm text-gray-300">
                  <span>{asset.type}</span>
                  <span>{asset.size}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent News */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">Recent News</h2>
          <div className="space-y-6">
            {news.map((item, index) => (
              <motion.div
                key={item.title}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <span className="text-sm text-gray-400">{item.date}</span>
                      <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-xs font-medium">
                        {item.type}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                    <p className="text-gray-300">{item.outlet}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Contact */}
        <motion.div
          className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-4">Media Inquiries</h2>
          <p className="text-xl mb-6 opacity-90">
            For press inquiries, interviews, or additional information, please contact our media team.
          </p>
          <motion.a
            href="mailto:press@greentrack.com"
            className="inline-flex items-center space-x-2 bg-white text-green-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span>press@greentrack.com</span>
          </motion.a>
        </motion.div>
      </div>
    </div>
  );
};

export default PressKitPage;
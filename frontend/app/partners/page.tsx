'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Handshake, Globe, Zap, Users, Award, ArrowRight, CheckCircle } from 'lucide-react';

const PartnersPage = () => {
  const partnerTypes = [
    {
      icon: '🏢',
      title: 'Enterprise Partners',
      description: 'Large organizations integrating our sustainability solutions',
      benefits: ['White-label solutions', 'Custom integrations', 'Dedicated support', 'Volume discounts']
    },
    {
      icon: '🔧',
      title: 'Technology Partners',
      description: 'Tech companies building on our platform and APIs',
      benefits: ['API access', 'Technical documentation', 'Developer support', 'Co-marketing opportunities']
    },
    {
      icon: '🌍',
      title: 'NGO Partners',
      description: 'Non-profit organizations advancing climate action',
      benefits: ['Free platform access', 'Custom reporting', 'Impact measurement', 'Joint initiatives']
    },
    {
      icon: '🎓',
      title: 'Academic Partners',
      description: 'Universities and research institutions',
      benefits: ['Research collaboration', 'Data access', 'Student programs', 'Publication opportunities']
    }
  ];

  const benefits = [
    { icon: '📈', title: 'Grow Your Business', description: 'Access new markets and revenue streams' },
    { icon: '🤝', title: 'Joint Marketing', description: 'Co-branded campaigns and events' },
    { icon: '🔧', title: 'Technical Support', description: 'Dedicated integration assistance' },
    { icon: '🏆', title: 'Recognition', description: 'Featured in our partner showcase' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-800 to-purple-900">
      <div className="container mx-auto px-4 py-12">
        <motion.div
          className="text-center mb-16"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Handshake className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent mb-6">
            Partner With Us
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Join our ecosystem of partners working together to accelerate global climate action and build a sustainable future.
          </p>
        </motion.div>

        {/* Partner Types */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">Partnership Opportunities</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {partnerTypes.map((type, index) => (
              <motion.div
                key={type.title}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
              >
                <div className="text-6xl mb-6">{type.icon}</div>
                <h3 className="text-2xl font-bold text-white mb-4">{type.title}</h3>
                <p className="text-gray-300 leading-relaxed mb-6">{type.description}</p>
                <div className="space-y-3">
                  {type.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-center space-x-3 text-sm text-gray-400">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Benefits */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">Partnership Benefits</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className="text-4xl mb-4">{benefit.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">{benefit.title}</h3>
                <p className="text-gray-300 text-sm">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-4">Ready to Partner?</h2>
          <p className="text-xl mb-6 opacity-90">
            Let's discuss how we can work together to accelerate climate action.
          </p>
          <motion.a
            href="mailto:partnerships@greentrack.com"
            className="inline-flex items-center space-x-2 bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span>partnerships@greentrack.com</span>
            <ArrowRight className="h-4 w-4" />
          </motion.a>
        </motion.div>
      </div>
    </div>
  );
};

export default PartnersPage;
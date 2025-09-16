'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Heart, Globe, Users, Zap, Award, MapPin, Clock, DollarSign, ArrowRight } from 'lucide-react';

const CareersPage = () => {
  const jobs = [
    {
      title: 'Senior Full Stack Engineer',
      department: 'Engineering',
      location: 'San Francisco, CA / Remote',
      type: 'Full-time',
      salary: '$140k - $180k',
      color: 'from-blue-500 to-cyan-600'
    },
    {
      title: 'Climate Data Scientist',
      department: 'Data Science',
      location: 'Boston, MA / Remote',
      type: 'Full-time',
      salary: '$130k - $170k',
      color: 'from-green-500 to-emerald-600'
    },
    {
      title: 'Product Designer',
      department: 'Design',
      location: 'New York, NY / Remote',
      type: 'Full-time',
      salary: '$120k - $160k',
      color: 'from-purple-500 to-pink-600'
    },
    {
      title: 'DevOps Engineer',
      department: 'Engineering',
      location: 'Austin, TX / Remote',
      type: 'Full-time',
      salary: '$125k - $165k',
      color: 'from-orange-500 to-red-600'
    },
    {
      title: 'Marketing Manager',
      department: 'Marketing',
      location: 'Remote',
      type: 'Full-time',
      salary: '$90k - $120k',
      color: 'from-indigo-500 to-purple-600'
    },
    {
      title: 'Customer Success Manager',
      department: 'Customer Success',
      location: 'Seattle, WA / Remote',
      type: 'Full-time',
      salary: '$80k - $110k',
      color: 'from-teal-500 to-blue-600'
    }
  ];

  const benefits = [
    { icon: '💰', title: 'Competitive Salary', description: 'Top-tier compensation packages' },
    { icon: '🏥', title: 'Health & Wellness', description: 'Comprehensive health, dental, vision' },
    { icon: '🏖️', title: 'Unlimited PTO', description: 'Take time when you need it' },
    { icon: '🏠', title: 'Remote First', description: 'Work from anywhere in the world' },
    { icon: '📚', title: 'Learning Budget', description: '$2,000 annual learning allowance' },
    { icon: '💻', title: 'Equipment', description: 'Latest MacBook Pro and accessories' },
    { icon: '🌱', title: 'Carbon Offset', description: 'We offset your personal carbon footprint' },
    { icon: '🎯', title: 'Equity', description: 'Meaningful equity in a growing company' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Briefcase className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent mb-6">
            Join Our Mission
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Help us build the future of sustainability. Join a team that's passionate about making a real impact on climate change.
          </p>
        </motion.div>

        {/* Benefits */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">Why Work With Us</h2>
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

        {/* Open Positions */}
        <motion.div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-12">Open Positions</h2>
          <div className="space-y-6">
            {jobs.map((job, index) => (
              <motion.div
                key={job.title}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 hover:bg-white/20 transition-all cursor-pointer group"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, x: 10 }}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-3">
                      <div className={`p-2 bg-gradient-to-r ${job.color} rounded-lg`}>
                        <Briefcase className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-white group-hover:to-gray-300">
                          {job.title}
                        </h3>
                        <p className="text-gray-400">{job.department}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-4 w-4" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{job.type}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <DollarSign className="h-4 w-4" />
                        <span>{job.salary}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 lg:mt-0">
                    <motion.button
                      className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-4">Don't See Your Role?</h2>
          <p className="text-xl mb-6 opacity-90">
            We're always looking for talented people. Send us your resume and let's talk!
          </p>
          <motion.a
            href="mailto:careers@greentrack.com"
            className="inline-flex items-center space-x-2 bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span>careers@greentrack.com</span>
          </motion.a>
        </motion.div>
      </div>
    </div>
  );
};

export default CareersPage;
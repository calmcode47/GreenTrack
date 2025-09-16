'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Users, Heart, Globe, Rocket, Star, Award, Linkedin, Twitter, Github, Mail } from 'lucide-react';

const TeamPage = () => {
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
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  const teamMembers = [
    {
      name: 'Sarah Chen',
      role: 'CEO & Co-Founder',
      bio: 'Environmental scientist turned tech entrepreneur with 10+ years in sustainability consulting.',
      avatar: '👩‍💼',
      color: 'from-purple-500 to-pink-600',
      social: { linkedin: '#', twitter: '#', email: 'sarah@greentrack.com' }
    },
    {
      name: 'Marcus Rodriguez',
      role: 'CTO & Co-Founder',
      bio: 'Former Google engineer passionate about using AI to solve climate challenges.',
      avatar: '👨‍💻',
      color: 'from-blue-500 to-cyan-600',
      social: { linkedin: '#', github: '#', email: 'marcus@greentrack.com' }
    },
    {
      name: 'Dr. Aisha Patel',
      role: 'Head of Climate Science',
      bio: 'Climate researcher with PhD from MIT, published 50+ papers on carbon accounting.',
      avatar: '👩‍🔬',
      color: 'from-green-500 to-emerald-600',
      social: { linkedin: '#', twitter: '#', email: 'aisha@greentrack.com' }
    },
    {
      name: 'James Wilson',
      role: 'Head of Product',
      bio: 'Product leader with experience at Tesla and Stripe, focused on user-centric design.',
      avatar: '👨‍🎨',
      color: 'from-orange-500 to-red-600',
      social: { linkedin: '#', twitter: '#', email: 'james@greentrack.com' }
    },
    {
      name: 'Elena Kowalski',
      role: 'Head of Engineering',
      bio: 'Full-stack engineer and former Microsoft architect, expert in scalable systems.',
      avatar: '👩‍💻',
      color: 'from-indigo-500 to-purple-600',
      social: { linkedin: '#', github: '#', email: 'elena@greentrack.com' }
    },
    {
      name: 'David Kim',
      role: 'Head of Data Science',
      bio: 'AI researcher specializing in environmental modeling and predictive analytics.',
      avatar: '👨‍🔬',
      color: 'from-teal-500 to-blue-600',
      social: { linkedin: '#', github: '#', email: 'david@greentrack.com' }
    }
  ];

  const values = [
    {
      icon: '🌍',
      title: 'Planet First',
      description: 'Every decision we make considers environmental impact first'
    },
    {
      icon: '🤝',
      title: 'Inclusive Innovation',
      description: 'Building technology that works for everyone, everywhere'
    },
    {
      icon: '📊',
      title: 'Data-Driven',
      description: 'Scientific rigor and transparency in everything we do'
    },
    {
      icon: '🚀',
      title: 'Bold Action',
      description: 'Taking ambitious steps to accelerate climate solutions'
    }
  ];

  const stats = [
    { value: '50+', label: 'Team Members', icon: '👥' },
    { value: '15+', label: 'Countries', icon: '🌍' },
    { value: '8', label: 'Offices', icon: '🏢' },
    { value: '24/7', label: 'Global Support', icon: '⏰' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 180, 360],
              scale: [0.5, 1, 0.5],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{
              duration: 10 + Math.random() * 5,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeInOut"
            }}
          >
            {['👥', '🌍', '💚', '🚀', '⭐'][Math.floor(Math.random() * 5)]}
          </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Users className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-6">
            Meet Our Team
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            We're a diverse group of passionate individuals united by our mission to make sustainability accessible to everyone on Earth.
          </p>
        </motion.div>

        {/* Team Stats */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-4xl mb-3">{stat.icon}</div>
                <div className="text-3xl font-bold text-white mb-2">{stat.value}</div>
                <div className="text-gray-300 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Leadership Team */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-4xl font-bold text-center text-white mb-12"
            variants={itemVariants}
          >
            Leadership Team
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <motion.div
                key={member.name}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20 text-center group"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -10 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <motion.div
                  className={`inline-block p-6 bg-gradient-to-r ${member.color} rounded-full text-6xl mb-6 group-hover:scale-110 transition-transform duration-300`}
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, delay: index * 0.5 }}
                >
                  {member.avatar}
                </motion.div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {member.name}
                </h3>
                <div className={`inline-block px-4 py-2 bg-gradient-to-r ${member.color} bg-opacity-20 rounded-full border border-white/20 mb-4`}>
                  <span className="text-white font-medium text-sm">{member.role}</span>
                </div>
                <p className="text-gray-300 leading-relaxed mb-6">
                  {member.bio}
                </p>
                <div className="flex justify-center space-x-4">
                  {member.social.linkedin && (
                    <motion.a
                      href={member.social.linkedin}
                      className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Linkedin className="h-5 w-5 text-blue-400" />
                    </motion.a>
                  )}
                  {member.social.twitter && (
                    <motion.a
                      href={member.social.twitter}
                      className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Twitter className="h-5 w-5 text-cyan-400" />
                    </motion.a>
                  )}
                  {member.social.github && (
                    <motion.a
                      href={member.social.github}
                      className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Github className="h-5 w-5 text-gray-400" />
                    </motion.a>
                  )}
                  <motion.a
                    href={`mailto:${member.social.email}`}
                    className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Mail className="h-5 w-5 text-green-400" />
                  </motion.a>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Our Values */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-4xl font-bold text-center text-white mb-12"
            variants={itemVariants}
          >
            Our Values
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-6xl mb-4">{value.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Join Our Team CTA */}
        <motion.div
          className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            🚀
          </motion.div>
          <h2 className="text-3xl font-bold mb-4">Join Our Mission</h2>
          <p className="text-xl mb-6 opacity-90">
            We're always looking for passionate individuals who want to make a difference in the fight against climate change.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.a
              href="/careers"
              className="inline-flex items-center space-x-2 bg-white text-emerald-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>View Open Positions</span>
            </motion.a>
            <motion.a
              href="/contact"
              className="inline-flex items-center space-x-2 bg-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/30 transition-colors border border-white/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Get in Touch</span>
            </motion.a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TeamPage;
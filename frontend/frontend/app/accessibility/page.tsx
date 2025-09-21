'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Eye, 
  Ear, 
  Hand, 
  Brain, 
  Heart, 
  Users,
  CheckCircle,
  Settings,
  Monitor,
  Keyboard,
  Mouse,
  Volume2,
  Type,
  Palette,
  Zap,
  Globe,
  Shield
} from 'lucide-react';

const AccessibilityPage = () => {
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

  const accessibilityFeatures = [
    {
      icon: Eye,
      title: 'Visual Accessibility',
      description: 'Comprehensive support for users with visual impairments and low vision',
      color: 'from-blue-500 to-cyan-600',
      features: [
        'High contrast mode with customizable color schemes',
        'Scalable text up to 200% without horizontal scrolling',
        'Screen reader compatibility (NVDA, JAWS, VoiceOver)',
        'Alternative text for all images and graphics',
        'Focus indicators for keyboard navigation',
        'Color-blind friendly design with pattern alternatives'
      ]
    },
    {
      icon: Ear,
      title: 'Auditory Accessibility',
      description: 'Audio alternatives and hearing assistance features',
      color: 'from-green-500 to-emerald-600',
      features: [
        'Closed captions for all video content',
        'Visual alerts and notifications',
        'Audio descriptions for complex visuals',
        'Adjustable audio playback speeds',
        'Sign language interpretation videos',
        'Text alternatives for audio content'
      ]
    },
    {
      icon: Hand,
      title: 'Motor Accessibility',
      description: 'Support for users with motor disabilities and mobility limitations',
      color: 'from-purple-500 to-pink-600',
      features: [
        'Full keyboard navigation support',
        'Voice control compatibility',
        'Adjustable click targets (minimum 44px)',
        'Drag and drop alternatives',
        'Customizable interaction timeouts',
        'Switch navigation support'
      ]
    },
    {
      icon: Brain,
      title: 'Cognitive Accessibility',
      description: 'Features to assist users with cognitive and learning differences',
      color: 'from-orange-500 to-red-600',
      features: [
        'Clear and simple language throughout',
        'Consistent navigation and layout',
        'Progress indicators for multi-step processes',
        'Error prevention and clear error messages',
        'Reading assistance and text-to-speech',
        'Distraction-free reading mode'
      ]
    }
  ];

  const wcagCompliance = [
    {
      level: 'WCAG 2.1 AA',
      status: 'Compliant',
      description: 'Meets international accessibility standards',
      color: 'text-green-400',
      icon: '✅'
    },
    {
      level: 'Section 508',
      status: 'Compliant',
      description: 'US federal accessibility requirements',
      color: 'text-green-400',
      icon: '🇺🇸'
    },
    {
      level: 'ADA Compliant',
      status: 'Compliant',
      description: 'Americans with Disabilities Act compliance',
      color: 'text-green-400',
      icon: '⚖️'
    },
    {
      level: 'EN 301 549',
      status: 'Compliant',
      description: 'European accessibility standard',
      color: 'text-green-400',
      icon: '🇪🇺'
    }
  ];

  const assistiveTech = [
    {
      name: 'Screen Readers',
      description: 'NVDA, JAWS, VoiceOver, TalkBack',
      compatibility: '100%',
      icon: '📖'
    },
    {
      name: 'Voice Control',
      description: 'Dragon NaturallySpeaking, Voice Control',
      compatibility: '95%',
      icon: '🎤'
    },
    {
      name: 'Switch Navigation',
      description: 'Single-switch, dual-switch devices',
      compatibility: '90%',
      icon: '🔘'
    },
    {
      name: 'Eye Tracking',
      description: 'Tobii, EyeGaze systems',
      compatibility: '85%',
      icon: '👁️'
    },
    {
      name: 'Magnification',
      description: 'ZoomText, MAGic, built-in magnifiers',
      compatibility: '100%',
      icon: '🔍'
    },
    {
      name: 'Alternative Keyboards',
      description: 'On-screen keyboards, adaptive keyboards',
      compatibility: '95%',
      icon: '⌨️'
    }
  ];

  const customizationOptions = [
    {
      icon: Palette,
      title: 'Color & Contrast',
      options: ['High contrast themes', 'Dark mode', 'Custom color schemes', 'Reduced motion']
    },
    {
      icon: Type,
      title: 'Typography',
      options: ['Font size adjustment', 'Font family selection', 'Line spacing control', 'Letter spacing']
    },
    {
      icon: Volume2,
      title: 'Audio Settings',
      options: ['Volume controls', 'Audio descriptions', 'Sound notifications', 'Speech rate adjustment']
    },
    {
      icon: Keyboard,
      title: 'Navigation',
      options: ['Keyboard shortcuts', 'Tab order customization', 'Focus indicators', 'Skip links']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-20"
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
            {['♿', '👁️', '👂', '🤝', '🧠', '❤️'][Math.floor(Math.random() * 6)]}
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
            className="inline-block p-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Heart className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent mb-6">
            Accessibility
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            GreenTrack is committed to providing an inclusive experience for all users. We believe sustainability should be accessible to everyone, regardless of ability.
          </p>
          <motion.div 
            className="mt-6 inline-flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-400/30"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <CheckCircle className="h-5 w-5 text-green-400" />
            <span className="text-green-300 font-medium">WCAG 2.1 AA Compliant</span>
          </motion.div>
        </motion.div>

        {/* Accessibility Features */}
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
            Accessibility Features
          </motion.h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {accessibilityFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20 group"
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className={`inline-block p-4 rounded-xl bg-gradient-to-r ${feature.color} text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-300 leading-relaxed mb-6">
                    {feature.description}
                  </p>
                  <div className="space-y-3">
                    {feature.features.map((item, idx) => (
                      <div key={idx} className="flex items-start space-x-3 text-sm text-gray-400">
                        <CheckCircle className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span className="leading-relaxed">{item}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* WCAG Compliance */}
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
            Standards Compliance
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {wcagCompliance.map((standard, index) => (
              <motion.div
                key={standard.level}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center group"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {standard.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {standard.level}
                </h3>
                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-green-500/20 border border-green-400/30 mb-3`}>
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 font-medium text-sm">{standard.status}</span>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {standard.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Assistive Technology Compatibility */}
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
            Assistive Technology Support
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assistiveTech.map((tech, index) => (
              <motion.div
                key={tech.name}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -3 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="text-4xl">{tech.icon}</div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-400">{tech.compatibility}</div>
                    <div className="text-xs text-gray-400">Compatible</div>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {tech.name}
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {tech.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Customization Options */}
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
            Customization Options
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {customizationOptions.map((option, index) => {
              const Icon = option.icon;
              return (
                <motion.div
                  key={option.title}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 group"
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="inline-block p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-4">
                    {option.title}
                  </h3>
                  <div className="space-y-2">
                    {option.options.map((item, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-sm text-gray-400">
                        <Settings className="h-3 w-3 text-purple-400" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Accessibility Statement */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20">
            <div className="flex items-start space-x-4">
              <Shield className="h-8 w-8 text-blue-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-2xl font-bold text-white mb-4">
                  Our Accessibility Commitment
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-300">
                  <div>
                    <h4 className="font-semibold mb-2 text-white">Continuous Improvement</h4>
                    <p className="text-sm leading-relaxed">
                      We regularly audit our platform and work with accessibility experts to identify and address barriers. Our development process includes accessibility testing at every stage.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2 text-white">User Feedback</h4>
                    <p className="text-sm leading-relaxed">
                      We actively seek feedback from users with disabilities to understand their needs and improve our platform. Your input helps us create a better experience for everyone.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2 text-white">Training & Awareness</h4>
                    <p className="text-sm leading-relaxed">
                      Our team receives regular training on accessibility best practices and inclusive design principles to ensure we're building with accessibility in mind from the start.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2 text-white">Third-Party Testing</h4>
                    <p className="text-sm leading-relaxed">
                      We work with independent accessibility auditors and users with disabilities to test our platform and validate our compliance with accessibility standards.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contact for Accessibility */}
        <motion.div
          className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            🤝
          </motion.div>
          <h2 className="text-3xl font-bold mb-4">Need Accessibility Support?</h2>
          <p className="text-xl mb-6 opacity-90">
            If you encounter any accessibility barriers or need assistance using our platform, we're here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.a
              href="mailto:accessibility@greentrack.com"
              className="inline-flex items-center space-x-2 bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>accessibility@greentrack.com</span>
            </motion.a>
            <motion.a
              href="/contact"
              className="inline-flex items-center space-x-2 bg-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/30 transition-colors border border-white/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Contact Support</span>
            </motion.a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AccessibilityPage;
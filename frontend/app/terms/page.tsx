'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Scale, Users, Shield, AlertTriangle, CheckCircle, Gavel, BookOpen } from 'lucide-react';

const TermsOfServicePage = () => {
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

  const sections = [
    {
      id: 'acceptance',
      title: 'Acceptance of Terms',
      icon: CheckCircle,
      content: `By accessing and using GreenTrack, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.`
    },
    {
      id: 'description',
      title: 'Service Description',
      icon: BookOpen,
      content: `GreenTrack is a comprehensive carbon footprint tracking platform that helps individuals and organizations measure, monitor, and reduce their environmental impact. Our services include carbon footprint calculations, sustainability recommendations, progress tracking, and community features.`
    },
    {
      id: 'user-accounts',
      title: 'User Accounts',
      icon: Users,
      content: `To access certain features of our service, you must create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.`
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable Use Policy',
      icon: Shield,
      content: `You agree to use GreenTrack only for lawful purposes and in accordance with these Terms. You may not use our service to transmit harmful, offensive, or illegal content, interfere with other users' experience, or attempt to gain unauthorized access to our systems.`
    },
    {
      id: 'data-accuracy',
      title: 'Data Accuracy & Calculations',
      icon: Scale,
      content: `While we strive to provide accurate carbon footprint calculations based on scientific methodologies and current emission factors, the results are estimates. You acknowledge that actual emissions may vary and that our calculations should be used as guidance rather than absolute measurements.`
    },
    {
      id: 'intellectual-property',
      title: 'Intellectual Property',
      icon: FileText,
      content: `All content, features, and functionality of GreenTrack are owned by us and are protected by copyright, trademark, and other intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written permission.`
    },
    {
      id: 'limitation-liability',
      title: 'Limitation of Liability',
      icon: AlertTriangle,
      content: `GreenTrack shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service. Our total liability shall not exceed the amount paid by you for the service in the twelve months preceding the claim.`
    },
    {
      id: 'termination',
      title: 'Termination',
      icon: Gavel,
      content: `We reserve the right to terminate or suspend your account and access to the service at our sole discretion, without notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties, or for any other reason.`
    }
  ];

  const keyPoints = [
    {
      title: 'Free to Use',
      description: 'Basic carbon tracking features are free for all users',
      icon: '🆓'
    },
    {
      title: 'Data Ownership',
      description: 'You retain ownership of your environmental data',
      icon: '📊'
    },
    {
      title: 'Privacy First',
      description: 'Your personal information is protected and never sold',
      icon: '🔒'
    },
    {
      title: 'Community Guidelines',
      description: 'Respectful interaction is required in all community features',
      icon: '🤝'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-slate-900/20 dark:to-gray-800">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -40, 0],
              rotate: [0, 180, 360],
              scale: [0.5, 1.2, 0.5],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{
              duration: 12 + Math.random() * 6,
              repeat: Infinity,
              delay: i * 1.2,
              ease: "easeInOut"
            }}
          >
            {['⚖️', '📋', '🛡️', '📜', '✅'][Math.floor(Math.random() * 5)]}
          </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-slate-600 to-blue-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <FileText className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-slate-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-6">
            Terms of Service
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
            These terms govern your use of GreenTrack and outline our mutual rights and responsibilities.
          </p>
          <motion.div 
            className="mt-6 inline-flex items-center space-x-2 bg-blue-100 dark:bg-blue-900/30 px-4 py-2 rounded-full"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <CheckCircle className="h-5 w-5 text-blue-600" />
            <span className="text-blue-700 dark:text-blue-400 font-medium">Effective: December 15, 2024</span>
          </motion.div>
        </motion.div>

        {/* Key Points */}
        <motion.div
          className="mb-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-8"
            variants={itemVariants}
          >
            Key Points
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {keyPoints.map((point, index) => (
              <motion.div
                key={point.title}
                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-4xl mb-4">{point.icon}</div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                  {point.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {point.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Terms Sections */}
        <motion.div
          className="space-y-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {sections.map((section, index) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.id}
                className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20"
                variants={itemVariants}
                id={section.id}
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 p-3 bg-gradient-to-r from-slate-500 to-blue-600 rounded-xl text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                      {index + 1}. {section.title}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">
                      {section.content}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Additional Terms */}
        <motion.div
          className="mt-16 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-8 border border-amber-200 dark:border-amber-700/30"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="flex items-start space-x-4">
            <AlertTriangle className="h-8 w-8 text-amber-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-2xl font-bold text-amber-800 dark:text-amber-400 mb-4">
                Important Additional Terms
              </h3>
              <div className="space-y-4 text-amber-700 dark:text-amber-300">
                <div>
                  <h4 className="font-semibold mb-2">Changes to Terms</h4>
                  <p className="text-sm leading-relaxed">
                    We reserve the right to modify these terms at any time. We will notify users of significant changes via email or platform notifications. Continued use of the service after changes constitutes acceptance of the new terms.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Governing Law</h4>
                  <p className="text-sm leading-relaxed">
                    These terms are governed by and construed in accordance with the laws of the jurisdiction where GreenTrack is headquartered, without regard to conflict of law principles.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Severability</h4>
                  <p className="text-sm leading-relaxed">
                    If any provision of these terms is found to be unenforceable, the remaining provisions will remain in full force and effect.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contact Section */}
        <motion.div
          className="mt-16 bg-gradient-to-r from-slate-600 to-blue-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            📞
          </motion.div>
          <h2 className="text-3xl font-bold mb-4">Questions About These Terms?</h2>
          <p className="text-xl mb-6 opacity-90">
            Our legal team is here to help clarify any questions you may have.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.a
              href="mailto:legal@greentrack.com"
              className="inline-flex items-center space-x-2 bg-white text-slate-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>legal@greentrack.com</span>
            </motion.a>
            <motion.a
              href="/contact"
              className="inline-flex items-center space-x-2 bg-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/30 transition-colors border border-white/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Contact Form</span>
            </motion.a>
          </div>
        </motion.div>

        {/* Quick Links */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">Related Documents</p>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { name: 'Privacy Policy', href: '/privacy' },
              { name: 'Cookie Policy', href: '/cookies' },
              { name: 'Security', href: '/security' },
              { name: 'Contact Us', href: '/contact' }
            ].map((link) => (
              <motion.a
                key={link.name}
                href={link.href}
                className="inline-flex items-center space-x-2 bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-white dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-600"
                whileHover={{ scale: 1.05 }}
              >
                <span>{link.name}</span>
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfServicePage;
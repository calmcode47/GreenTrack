'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, Eye, Database, UserCheck, AlertTriangle, CheckCircle, Globe } from 'lucide-react';

const PrivacyPolicyPage = () => {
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
      id: 'information-collection',
      title: 'Information We Collect',
      icon: Database,
      content: [
        {
          subtitle: 'Personal Information',
          items: [
            'Email address and name when you create an account',
            'Profile information you choose to provide',
            'Communication preferences and settings'
          ]
        },
        {
          subtitle: 'Environmental Data',
          items: [
            'Carbon footprint calculations and activity data',
            'Transportation, energy, and lifestyle choices',
            'Goal setting and achievement progress'
          ]
        },
        {
          subtitle: 'Technical Information',
          items: [
            'Device information and browser type',
            'IP address and general location data',
            'Usage patterns and feature interactions'
          ]
        }
      ]
    },
    {
      id: 'data-usage',
      title: 'How We Use Your Data',
      icon: UserCheck,
      content: [
        {
          subtitle: 'Core Services',
          items: [
            'Calculate and track your carbon footprint',
            'Provide personalized sustainability recommendations',
            'Generate progress reports and insights'
          ]
        },
        {
          subtitle: 'Platform Improvement',
          items: [
            'Analyze usage patterns to enhance user experience',
            'Develop new features and improve existing ones',
            'Ensure platform security and prevent fraud'
          ]
        },
        {
          subtitle: 'Communication',
          items: [
            'Send important account and service updates',
            'Share sustainability tips and educational content',
            'Respond to your questions and support requests'
          ]
        }
      ]
    },
    {
      id: 'data-sharing',
      title: 'Data Sharing & Disclosure',
      icon: Globe,
      content: [
        {
          subtitle: 'We Never Sell Your Data',
          items: [
            'Your personal information is never sold to third parties',
            'Environmental data remains private and secure',
            'We maintain strict data protection standards'
          ]
        },
        {
          subtitle: 'Limited Sharing Scenarios',
          items: [
            'Aggregated, anonymized data for research purposes',
            'Service providers who help us operate the platform',
            'Legal compliance when required by law'
          ]
        },
        {
          subtitle: 'Community Features',
          items: [
            'Public achievements and badges (if you opt-in)',
            'Anonymized community impact statistics',
            'Leaderboards and challenges (with your consent)'
          ]
        }
      ]
    },
    {
      id: 'data-security',
      title: 'Data Security & Protection',
      icon: Lock,
      content: [
        {
          subtitle: 'Technical Safeguards',
          items: [
            'End-to-end encryption for sensitive data',
            'Secure HTTPS connections for all communications',
            'Regular security audits and vulnerability assessments'
          ]
        },
        {
          subtitle: 'Access Controls',
          items: [
            'Multi-factor authentication for admin access',
            'Role-based permissions for team members',
            'Regular access reviews and updates'
          ]
        },
        {
          subtitle: 'Data Storage',
          items: [
            'Secure cloud infrastructure with enterprise-grade protection',
            'Regular backups with encryption at rest',
            'Geographic data residency compliance'
          ]
        }
      ]
    },
    {
      id: 'user-rights',
      title: 'Your Rights & Controls',
      icon: Shield,
      content: [
        {
          subtitle: 'Data Access & Portability',
          items: [
            'Request a copy of all your personal data',
            'Export your environmental tracking history',
            'Download your account information and settings'
          ]
        },
        {
          subtitle: 'Data Correction & Deletion',
          items: [
            'Update or correct your personal information',
            'Delete specific data points or entire account',
            'Request data anonymization for research purposes'
          ]
        },
        {
          subtitle: 'Privacy Controls',
          items: [
            'Manage communication preferences and notifications',
            'Control visibility of your achievements and progress',
            'Opt-out of data analysis for platform improvements'
          ]
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 dark:from-gray-900 dark:via-blue-900/20 dark:to-gray-800">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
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
            {['🔒', '🛡️', '👁️', '🔐', '✅'][Math.floor(Math.random() * 5)]}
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
            className="inline-block p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Shield className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-6">
            Privacy Policy
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Your privacy is fundamental to our mission. Learn how we protect your data while helping you create positive environmental impact.
          </p>
          <motion.div 
            className="mt-6 inline-flex items-center space-x-2 bg-green-100 dark:bg-green-900/30 px-4 py-2 rounded-full"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="text-green-700 dark:text-green-400 font-medium">Last updated: December 15, 2024</span>
          </motion.div>
        </motion.div>

        {/* Key Principles */}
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
            Our Privacy Principles
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Lock,
                title: 'Data Minimization',
                description: 'We only collect data that\'s essential for providing our services and improving your experience.',
                color: 'from-blue-500 to-cyan-600'
              },
              {
                icon: Eye,
                title: 'Transparency',
                description: 'We\'re clear about what data we collect, how we use it, and who we share it with.',
                color: 'from-purple-500 to-pink-600'
              },
              {
                icon: UserCheck,
                title: 'User Control',
                description: 'You have full control over your data with easy access, correction, and deletion options.',
                color: 'from-green-500 to-emerald-600'
              }
            ].map((principle, index) => {
              const Icon = principle.icon;
              return (
                <motion.div
                  key={principle.title}
                  className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className={`inline-block p-3 rounded-xl bg-gradient-to-r ${principle.color} text-white mb-4`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-3">
                    {principle.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {principle.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Detailed Sections */}
        <motion.div
          className="space-y-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {sections.map((section, sectionIndex) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={section.id}
                className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20"
                variants={itemVariants}
                id={section.id}
              >
                <div className="flex items-center space-x-4 mb-6">
                  <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                    {section.title}
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {section.content.map((subsection, index) => (
                    <motion.div
                      key={subsection.subtitle}
                      className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: sectionIndex * 0.1 + index * 0.1 }}
                    >
                      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                        {subsection.subtitle}
                      </h3>
                      <ul className="space-y-3">
                        {subsection.items.map((item, itemIndex) => (
                          <motion.li
                            key={itemIndex}
                            className="flex items-start space-x-3 text-gray-600 dark:text-gray-400"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: sectionIndex * 0.1 + index * 0.1 + itemIndex * 0.05 }}
                          >
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-sm leading-relaxed">{item}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Contact Section */}
        <motion.div
          className="mt-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            📧
          </motion.div>
          <h2 className="text-3xl font-bold mb-4">Questions About Your Privacy?</h2>
          <p className="text-xl mb-6 opacity-90">
            We're here to help. Contact our privacy team for any questions or concerns.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.a
              href="mailto:privacy@greentrack.com"
              className="inline-flex items-center space-x-2 bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>privacy@greentrack.com</span>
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
          transition={{ delay: 0.8 }}
        >
          <p className="text-gray-600 dark:text-gray-400 mb-4">Related Documents</p>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { name: 'Terms of Service', href: '/terms' },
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

export default PrivacyPolicyPage;
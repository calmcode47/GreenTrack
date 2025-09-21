'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, Eye, Database, UserCheck, AlertTriangle, CheckCircle, Globe, Key, Server, Fingerprint, Zap } from 'lucide-react';

const SecurityPage = () => {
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

  const securityFeatures = [
    {
      icon: Lock,
      title: 'End-to-End Encryption',
      description: 'All data is encrypted using AES-256 encryption both in transit and at rest, ensuring your information remains completely secure.',
      color: 'from-blue-500 to-cyan-600',
      details: ['AES-256 encryption', 'TLS 1.3 protocol', 'Zero-knowledge architecture']
    },
    {
      icon: Shield,
      title: 'Multi-Factor Authentication',
      description: 'Protect your account with multiple layers of security including SMS, email, and authenticator app verification.',
      color: 'from-green-500 to-emerald-600',
      details: ['SMS verification', 'Email confirmation', 'TOTP authenticator support']
    },
    {
      icon: Server,
      title: 'Secure Infrastructure',
      description: 'Our servers are hosted in SOC 2 compliant data centers with 24/7 monitoring and advanced threat detection.',
      color: 'from-purple-500 to-pink-600',
      details: ['SOC 2 compliance', '24/7 monitoring', 'Advanced threat detection']
    },
    {
      icon: Key,
      title: 'Access Controls',
      description: 'Strict role-based access controls ensure only authorized personnel can access sensitive systems and data.',
      color: 'from-orange-500 to-red-600',
      details: ['Role-based access', 'Principle of least privilege', 'Regular access reviews']
    },
    {
      icon: Eye,
      title: 'Audit Logging',
      description: 'Comprehensive logging of all system activities with real-time monitoring and automated anomaly detection.',
      color: 'from-teal-500 to-blue-600',
      details: ['Complete audit trails', 'Real-time monitoring', 'Anomaly detection']
    },
    {
      icon: Fingerprint,
      title: 'Biometric Security',
      description: 'Optional biometric authentication for enhanced security using fingerprint and facial recognition technology.',
      color: 'from-indigo-500 to-purple-600',
      details: ['Fingerprint authentication', 'Facial recognition', 'Device-based security']
    }
  ];

  const certifications = [
    {
      name: 'SOC 2 Type II',
      description: 'Audited security controls and procedures',
      icon: '🛡️',
      status: 'Certified'
    },
    {
      name: 'ISO 27001',
      description: 'Information security management system',
      icon: '🔒',
      status: 'Certified'
    },
    {
      name: 'GDPR Compliant',
      description: 'European data protection regulation',
      icon: '🇪🇺',
      status: 'Compliant'
    },
    {
      name: 'CCPA Compliant',
      description: 'California consumer privacy act',
      icon: '🇺🇸',
      status: 'Compliant'
    }
  ];

  const securityPractices = [
    {
      title: 'Regular Security Audits',
      description: 'Third-party security assessments conducted quarterly',
      frequency: 'Quarterly'
    },
    {
      title: 'Penetration Testing',
      description: 'Comprehensive security testing by certified ethical hackers',
      frequency: 'Bi-annually'
    },
    {
      title: 'Vulnerability Scanning',
      description: 'Automated scanning for security vulnerabilities',
      frequency: 'Daily'
    },
    {
      title: 'Security Training',
      description: 'Regular security awareness training for all employees',
      frequency: 'Monthly'
    },
    {
      title: 'Incident Response',
      description: '24/7 security incident response team',
      frequency: 'Continuous'
    },
    {
      title: 'Data Backups',
      description: 'Encrypted backups with geographic redundancy',
      frequency: 'Real-time'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 dark:from-gray-900 dark:via-blue-900/20 dark:to-gray-800">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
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
            {['🔒', '🛡️', '🔐', '🔑', '👁️'][Math.floor(Math.random() * 5)]}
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
            className="inline-block p-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Shield className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent mb-6">
            Security & Trust
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Your data security is our top priority. Learn about the comprehensive measures we take to protect your information and maintain your trust.
          </p>
          <motion.div 
            className="mt-6 inline-flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-400/30"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <CheckCircle className="h-5 w-5 text-green-400" />
            <span className="text-green-300 font-medium">Bank-Level Security Standards</span>
          </motion.div>
        </motion.div>

        {/* Security Features */}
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
            Advanced Security Features
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {securityFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20 group"
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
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
                  <div className="space-y-2">
                    {feature.details.map((detail, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-sm text-gray-400">
                        <CheckCircle className="h-4 w-4 text-green-400" />
                        <span>{detail}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Certifications */}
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
            Certifications & Compliance
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {certifications.map((cert, index) => (
              <motion.div
                key={cert.name}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center group"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {cert.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {cert.name}
                </h3>
                <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                  {cert.description}
                </p>
                <div className="inline-flex items-center space-x-2 bg-green-500/20 px-3 py-1 rounded-full border border-green-400/30">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 font-medium text-sm">{cert.status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Security Practices */}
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
            Security Practices
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {securityPractices.map((practice, index) => (
              <motion.div
                key={practice.title}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -3 }}
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">
                    {practice.title}
                  </h3>
                  <div className="bg-blue-500/20 px-3 py-1 rounded-full border border-blue-400/30">
                    <span className="text-blue-300 font-medium text-xs">{practice.frequency}</span>
                  </div>
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {practice.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Security Incident Response */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-8 border border-red-400/30">
            <div className="flex items-start space-x-4">
              <AlertTriangle className="h-8 w-8 text-red-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-2xl font-bold text-red-300 mb-4">
                  Security Incident Response
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-red-200">
                  <div>
                    <h4 className="font-semibold mb-2">24/7 Monitoring</h4>
                    <p className="text-sm leading-relaxed">
                      Our security team monitors systems around the clock with automated threat detection and immediate response protocols.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Incident Response Plan</h4>
                    <p className="text-sm leading-relaxed">
                      Comprehensive incident response procedures ensure rapid containment, investigation, and resolution of any security issues.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">User Notification</h4>
                    <p className="text-sm leading-relaxed">
                      In the unlikely event of a security incident, affected users are notified immediately with clear guidance on protective actions.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Continuous Improvement</h4>
                    <p className="text-sm leading-relaxed">
                      Every incident is thoroughly analyzed to strengthen our security measures and prevent similar occurrences.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contact Security Team */}
        <motion.div
          className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            🔒
          </motion.div>
          <h2 className="text-3xl font-bold mb-4">Security Questions or Concerns?</h2>
          <p className="text-xl mb-6 opacity-90">
            Our security team is here to address any questions or concerns you may have about data protection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.a
              href="mailto:security@greentrack.com"
              className="inline-flex items-center space-x-2 bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>security@greentrack.com</span>
            </motion.a>
            <motion.a
              href="/contact"
              className="inline-flex items-center space-x-2 bg-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/30 transition-colors border border-white/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Contact Security Team</span>
            </motion.a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SecurityPage;
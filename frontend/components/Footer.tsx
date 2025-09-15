'use client';
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const AnimatedFooter = () => {
  const currentYear = new Date().getFullYear();

  const footerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const socialLinks = [
    { icon: '🐦', name: 'Twitter', href: '#', color: 'hover:text-blue-400' },
    { icon: '📘', name: 'Facebook', href: '#', color: 'hover:text-blue-600' },
    { icon: '📷', name: 'Instagram', href: '#', color: 'hover:text-pink-500' },
    { icon: '💼', name: 'LinkedIn', href: '#', color: 'hover:text-blue-700' },
    { icon: '📺', name: 'YouTube', href: '#', color: 'hover:text-red-600' },
    { icon: '🐙', name: 'GitHub', href: '#', color: 'hover:text-gray-600' },
  ];

  const quickLinks = [
    { name: 'About Us', href: '/learn-more' },
    { name: 'How It Works', href: '/learn-more#how-it-works' },
    { name: 'Carbon Calculator', href: '/data-input' },
    { name: 'Community', href: '/community-impact' },
    { name: 'Achievements', href: '/gamification' },
    { name: 'API Documentation', href: '/api-docs' },
  ];

  const supportLinks = [
    { name: 'Help Center', href: '/support' },
    { name: 'Contact Us', href: '/contact' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Security', href: '/security' },
    { name: 'Accessibility', href: '/accessibility' },
  ];

  const companyLinks = [
    { name: 'Our Mission', href: '/mission' },
    { name: 'Team', href: '/team' },
    { name: 'Careers', href: '/careers' },
    { name: 'Press Kit', href: '/press' },
    { name: 'Partner With Us', href: '/partners' },
    { name: 'Sustainability Report', href: '/sustainability' },
  ];

  return (
    <motion.footer 
      className="relative bg-gradient-to-br from-gray-900 via-green-900 to-blue-900 text-white overflow-hidden"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={footerVariants}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(34,197,94,0.2),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_75%,rgba(59,130,246,0.2),transparent_50%)]" />
      </div>
      
      {/* Floating Particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-green-400 rounded-full opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [-10, 10, -10],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="relative z-10">
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
            
            {/* Brand Section */}
            <motion.div variants={itemVariants} className="lg:col-span-2">
              <motion.div
                className="flex items-center gap-3 mb-6"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-4xl animate-float">🌱</div>
                <h3 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-blue-400">
                  GreenTrack
                </h3>
              </motion.div>
              
              <p className="text-lg text-gray-300 mb-8 leading-relaxed">
                Empowering individuals and businesses to measure, reduce, and offset their carbon footprint 
                through cutting-edge technology and community-driven action.
              </p>
              
              {/* Newsletter Signup */}
              <motion.div
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
                whileHover={{ scale: 1.02, boxShadow: "0 10px 40px rgba(34, 197, 94, 0.3)" }}
                transition={{ duration: 0.3 }}
              >
                <h4 className="text-xl font-semibold mb-3 text-green-400">Stay Updated 📧</h4>
                <p className="text-gray-300 mb-4 text-sm">
                  Get weekly sustainability tips and impact reports
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    placeholder="your@email.com"
                    className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 transition-all"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300"
                  >
                    Subscribe ✨
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>

            {/* Quick Links */}
            <motion.div variants={itemVariants}>
              <h4 className="text-xl font-bold mb-6 text-green-400">Quick Links</h4>
              <ul className="space-y-3">
                {quickLinks.map((link, index) => (
                  <motion.li
                    key={link.name}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    viewport={{ once: true }}
                  >
                    <Link 
                      href={link.href} 
                      className="text-gray-300 hover:text-green-400 transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <motion.span
                        className="w-2 h-2 bg-green-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        whileHover={{ scale: 1.2 }}
                      />
                      {link.name}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Support */}
            <motion.div variants={itemVariants}>
              <h4 className="text-xl font-bold mb-6 text-blue-400">Support</h4>
              <ul className="space-y-3">
                {supportLinks.map((link, index) => (
                  <motion.li
                    key={link.name}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    viewport={{ once: true }}
                  >
                    <Link 
                      href={link.href} 
                      className="text-gray-300 hover:text-blue-400 transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <motion.span
                        className="w-2 h-2 bg-blue-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        whileHover={{ scale: 1.2 }}
                      />
                      {link.name}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Company */}
            <motion.div variants={itemVariants}>
              <h4 className="text-xl font-bold mb-6 text-purple-400">Company</h4>
              <ul className="space-y-3">
                {companyLinks.map((link, index) => (
                  <motion.li
                    key={link.name}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    viewport={{ once: true }}
                  >
                    <Link 
                      href={link.href} 
                      className="text-gray-300 hover:text-purple-400 transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <motion.span
                        className="w-2 h-2 bg-purple-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        whileHover={{ scale: 1.2 }}
                      />
                      {link.name}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Social Media & Stats Section */}
          <motion.div
            variants={itemVariants}
            className="mt-16 pt-12 border-t border-white/10"
          >
            <div className="flex flex-col lg:flex-row justify-between items-center gap-8">
              
              {/* Social Media Links */}
              <div className="flex flex-col items-center lg:items-start">
                <h4 className="text-lg font-semibold mb-4 text-gray-300">Connect With Us 🌍</h4>
                <div className="flex gap-4 flex-wrap justify-center lg:justify-start">
                  {socialLinks.map((social, index) => (
                    <motion.a
                      key={social.name}
                      href={social.href}
                      className={`flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-gray-300 ${social.color} transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:scale-105`}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1, duration: 0.5 }}
                      viewport={{ once: true }}
                    >
                      <span className="text-xl">{social.icon}</span>
                      <span className="text-sm font-medium hidden sm:block">{social.name}</span>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Impact Stats */}
              <motion.div
                className="flex gap-8 text-center"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.2 }
                  }
                }}
              >
                {[
                  { value: '25K+', label: 'Users', icon: '👥' },
                  { value: '1.2M', label: 'kg CO₂ Saved', icon: '🌱' },
                  { value: '150+', label: 'Countries', icon: '🌍' },
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    className="text-center"
                  >
                    <div className="text-2xl mb-1">{stat.icon}</div>
                    <div className="text-2xl font-bold text-green-400">{stat.value}</div>
                    <div className="text-sm text-gray-400">{stat.label}</div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          variants={itemVariants}
          className="border-t border-white/10 bg-black/20 backdrop-blur-sm"
        >
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-4 text-gray-400 text-sm">
                <span>© {currentYear} GreenTrack. All rights reserved.</span>
                <span className="hidden md:block">•</span>
                <span className="flex items-center gap-1">
                  Made with 💚 for our planet
                </span>
              </div>
              
              <div className="flex items-center gap-6 text-sm">
                <motion.div
                  className="flex items-center gap-2 text-green-400"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span>Carbon Neutral Hosting</span>
                </motion.div>
                
                <motion.div
                  className="flex items-center gap-2 text-blue-400"
                  whileHover={{ scale: 1.05 }}
                >
                  <span>🔒</span>
                  <span>SSL Secured</span>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
};

export default AnimatedFooter;

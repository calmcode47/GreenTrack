'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import ProfileBackground from '@/components/ProfileBackground';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Save,
  Edit3,
  Check,
  X,
  Camera,
  Shield,
  Bell,
  Globe,
  Phone,
  MapPin,
  Calendar,
  Award,
  TrendingUp,
  Settings,
  LogOut
} from 'lucide-react';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    phone: '',
    location: '',
    bio: '',
    organization: user?.organization_name || '',
    website: '',
    avatarUrl: '',
    theme: 'system',
    socials: {
      twitter: '',
      linkedin: '',
      github: '',
      website: ''
    },
    connections: {
      google: false,
      github: false
    },
    notifications: {
      email: true,
      push: true,
      sms: false
    }
  });

  // Update form data when user changes
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.full_name || '',
        email: user.email || '',
        organization: user.organization_name || ''
      }));
    }
  }, [user]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNotificationChange = (type: string, value: boolean) => {
    setFormData(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [type]: value
      }
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setIsEditing(false);
      }, 2000);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    setIsSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
      }, 2000);
    } catch (error) {
      console.error('Error resetting password:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: TrendingUp },
    { id: 'personal', name: 'Personal Info', icon: User },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'preferences', name: 'Preferences', icon: Settings },
    { id: 'connections', name: 'Connections', icon: Globe }
  ];

  const stats = [
    { label: 'Carbon Saved', value: '2.4T', icon: TrendingUp, color: 'text-green-600' },
    { label: 'Achievements', value: '12', icon: Award, color: 'text-blue-600' },
    { label: 'Days Active', value: '45', icon: Calendar, color: 'text-purple-600' },
    { label: 'Rank', value: '#23', icon: TrendingUp, color: 'text-orange-600' }
  ];

  return (
    <ProtectedRoute>
      <div className="min-h-screen relative overflow-hidden profile-page">
        {/* Forest Animated Background */}
        <ProfileBackground />
        
        <main className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              
              {/* Header */}
              <motion.div
                className="text-center mb-12"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <motion.div
                  className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 shadow-2xl mb-6"
                  animate={{ 
                    rotate: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                    scale: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                  }}
                >
                  <User className="h-12 w-12 text-white" />
                </motion.div>
                
                <h1 className="text-4xl font-bold profile-heading mb-2">
                  Profile Settings
                </h1>
                <p className="profile-text-secondary text-lg">
                  Manage your account settings and preferences
                </p>
              </motion.div>

              {/* Stats Cards */}
              <motion.div
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <motion.div
                      key={stat.label}
                      className={`profile-card ${index % 3 === 0 ? 'profile-card-emerald' : index % 3 === 1 ? 'profile-card-blue' : 'profile-card-purple'} p-6 text-center`}
                      whileHover={{ scale: 1.05, y: -5 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                    >
                      <Icon className="h-8 w-8 mx-auto mb-2 text-white/90" />
                      <div className="text-2xl font-bold profile-stat-value">{stat.value}</div>
                      <div className="text-sm profile-stat-label">{stat.label}</div>
                    </motion.div>
                  );
                })}
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* Sidebar */}
                <motion.div
                  className="lg:col-span-1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  <div className="profile-card profile-card-emerald p-6">
                    <nav className="space-y-2">
                      {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                          <motion.button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                              activeTab === tab.id
                                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <Icon className="h-5 w-5" />
                            <span className="font-medium">{tab.name}</span>
                          </motion.button>
                        );
                      })}
                    </nav>
                  </div>
                </motion.div>

                {/* Main Content */}
                <motion.div
                  className="lg:col-span-3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <div className="profile-card profile-card-blue p-8">
                    
                    <AnimatePresence mode="wait">
                      {/* Overview Tab */}
                      {activeTab === 'overview' && (
                        <motion.div
                          key="overview"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Activity Timeline */}
                            <div>
                              <h2 className="text-2xl font-bold profile-heading mb-4">Recent Activity</h2>
                              <div className="space-y-4">
                                {[
                                  { title: 'Completed Daily Challenge', time: '2h ago', color: 'bg-emerald-500' },
                                  { title: 'Unlocked "Transport Master"', time: '1d ago', color: 'bg-blue-500' },
                                  { title: 'Updated profile information', time: '3d ago', color: 'bg-purple-500' },
                                ].map((item, i) => (
                                  <div key={i} className="flex items-start">
                                    <div className={`w-2 h-2 rounded-full mt-2 mr-3 ${item.color}`}></div>
                                    <div className="flex-1 p-4 rounded-xl bg-gray-50 border border-gray-100">
                                      <div className="font-semibold text-gray-900">{item.title}</div>
                                      <div className="text-sm text-gray-500">{item.time}</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Badges */}
                            <div>
                              <h2 className="text-2xl font-bold profile-heading mb-4">Badges</h2>
                              <div className="grid grid-cols-3 gap-4">
                                {[
                                  { label: 'Eco Starter', color: 'from-green-400 to-emerald-500' },
                                  { label: 'Waste Warrior', color: 'from-purple-400 to-pink-500' },
                                  { label: 'Transit Pro', color: 'from-blue-400 to-cyan-500' },
                                  { label: 'Energy Saver', color: 'from-yellow-400 to-orange-500' },
                                  { label: 'Community Ally', color: 'from-red-400 to-orange-500' },
                                  { label: 'Streak Hero', color: 'from-orange-400 to-red-500' },
                                ].map((b, i) => (
                                  <motion.div
                                    key={b.label}
                                    className={`p-4 rounded-2xl text-center bg-gradient-to-br ${b.color} text-white shadow-lg`}
                                    whileHover={{ scale: 1.05, rotate: 1 }}
                                  >
                                    <Award className="w-6 h-6 mx-auto mb-2" />
                                    <div className="text-sm font-semibold">{b.label}</div>
                                  </motion.div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                      {/* Personal Info Tab */}
                      {activeTab === 'personal' && (
                        <motion.div
                          key="personal"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold profile-heading">Personal Information</h2>
                            <motion.button
                              onClick={() => setIsEditing(!isEditing)}
                              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                                isEditing
                                  ? 'bg-green-500 text-white'
                                  : 'bg-blue-500 text-white hover:bg-blue-600'
                              }`}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              {isEditing ? <Check className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
                              <span>{isEditing ? 'Done' : 'Edit'}</span>
                            </motion.button>
                          </div>

                          <div className="space-y-6">
                            {/* Profile Picture */}
                            <div className="flex items-center space-x-6">
                              <div className="relative">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                                  {user?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                                </div>
                                <motion.button
                                  className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg"
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                >
                                  <Camera className="h-4 w-4" />
                                </motion.button>
                              </div>
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {user?.full_name || 'User Name'}
                                </h3>
                                <p className="text-gray-600">{user?.email}</p>
                              </div>
                            </div>

                            {/* Form Fields */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-sm font-medium profile-text-secondary mb-2">
                                  Full Name
                                </label>
                                <input
                                  type="text"
                                  value={formData.fullName}
                                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                                  disabled={!isEditing}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium profile-text-secondary mb-2">
                                  Email
                                </label>
                                <input
                                  type="email"
                                  value={formData.email}
                                  onChange={(e) => handleInputChange('email', e.target.value)}
                                  disabled={!isEditing}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium profile-text-secondary mb-2">
                                  Phone
                                </label>
                                <input
                                  type="tel"
                                  value={formData.phone}
                                  onChange={(e) => handleInputChange('phone', e.target.value)}
                                  disabled={!isEditing}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium profile-text-secondary mb-2">
                                  Location
                                </label>
                                <input
                                  type="text"
                                  value={formData.location}
                                  onChange={(e) => handleInputChange('location', e.target.value)}
                                  disabled={!isEditing}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                                />
                              </div>

                              <div className="md:col-span-2">
                                <label className="block text-sm font-medium profile-text-secondary mb-2">
                                  Bio
                                </label>
                                <textarea
                                  value={formData.bio}
                                  onChange={(e) => handleInputChange('bio', e.target.value)}
                                  disabled={!isEditing}
                                  rows={3}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                                />
                              </div>
                            </div>

                            {isEditing && (
                              <motion.div
                                className="flex justify-end space-x-4"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                              >
                                <button
                                  onClick={() => setIsEditing(false)}
                                  className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all"
                                >
                                  Cancel
                                </button>
                                <motion.button
                                  onClick={handleSave}
                                  disabled={isSaving}
                                  className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  {isSaving ? (
                                    <>
                                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                      <span>Saving...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Save className="h-4 w-4" />
                                      <span>Save Changes</span>
                                    </>
                                  )}
                                </motion.button>
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      )}

                      {/* Security Tab */}
                      {activeTab === 'security' && (
                        <motion.div
                          key="security"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <h2 className="text-2xl font-bold profile-heading mb-6">Security Settings</h2>
                          
                          <div className="space-y-6">
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                              <div className="flex items-center space-x-2 mb-2">
                                <Shield className="h-5 w-5 text-yellow-600" />
                                <h3 className="font-semibold text-yellow-800">Change Password</h3>
                              </div>
                              <p className="text-yellow-700 text-sm mb-4">
                                Update your password to keep your account secure.
                              </p>
                              
                              <div className="space-y-4">
                                <div>
                                  <label className="block text-sm font-medium profile-text-secondary mb-2">
                                    Current Password
                                  </label>
                                  <div className="relative">
                                    <input
                                      type={showPassword ? 'text' : 'password'}
                                      value={formData.currentPassword}
                                      onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setShowPassword(!showPassword)}
                                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                    </button>
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-sm font-medium profile-text-secondary mb-2">
                                    New Password
                                  </label>
                                  <input
                                    type="password"
                                    value={formData.newPassword}
                                    onChange={(e) => handleInputChange('newPassword', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  />
                                </div>

                                <div>
                                  <label className="block text-sm font-medium profile-text-secondary mb-2">
                                    Confirm New Password
                                  </label>
                                  <input
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  />
                                </div>

                                <motion.button
                                  onClick={handlePasswordReset}
                                  disabled={isSaving || !formData.currentPassword || !formData.newPassword || formData.newPassword !== formData.confirmPassword}
                                  className="w-full px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                >
                                  {isSaving ? (
                                    <>
                                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                      <span>Updating...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Lock className="h-4 w-4" />
                                      <span>Update Password</span>
                                    </>
                                  )}
                                </motion.button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* Notifications Tab */}
                      {activeTab === 'notifications' && (
                        <motion.div
                          key="notifications"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <h2 className="text-2xl font-bold profile-heading mb-6">Notification Preferences</h2>
                          
                          <div className="space-y-6">
                            {Object.entries(formData.notifications).map(([key, value]) => (
                              <div key={key} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                <div>
                                  <h3 className="font-medium text-gray-900 capitalize">
                                    {key === 'email' ? 'Email Notifications' : 
                                     key === 'push' ? 'Push Notifications' : 
                                     'SMS Notifications'}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    {key === 'email' ? 'Receive updates via email' : 
                                     key === 'push' ? 'Receive browser notifications' : 
                                     'Receive text message updates'}
                                  </p>
                                </div>
                                <motion.button
                                  onClick={() => handleNotificationChange(key, !value)}
                                  className={`relative w-12 h-6 rounded-full transition-colors ${
                                    value ? 'bg-blue-500' : 'bg-gray-300'
                                  }`}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  <motion.div
                                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-md"
                                    animate={{ x: value ? 24 : 4 }}
                                    transition={{ duration: 0.2 }}
                                  />
                                </motion.button>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {/* Preferences Tab */}
                      {activeTab === 'preferences' && (
                        <motion.div
                          key="preferences"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <h2 className="text-2xl font-bold profile-heading mb-6">Preferences</h2>
                          
                          <div className="space-y-6">
                            {/* Theme */}
                            <div>
                              <label className="block text-sm font-medium profile-text-secondary mb-2">Theme</label>
                              <div className="flex items-center gap-3">
                                {['light','dark','system'].map((t) => (
                                  <button
                                    key={t}
                                    onClick={() => handleInputChange('theme', t)}
                                    className={`px-4 py-2 rounded-xl border transition-all ${formData.theme === t ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 hover:bg-gray-50'}`}
                                  >
                                    {t.charAt(0).toUpperCase() + t.slice(1)}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label className="block text-sm font-medium profile-text-secondary mb-2">
                                Organization
                              </label>
                              <input
                                type="text"
                                value={formData.organization}
                                onChange={(e) => handleInputChange('organization', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium profile-text-secondary mb-2">
                                Website
                              </label>
                              <input
                                type="url"
                                value={formData.website}
                                onChange={(e) => handleInputChange('website', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                            </div>

                            {/* Social links */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-sm font-medium profile-text-secondary mb-2">Twitter</label>
                                <input
                                  type="url"
                                  value={formData.socials.twitter}
                                  onChange={(e) => setFormData(prev => ({ ...prev, socials: { ...prev.socials, twitter: e.target.value } }))}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="https://twitter.com/username"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium profile-text-secondary mb-2">LinkedIn</label>
                                <input
                                  type="url"
                                  value={formData.socials.linkedin}
                                  onChange={(e) => setFormData(prev => ({ ...prev, socials: { ...prev.socials, linkedin: e.target.value } }))}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="https://linkedin.com/in/username"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium profile-text-secondary mb-2">GitHub</label>
                                <input
                                  type="url"
                                  value={formData.socials.github}
                                  onChange={(e) => setFormData(prev => ({ ...prev, socials: { ...prev.socials, github: e.target.value } }))}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="https://github.com/username"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium profile-text-secondary mb-2">Personal Site</label>
                                <input
                                  type="url"
                                  value={formData.socials.website}
                                  onChange={(e) => setFormData(prev => ({ ...prev, socials: { ...prev.socials, website: e.target.value } }))}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  placeholder="https://your-site.com"
                                />
                              </div>
                            </div>

                            <div className="pt-6 border-t border-gray-200">
                              <motion.button
                                onClick={logout}
                                className="flex items-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                <LogOut className="h-4 w-4" />
                                <span>Sign Out</span>
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* Connections Tab */}
                      {activeTab === 'connections' && (
                        <motion.div
                          key="connections"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <h2 className="text-2xl font-bold profile-heading mb-6">Connected Accounts</h2>
                          <div className="space-y-4">
                            {[
                              { key: 'google', label: 'Google', desc: 'Use Google to sign in quickly and securely.' },
                              { key: 'github', label: 'GitHub', desc: 'Connect your GitHub to showcase projects.' }
                            ].map((c) => (
                              <div key={c.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                                <div>
                                  <div className="font-semibold text-gray-900">{c.label}</div>
                                  <div className="text-sm text-gray-600">{c.desc}</div>
                                </div>
                                <motion.button
                                  onClick={() => setFormData(prev => ({ ...prev, connections: { ...prev.connections, [c.key]: !prev.connections[c.key as 'google' | 'github'] } }))}
                                  className={`px-5 py-2 rounded-xl font-medium transition-all ${formData.connections[c.key as 'google' | 'github'] ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  {formData.connections[c.key as 'google' | 'github'] ? 'Disconnect' : 'Connect'}
                                </motion.button>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </div>
            </div>
          </main>

          {/* Success Message */}
          <AnimatePresence>
            {showSuccess && (
              <motion.div
                className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg z-50"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 100 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center space-x-2">
                  <Check className="h-5 w-5" />
                  <span>Changes saved successfully!</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
      </div>
    </ProtectedRoute>
  );
};

export default ProfilePage;

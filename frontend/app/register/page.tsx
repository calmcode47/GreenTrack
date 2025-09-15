'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, UserPlus, Sparkles, Shield, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import RegisterBackground from '@/components/RegisterBackground';

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);
  const router = useRouter();
  const { register } = useAuth();
  const { success, error: showError } = useToast();

  // Calculate password strength
  const calculatePasswordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 8) strength += 25;
    if (pwd.match(/[a-z]/)) strength += 25;
    if (pwd.match(/[A-Z]/)) strength += 25;
    if (pwd.match(/[0-9]/)) strength += 25;
    return strength;
  };

  // Handle password change with strength calculation
  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setPasswordStrength(calculatePasswordStrength(value));
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 25) return 'bg-red-500';
    if (passwordStrength < 50) return 'bg-orange-500';
    if (passwordStrength < 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength < 25) return 'Weak';
    if (passwordStrength < 50) return 'Fair';
    if (passwordStrength < 75) return 'Good';
    return 'Strong';
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    
    // Enhanced validation with animations
    if (!fullName.trim()) {
      setError("Please enter your full name");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    if (passwordStrength < 50) {
      setError("Password is too weak. Please use a stronger password.");
      return;
    }

    setIsLoading(true);
    setCurrentStep(2); // Move to loading step

    try {
      // Use the register method from AuthContext
      await register(email.trim(), password, fullName.trim());
      setCurrentStep(3); // Move to success step
      success('Registration successful! Signing you in and redirecting to dashboard...');
      
      // Clear form on success
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setFullName('');
    } catch (error) {
      console.error('Registration error:', error);
      setCurrentStep(1); // Return to form
      const errorMessage = error instanceof Error ? error.message : 'Registration failed. Please check your connection and try again.';
      
      if (errorMessage.includes('already registered') || errorMessage.includes('Email already registered')) {
        showError('This email is already registered. Please use a different email or try logging in.');
      } else {
        showError(errorMessage);
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  return (
    <>
      <RegisterBackground />
      <main className="flex flex-col items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          className="w-full max-w-lg space-y-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div 
            className="text-center relative"
            variants={itemVariants}
          >
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 shadow-lg mb-6"
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6 }}
            >
              <UserPlus className="h-10 w-10 text-white" />
            </motion.div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
              Join GreenTrack
            </h2>
            <p className="text-gray-600 mb-4">
              Create your account and start making a positive environmental impact
            </p>
            <motion.div 
              className="flex items-center justify-center space-x-2 text-sm text-gray-500"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <Shield className="h-4 w-4" />
              <span>Secure Registration</span>
              <Sparkles className="h-4 w-4" />
            </motion.div>
          </motion.div>

          {/* Progress Steps */}
          <motion.div 
            className="flex items-center justify-center space-x-4 mb-8"
            variants={itemVariants}
          >
            {[1, 2, 3].map((step) => (
              <motion.div
                key={step}
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  currentStep >= step 
                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                    : 'border-gray-300 text-gray-400'
                }`}
                animate={{
                  scale: currentStep === step ? 1.2 : 1,
                  backgroundColor: currentStep >= step ? '#10B981' : 'transparent'
                }}
                transition={{ duration: 0.3 }}
              >
                {currentStep > step ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <span className="text-sm font-semibold">{step}</span>
                )}
              </motion.div>
            ))}
          </motion.div>

          {/* Error Messages */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mb-6 p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 text-red-800 rounded-xl shadow-sm"
              >
                <div className="flex items-center space-x-2">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 0.5 }}
                  >
                    <XCircle className="h-5 w-5" />
                  </motion.div>
                  <span className="font-medium">{error}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Registration Form */}
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="form"
                className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
              >
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Full Name Field */}
                  <motion.div variants={itemVariants}>
                    <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <motion.div
                        className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
                        animate={{
                          color: focusedField === 'fullName' ? '#10B981' : '#6B7280'
                        }}
                      >
                        <User className="h-5 w-5" />
                      </motion.div>
                      <motion.input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        onFocus={() => setFocusedField('fullName')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-0 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                        placeholder="Enter your full name"
                        disabled={isLoading}
                        whileFocus={{ scale: 1.02 }}
                        transition={{ duration: 0.2 }}
                      />
                    </div>
                  </motion.div>

                  {/* Email Field */}
                  <motion.div variants={itemVariants}>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <motion.div
                        className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
                        animate={{
                          color: focusedField === 'email' ? '#10B981' : '#6B7280'
                        }}
                      >
                        <Mail className="h-5 w-5" />
                      </motion.div>
                      <motion.input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-0 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                        placeholder="Enter your email"
                        disabled={isLoading}
                        whileFocus={{ scale: 1.02 }}
                        transition={{ duration: 0.2 }}
                      />
                    </div>
                  </motion.div>

                  {/* Password Field */}
                  <motion.div variants={itemVariants}>
                    <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <motion.div
                        className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
                        animate={{
                          color: focusedField === 'password' ? '#10B981' : '#6B7280'
                        }}
                      >
                        <Lock className="h-5 w-5" />
                      </motion.div>
                      <motion.input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={password}
                        onChange={(e) => handlePasswordChange(e.target.value)}
                        onFocus={() => setFocusedField('password')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-0 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                        placeholder="Create a strong password"
                        disabled={isLoading}
                        whileFocus={{ scale: 1.02 }}
                        transition={{ duration: 0.2 }}
                      />
                      <motion.button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </motion.button>
                    </div>
                    
                    {/* Password Strength Indicator */}
                    {password && (
                      <motion.div 
                        className="mt-2"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <motion.div
                              className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${passwordStrength}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium ${
                            passwordStrength < 25 ? 'text-red-600' :
                            passwordStrength < 50 ? 'text-orange-600' :
                            passwordStrength < 75 ? 'text-yellow-600' :
                            'text-green-600'
                          }`}>
                            {getPasswordStrengthText()}
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Confirm Password Field */}
                  <motion.div variants={itemVariants}>
                    <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <motion.div
                        className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
                        animate={{
                          color: focusedField === 'confirmPassword' ? '#10B981' : '#6B7280'
                        }}
                      >
                        <Lock className="h-5 w-5" />
                      </motion.div>
                      <motion.input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        onFocus={() => setFocusedField('confirmPassword')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-0 transition-all duration-200 bg-white/50 backdrop-blur-sm"
                        placeholder="Confirm your password"
                        disabled={isLoading}
                        whileFocus={{ scale: 1.02 }}
                        transition={{ duration: 0.2 }}
                      />
                      <motion.button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </motion.button>
                    </div>
                    
                    {/* Password Match Indicator */}
                    {confirmPassword && (
                      <motion.div 
                        className="mt-2 flex items-center space-x-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        {password === confirmPassword ? (
                          <>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span className="text-xs text-green-600 font-medium">Passwords match</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-red-500" />
                            <span className="text-xs text-red-600 font-medium">Passwords don't match</span>
                          </>
                        )}
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Terms Agreement */}
                  <motion.div 
                    className="flex items-start space-x-3"
                    variants={itemVariants}
                  >
                    <input
                      id="terms"
                      name="terms"
                      type="checkbox"
                      required
                      className="h-5 w-5 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded mt-1"
                      disabled={isLoading}
                    />
                    <label htmlFor="terms" className="text-sm text-gray-700">
                      I agree to the{' '}
                      <Link href="#" className="text-emerald-600 hover:text-emerald-500 font-medium">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link href="#" className="text-emerald-600 hover:text-emerald-500 font-medium">
                        Privacy Policy
                      </Link>
                    </label>
                  </motion.div>

                  {/* Submit Button */}
                  <motion.div variants={itemVariants}>
                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      className="w-full relative bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3 px-6 rounded-xl font-semibold shadow-lg disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
                      whileHover={!isLoading ? { scale: 1.02 } : {}}
                      whileTap={!isLoading ? { scale: 0.98 } : {}}
                    >
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-700"
                        initial={{ x: '-100%' }}
                        whileHover={{ x: '0%' }}
                        transition={{ duration: 0.3 }}
                      />
                      
                      <div className="relative flex items-center justify-center space-x-2">
                        <span>Create Account</span>
                        <motion.div
                          animate={{ x: [0, 5, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <ArrowRight className="h-5 w-5" />
                        </motion.div>
                      </div>
                    </motion.button>
                  </motion.div>
                </form>

                {/* Sign In Link */}
                <motion.div 
                  className="mt-8 text-center"
                  variants={itemVariants}
                >
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-white text-gray-500">Already have an account?</span>
                    </div>
                  </div>
                  
                  <motion.div className="mt-4">
                    <Link href="/login">
                      <motion.span
                        className="inline-flex items-center space-x-2 text-emerald-600 hover:text-emerald-500 font-semibold cursor-pointer"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <span>Sign in instead</span>
                        <motion.div
                          animate={{ x: [0, 3, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <ArrowRight className="h-4 w-4" />
                        </motion.div>
                      </motion.span>
                    </Link>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}

            {/* Loading Step */}
            {currentStep === 2 && (
              <motion.div
                key="loading"
                className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl p-12 border border-white/20 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <motion.div
                  className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-500 rounded-full mx-auto mb-4"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Creating Your Account</h3>
                <p className="text-gray-600">Please wait while we set up your GreenTrack profile...</p>
              </motion.div>
            )}

            {/* Success Step */}
            {currentStep === 3 && (
              <motion.div
                key="success"
                className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl p-12 border border-white/20 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <motion.div
                  className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, type: "spring", bounce: 0.5 }}
                >
                  <CheckCircle className="h-10 w-10 text-white" />
                </motion.div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Welcome to GreenTrack!</h3>
                <p className="text-gray-600">Your account has been created successfully. Redirecting to dashboard...</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Trust Indicators */}
          <motion.div 
            className="text-center space-y-4"
            variants={itemVariants}
          >
            <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
              <motion.div 
                className="flex items-center space-x-1"
                whileHover={{ scale: 1.05 }}
              >
                <span>🔒</span>
                <span>256-bit SSL</span>
              </motion.div>
              <motion.div 
                className="flex items-center space-x-1"
                whileHover={{ scale: 1.05 }}
              >
                <span>🛡️</span>
                <span>GDPR Compliant</span>
              </motion.div>
              <motion.div 
                className="flex items-center space-x-1"
                whileHover={{ scale: 1.05 }}
              >
                <span>🌱</span>
                <span>Carbon Neutral</span>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </>
  );
}

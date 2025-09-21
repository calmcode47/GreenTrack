'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2, Shield, ArrowRight } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  fallback 
}) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Temporarily disable authentication for testing
    // if (!loading && !user) {
    //   // Redirect to login if not authenticated
    //   router.push('/login');
    // }
  }, [user, loading, router]);

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            className="w-16 h-16 mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Loader2 className="w-16 h-16 text-emerald-600" />
          </motion.div>
          <p className="text-gray-600 text-lg">Verifying authentication...</p>
        </motion.div>
      </div>
    );
  }

  // Temporarily bypass authentication for testing
  // Show access denied if not authenticated
  // if (!user) {
  //   return fallback || (
  //     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50">
  //       <motion.div
  //         className="text-center max-w-md mx-auto p-8"
  //         initial={{ opacity: 0, y: 20 }}
  //         animate={{ opacity: 1, y: 0 }}
  //         transition={{ duration: 0.5 }}
  //       >
  //         <motion.div
  //           className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center"
  //           whileHover={{ scale: 1.05 }}
  //           transition={{ type: "spring", stiffness: 400 }}
  //         >
  //           <Shield className="w-10 h-10 text-red-600" />
  //         </motion.div>
  //         
  //         <h1 className="text-3xl font-bold text-gray-900 mb-4">
  //           Access Required
  //         </h1>
  //         
  //         <p className="text-gray-600 mb-8 text-lg leading-relaxed">
  //           You need to sign up and log in to access this content. 
  //           Create your account to start tracking your carbon footprint and join our eco community.
  //         </p>
  //         
  //         <div className="space-y-4">
  //           <motion.button
  //             onClick={() => router.push('/register')}
  //             className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center space-x-2"
  //             whileHover={{ scale: 1.02, y: -2 }}
  //             whileTap={{ scale: 0.98 }}
  //           >
  //             <span>Create Account</span>
  //             <ArrowRight className="w-5 h-5" />
  //           </motion.button>
  //           
  //           <motion.button
  //             onClick={() => router.push('/login')}
  //             className="w-full bg-white text-emerald-600 py-4 px-6 rounded-xl font-semibold text-lg border-2 border-emerald-600 hover:bg-emerald-50 transition-all"
  //             whileHover={{ scale: 1.02, y: -2 }}
  //             whileTap={{ scale: 0.98 }}
  //           >
  //             Already have an account? Sign In
  //           </motion.button>
  //         </div>
  //         
  //         <div className="mt-8 p-4 bg-blue-50 rounded-lg">
  //           <h3 className="font-semibold text-blue-900 mb-2">Why sign up?</h3>
  //           <ul className="text-sm text-blue-800 space-y-1">
  //             <li>• Track your personal carbon footprint</li>
  //             <li>• Access detailed analytics and insights</li>
  //             <li>• Join the community and share achievements</li>
  //             <li>• Get personalized recommendations</li>
  //           </ul>
  //         </div>
  //       </motion.div>
  //     </div>
  //   );
  // }

  // User is authenticated, render children
  return <>{children}</>;
};

export default ProtectedRoute;
'use client';

import React from 'react';

const CommunityImpactPage = () => {
  return (
    <main className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-2 bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-2xl text-center">
        <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">Community Impact</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">See how our community is making a difference together!</p>
        <div className="mt-8 bg-gray-200 dark:bg-gray-700 h-48 flex items-center justify-center rounded-lg">
          <p className="text-gray-500 dark:text-gray-400">Aggregated community data and impact reports will go here</p>
        </div>
      </div>
    </main>
  );
};

export default CommunityImpactPage;

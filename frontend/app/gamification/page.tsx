'use client';

import React, { useState } from 'react';

const GamificationPage = () => {
  const [points, setPoints] = useState(1250);
  const [badges, setBadges] = useState([
    { id: 1, name: 'Eco Warrior', description: 'Achieved 1000+ points', earned: true, icon: '🌳' },
    { id: 2, name: 'Green Commuter', description: 'Cycled 100km', earned: true, icon: '🚴' },
    { id: 3, name: 'Plant-Based Pro', description: 'Maintained vegetarian diet for a month', earned: false, icon: '🥦' },
    { id: 4, name: 'Energy Saver', description: 'Reduced energy consumption by 20%', earned: false, icon: '💡' },
    { id: 5, name: 'Water Steward', description: 'Reduced water consumption by 20%', earned: false, icon: '💧' },
    { id: 6, name: 'Recycling Guru', description: 'Recycled 100kg of waste', earned: false, icon: '♻️' },
  ]);

  return (
    <main className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-2 bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-4xl text-center">
        <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">Gamification & Rewards</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-8">Earn badges and points for your eco-friendly choices!</p>

        <div className="mb-12">
          <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Your Points</h3>
          <p className="text-5xl font-bold text-yellow-500 dark:text-yellow-400">{points}</p>
        </div>

        <div className="mt-8">
          <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Your Badges</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {badges.map((badge) => (
              <div key={badge.id} className={`p-6 rounded-lg shadow-lg flex flex-col items-center ${badge.earned ? 'bg-green-100 dark:bg-green-700' : 'bg-gray-200 dark:bg-gray-700 opacity-60'}`}>
                <span className="text-5xl mb-4">{badge.icon}</span>
                <h4 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">{badge.name}</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{badge.description}</p>
                {!badge.earned && <p className="text-red-500 text-sm mt-2">Locked</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default GamificationPage;

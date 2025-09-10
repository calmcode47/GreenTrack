'use client';

import React, { useState } from 'react';

const DataInputPage = () => {
  const [travel, setTravel] = useState('');
  const [food, setFood] = useState('');
  const [energy, setEnergy] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log({
      travel, food, energy
    });
    // Here you would typically send this data to your backend
    alert('Data submitted! Check console for values.');
    setTravel('');
    setFood('');
    setEnergy('');
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-2 bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-2xl text-center">
        <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">Data Input</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">Enter details about your daily activities to track your carbon footprint.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6 text-left">
          <div>
            <label htmlFor="travel" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Travel (e.g., 10 km by car)</label>
            <input
              type="text"
              id="travel"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
              value={travel}
              onChange={(e) => setTravel(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="food" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Food (e.g., Vegetarian, Non-vegetarian)</label>
            <input
              type="text"
              id="food"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
              value={food}
              onChange={(e) => setFood(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="energy" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Energy (e.g., 4 kWh)</label>
            <input
              type="text"
              id="energy"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
              value={energy}
              onChange={(e) => setEnergy(e.target.value)}
              required
            />
          </div>
          <div className="text-center">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-full text-lg shadow-lg transform transition duration-300 hover:scale-105"
            >
              Submit Data
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default DataInputPage;

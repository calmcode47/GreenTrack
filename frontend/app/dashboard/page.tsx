'use client';

import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const DashboardPage = () => {
  // Placeholder data
  const dailyScore = 1.2;
  const weeklyTrend = 'up';
  const savedCO2 = 50;

  const data = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Carbon Footprint (kg CO₂)',
        data: [2.0, 1.8, 1.5, 1.7, 1.2, 1.0, 0.8],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
        text: 'Carbon Footprint Over Time',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-2 bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-2xl text-center">
        <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">Your Dashboard</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-green-50 dark:bg-green-900 p-4 rounded-lg shadow">
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Today's Carbon Score</h3>
            <p className="text-4xl font-bold text-green-600 dark:text-green-300">{dailyScore} kg CO₂</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg shadow">
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Weekly Trend</h3>
            <p className="text-4xl font-bold text-blue-600 dark:text-blue-300 capitalize">{weeklyTrend}</p>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg shadow">
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">CO₂ Saved</h3>
            <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-300">{savedCO2} kg</p>
          </div>
        </div>

        <div className="mt-8">
          <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Carbon Footprint Over Time</h3>
          <div className="bg-gray-200 dark:bg-gray-700 p-4 rounded-lg">
            <Line data={data} options={options} />
          </div>
        </div>
      </div>
    </main>
  );
};

export default DashboardPage;

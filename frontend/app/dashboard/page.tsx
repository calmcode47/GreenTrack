'use client';

import React, { useState, useEffect } from 'react';
import { Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const DashboardPage = () => {
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/history/?limit=10');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setHistoryData(data.history || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch history');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate metrics from real data
  const dailyScore = historyData.length > 0 ? historyData[0]?.total || 0 : 0;
  const weeklyTrend = historyData.length >= 2 ? 
    (historyData[0]?.total > historyData[1]?.total ? 'up' : 'down') : 'stable';
  const totalEntries = historyData.length;

  // Prepare chart data from history
  const chartLabels = historyData.slice(0, 7).reverse().map((_, index) => `Entry ${index + 1}`);
  const chartData = historyData.slice(0, 7).reverse().map(entry => entry.total || 0);

  const lineData = {
    labels: chartLabels.length > 0 ? chartLabels : ['No Data'],
    datasets: [
      {
        label: 'Carbon Footprint (kg CO₂)',
        data: chartData.length > 0 ? chartData : [0],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.3,
      },
    ],
  };

  // Pie chart data for latest entry breakdown
  const latestEntry = historyData[0];
  const pieData = latestEntry ? {
    labels: ['Car', 'Bus', 'Train', 'Flight', 'Electricity', 'Meat'],
    datasets: [
      {
        data: [
          latestEntry.car_km * 0.17,
          latestEntry.bus_km * 0.105,
          latestEntry.train_km * 0.035,
          latestEntry.flight_hrs * 90.0,
          latestEntry.electricity_kwh * 0.47,
          latestEntry.meat_kg * 27.0,
        ],
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
        ],
        borderWidth: 2,
      },
    ],
  } : null;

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

  if (isLoading) {
    return (
      <main className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-2 bg-gray-100 dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">Your Dashboard</h2>
          <p className="text-gray-600 dark:text-gray-400">Loading your data...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-2 bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md w-full max-w-2xl text-center">
        <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">Your Dashboard</h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            Error loading data: {error}
          </div>
        )}
        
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
            <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Total Entries</h3>
            <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-300">{totalEntries}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div>
            <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Carbon Footprint Over Time</h3>
            <div className="bg-gray-200 dark:bg-gray-700 p-4 rounded-lg">
              <Line data={lineData} options={options} />
            </div>
          </div>
          
          {pieData && (
            <div>
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Latest Entry Breakdown</h3>
              <div className="bg-gray-200 dark:bg-gray-700 p-4 rounded-lg">
                <Pie data={pieData} options={{ responsive: true, plugins: { legend: { position: 'bottom' as const } } }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default DashboardPage;

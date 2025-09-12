'use client';

import React, { useState, useEffect } from 'react';

const DataInputPage = () => {
  const [carKm, setCarKm] = useState('');
  const [busKm, setBusKm] = useState('');
  const [trainKm, setTrainKm] = useState('');
  const [flightHrs, setFlightHrs] = useState('');
  const [electricityKwh, setElectricityKwh] = useState('');
  const [meatKg, setMeatKg] = useState('');
  const [userId, setUserId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [error, setError] = useState('');
  
  // Get user ID from localStorage on component mount
  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      setUserId(storedUserId);
    }
  }, []);

  const exportToCSV = () => {
    if (!result) return;
    
    const csvData = [
      ['Category', 'Value', 'CO2 (kg)'],
      ['Car (km)', carKm || '0', result.breakdown.car],
      ['Bus (km)', busKm || '0', result.breakdown.bus],
      ['Train (km)', trainKm || '0', result.breakdown.train],
      ['Flight (hrs)', flightHrs || '0', result.breakdown.flight],
      ['Electricity (kWh)', electricityKwh || '0', result.breakdown.electricity],
      ['Meat (kg)', meatKg || '0', result.breakdown.meat],
      ['', '', ''],
      ['Total CO2', '', result.breakdown.total]
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `carbon-footprint-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    if (!result) return;
    
    // Simple PDF generation using window.print
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Carbon Footprint Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; color: #16a34a; margin-bottom: 30px; }
            .breakdown { margin: 20px 0; }
            .total { font-weight: bold; font-size: 18px; color: #16a34a; }
            .recommendations { margin-top: 30px; }
            .rec-item { margin: 10px 0; padding: 10px; border-left: 3px solid #3b82f6; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🌱 GreenBudget Carbon Footprint Report</h1>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
          </div>
          
          <div class="breakdown">
            <h2>Carbon Footprint Breakdown</h2>
            <p>Car Travel: ${result.breakdown.car} kg CO₂</p>
            <p>Bus Travel: ${result.breakdown.bus} kg CO₂</p>
            <p>Train Travel: ${result.breakdown.train} kg CO₂</p>
            <p>Flight Travel: ${result.breakdown.flight} kg CO₂</p>
            <p>Electricity: ${result.breakdown.electricity} kg CO₂</p>
            <p>Meat Consumption: ${result.breakdown.meat} kg CO₂</p>
            <p class="total">Total: ${result.breakdown.total} kg CO₂</p>
          </div>
          
          ${recommendations.length > 0 ? `
            <div class="recommendations">
              <h2>AI Recommendations</h2>
              ${recommendations.map(rec => `
                <div class="rec-item">
                  <h3>${rec.title}</h3>
                  <p>${rec.reason}</p>
                  <p><strong>Potential savings: ${rec.estimated_saving_kg} kg CO₂</strong></p>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      // Validate user ID
      if (!userId.trim()) {
        setError('Please enter a User ID to save your data');
        setIsLoading(false);
        return;
      }
      
      const payload = {
        car_km: parseFloat(carKm) || 0,
        bus_km: parseFloat(busKm) || 0,
        train_km: parseFloat(trainKm) || 0,
        flight_hrs: parseFloat(flightHrs) || 0,
        electricity_kwh: parseFloat(electricityKwh) || 0,
        meat_kg: parseFloat(meatKg) || 0,
        user_id: userId.trim(),
      };
      
      // Save user ID to localStorage for future use
      localStorage.setItem('userId', userId.trim());

      // Calculate footprint and save to backend
      const response = await fetch('http://localhost:8001/calculate_footprint/?save=true', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);

      // Get AI recommendations
      const recResponse = await fetch(`http://localhost:8001/recommendations/?car_km=${payload.car_km}&bus_km=${payload.bus_km}&train_km=${payload.train_km}&flight_hrs=${payload.flight_hrs}&electricity_kwh=${payload.electricity_kwh}&meat_kg=${payload.meat_kg}`);
      
      if (recResponse.ok) {
        const recData = await recResponse.json();
        setRecommendations(recData.recommendations || []);
      }
      
      // Clear form
      setCarKm('');
      setBusKm('');
      setTrainKm('');
      setFlightHrs('');
      setElectricityKwh('');
      setMeatKg('');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-2 px-4 sm:px-6 bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-4 sm:p-8 rounded-lg shadow-md w-full max-w-2xl text-center">
        <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-6">Data Input</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">Enter details about your daily activities to track your carbon footprint.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6 text-left">
          <div className="mb-6 max-w-md mx-auto">
            <label htmlFor="userId" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">User ID <span className="text-red-500">*</span></label>
            <div className="relative">
              <input
                type="text"
                id="userId"
                className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter your user ID"
                required
                autoComplete="username"
              />
              {userId && (
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg className="h-5 w-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">Required to save your data</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <div>
              <label htmlFor="carKm" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Car Travel (km)</label>
              <input
                type="number"
                id="carKm"
                step="0.1"
                min="0"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                value={carKm}
                onChange={(e) => setCarKm(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label htmlFor="busKm" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Bus Travel (km)</label>
              <input
                type="number"
                id="busKm"
                step="0.1"
                min="0"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                value={busKm}
                onChange={(e) => setBusKm(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label htmlFor="trainKm" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Train Travel (km)</label>
              <input
                type="number"
                id="trainKm"
                step="0.1"
                min="0"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                value={trainKm}
                onChange={(e) => setTrainKm(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label htmlFor="flightHrs" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Flight Hours</label>
              <input
                type="number"
                id="flightHrs"
                step="0.1"
                min="0"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                value={flightHrs}
                onChange={(e) => setFlightHrs(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label htmlFor="electricityKwh" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Electricity (kWh)</label>
              <input
                type="number"
                id="electricityKwh"
                step="0.1"
                min="0"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                value={electricityKwh}
                onChange={(e) => setElectricityKwh(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label htmlFor="meatKg" className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Red Meat (kg)</label>
              <input
                type="number"
                id="meatKg"
                step="0.1"
                min="0"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                value={meatKg}
                onChange={(e) => setMeatKg(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              Error: {error}
            </div>
          )}
          
          {result && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              <h3 className="font-bold mb-2">Carbon Footprint Calculated!</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                <div className="p-2 bg-green-50 rounded">Car: {result.breakdown.car} kg CO₂</div>
                <div className="p-2 bg-green-50 rounded">Bus: {result.breakdown.bus} kg CO₂</div>
                <div className="p-2 bg-green-50 rounded">Train: {result.breakdown.train} kg CO₂</div>
                <div className="p-2 bg-green-50 rounded">Flight: {result.breakdown.flight} kg CO₂</div>
                <div className="p-2 bg-green-50 rounded">Electricity: {result.breakdown.electricity} kg CO₂</div>
                <div className="p-2 bg-green-50 rounded">Meat: {result.breakdown.meat} kg CO₂</div>
              </div>
              <div className="font-bold mt-4 text-lg p-2 bg-green-200 rounded-lg inline-block px-4">Total: {result.breakdown.total} kg CO₂</div>
              <p className="text-sm mt-2">Data saved to your history for user: <span className="font-semibold">{userId}</span></p>
            </div>
          )}

          {recommendations.length > 0 && (
            <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
              <h3 className="font-bold mb-2">🤖 AI Recommendations</h3>
              <div className="space-y-3">
                {recommendations.map((rec, index) => (
                  <div key={index} className="bg-white p-3 sm:p-4 rounded shadow-sm hover:shadow-md transition-shadow duration-200">
                    <h4 className="font-semibold text-blue-800 text-sm sm:text-base">{rec.title}</h4>
                    <p className="text-xs sm:text-sm text-blue-600 mt-1">{rec.reason}</p>
                    <p className="text-xs text-green-600 mt-2 font-medium bg-green-50 p-1 sm:p-2 rounded inline-block">
                      💡 Potential savings: {rec.estimated_saving_kg} kg CO₂
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="text-center space-y-4 mt-8">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg transform transition duration-300 hover:scale-105 disabled:transform-none w-full sm:w-auto"
            >
              {isLoading ? 'Calculating...' : 'Calculate & Save'}
            </button>
            
            {result && (
              <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4 mt-4">
                <button
                  onClick={exportToCSV}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg shadow-md transform transition duration-300 hover:scale-105 w-full sm:w-auto"
                >
                  📊 Export CSV
                </button>
                <button
                  onClick={exportToPDF}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg shadow-md transform transition duration-300 hover:scale-105 w-full sm:w-auto"
                >
                  📄 Export PDF
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </main>
  );
};

export default DataInputPage;

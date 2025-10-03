'use client';

import { useState } from 'react';

const WindowsDebugger: React.FC = () => {
  const [testResults, setTestResults] = useState<any>(null);
  const [testing, setTesting] = useState(false);

  const testEndpoints = async () => {
    setTesting(true);
    const results: any = {};
    
    const apiUrls = [
      'http://localhost:8000',
      'http://127.0.0.1:8000',
      'http://0.0.0.0:8000'
    ];
    
    for (const url of apiUrls) {
      try {
        // Test basic connectivity
        const response = await fetch(`${url}/ping`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
          const data = await response.json();
          results[url] = { 
            status: 'success', 
            message: data.message,
            statusCode: response.status 
          };
        } else {
          results[url] = { 
            status: 'error', 
            message: `HTTP ${response.status}`,
            statusCode: response.status 
          };
        }
      } catch (error) {
        results[url] = { 
          status: 'error', 
          message: error instanceof Error ? error.message : 'Unknown error',
          statusCode: 0
        };
      }
    }
    
    setTestResults(results);
    setTesting(false);
  };

  const testCORS = async () => {
    setTesting(true);
    try {
      const url = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${url}/debug/network`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTestResults({ cors: { status: 'success', data } });
      } else {
        setTestResults({ cors: { status: 'error', message: `HTTP ${response.status}` } });
      }
    } catch (error) {
      setTestResults({ 
        cors: { 
          status: 'error', 
          message: error instanceof Error ? error.message : 'CORS test failed' 
        } 
      });
    }
    setTesting(false);
  };

  return (
    <div className="fixed bottom-2 left-2 sm:bottom-4 sm:left-4 bg-white dark:bg-gray-800 p-2 sm:p-3 rounded-lg shadow-lg border max-w-xs sm:max-w-sm z-50 text-[11px] sm:text-xs">
      <h3 className="text-sm font-bold mb-2 text-gray-800 dark:text-white">
        🔧 Windows Network Debugger
      </h3>
      
      <div className="space-y-2">
        <button
          onClick={testEndpoints}
          disabled={testing}
          className="w-full px-2 py-1 text-[11px] sm:text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {testing ? 'Testing...' : 'Test API Endpoints'}
        </button>
        
        <button
          onClick={testCORS}
          disabled={testing}
          className="w-full px-2 py-1 text-[11px] sm:text-xs bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {testing ? 'Testing...' : 'Test CORS & Network Info'}
        </button>
      </div>

      {testResults && (
        <div className="mt-3 text-xs">
          <div className="max-h-24 sm:max-h-32 overflow-y-auto space-y-1">
            {Object.entries(testResults).map(([key, result]: [string, any]) => (
              <div key={key} className="p-2 rounded bg-gray-50 dark:bg-gray-700">
                <div className="font-mono text-xs">
                  <span className="font-bold">{key}:</span>
                  <span className={`ml-2 ${result.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                    {result.status}
                  </span>
                </div>
                <div className="text-gray-600 dark:text-gray-300">
                  {result.message}
                </div>
                {result.data && (
                  <pre className="text-[10px] sm:text-xs mt-1 text-gray-500">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="mt-2 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
        Frontend: :3000, Backend: :8000. Check firewall if issues.
      </div>
    </div>
  );
};

export default WindowsDebugger;
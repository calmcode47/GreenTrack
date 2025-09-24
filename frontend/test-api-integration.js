// test-api-integration.js
// Script to test the API integration between frontend and backend

const API_BASE_URL = 'http://localhost:8000';

// Test functions
const testEndpoints = [
  {
    name: 'Health Check',
    endpoint: '/api/health',
    method: 'GET',
    requiresAuth: false
  },
  {
    name: 'Gamification Stats',
    endpoint: '/api/gamification/stats',
    method: 'GET', 
    requiresAuth: true
  },
  {
    name: 'Achievements',
    endpoint: '/api/gamification/achievements',
    method: 'GET',
    requiresAuth: true
  },
  {
    name: 'Footprint History',
    endpoint: '/api/footprint',
    method: 'GET',
    requiresAuth: true
  },
  {
    name: 'Carbon Intensity API (External)',
    endpoint: 'https://api.carbonintensity.org.uk/intensity',
    method: 'GET',
    requiresAuth: false,
    external: true
  }
];

async function testEndpoint(test) {
  try {
    const url = test.external ? test.endpoint : `${API_BASE_URL}${test.endpoint}`;
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (test.requiresAuth && !test.external) {
      // Fresh 24-hour test token for test@example.com
      headers['Authorization'] = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0QGV4YW1wbGUuY29tIiwiZXhwIjoxNzU4Nzc4MzM5fQ.vSjvZcRNvhx0vQJ-VPbjhHPkp47n58QUHQc6JxfLpxo';
    }

    console.log(`\n🧪 Testing ${test.name}...`);
    console.log(`   URL: ${url}`);
    
    const response = await fetch(url, {
      method: test.method,
      headers
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log(`   ✅ Success (${response.status})`);
      console.log(`   📋 Response structure:`, Object.keys(data));
      if (data.data) {
        console.log(`   📊 Data keys:`, Object.keys(data.data));
      }
    } else {
      console.log(`   ❌ Failed (${response.status}): ${data.detail || 'Unknown error'}`);
    }
    
    return { success: response.ok, status: response.status, data };
  } catch (error) {
    console.log(`   ❌ Network Error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log('🚀 Starting API Integration Tests\n');
  console.log('='.repeat(50));
  
  const results = [];
  
  for (const test of testEndpoints) {
    const result = await testEndpoint(test);
    results.push({ ...test, result });
    await new Promise(resolve => setTimeout(resolve, 100)); // Brief pause between tests
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('📊 Test Summary:');
  console.log('='.repeat(50));
  
  let passedTests = 0;
  let totalTests = results.length;
  
  results.forEach(({ name, result, requiresAuth }) => {
    const status = result.success ? '✅' : '❌';
    const auth = requiresAuth ? '🔒' : '🌐';
    console.log(`${status} ${auth} ${name}`);
    if (result.success) passedTests++;
  });
  
  console.log('\n📈 Results:');
  console.log(`   Passed: ${passedTests}/${totalTests}`);
  console.log(`   Success Rate: ${((passedTests/totalTests) * 100).toFixed(1)}%`);
  
  // Specific recommendations based on test results
  console.log('\n🔧 Recommendations:');
  
  const backendTests = results.filter(r => !r.external);
  const failedBackendTests = backendTests.filter(r => !r.result.success);
  
  if (failedBackendTests.length > 0) {
    console.log('   ⚠️  Backend Issues Detected:');
    failedBackendTests.forEach(test => {
      if (test.result.status === 401) {
        console.log(`      - ${test.name}: Authentication required. Implement proper login flow.`);
      } else if (test.result.error && test.result.error.includes('ECONNREFUSED')) {
        console.log(`      - ${test.name}: Backend server not running. Start with: uvicorn main:app --reload`);
      } else {
        console.log(`      - ${test.name}: ${test.result.error || 'Unknown issue'}`);
      }
    });
  }
  
  const externalTests = results.filter(r => r.external);
  const failedExternalTests = externalTests.filter(r => !r.result.success);
  
  if (failedExternalTests.length > 0) {
    console.log('   ⚠️  External API Issues:');
    failedExternalTests.forEach(test => {
      console.log(`      - ${test.name}: Check internet connection and API availability`);
    });
  }
  
  if (passedTests === totalTests) {
    console.log('   🎉 All tests passed! The integration looks good.');
  } else {
    console.log('   🔨 Some issues detected. See recommendations above.');
  }
}

// Run the tests
runTests().catch(console.error);
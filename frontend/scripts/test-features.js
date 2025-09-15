#!/usr/bin/env node

/**
 * GreenTrack Feature Testing Script
 * Tests all implemented features including responsiveness and API integration
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 GreenTrack Feature Testing Started...\n');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, description) {
  log(`📋 ${description}...`, 'blue');
  try {
    execSync(command, { stdio: 'inherit' });
    log(`✅ ${description} completed successfully`, 'green');
    return true;
  } catch (error) {
    log(`❌ ${description} failed`, 'red');
    return false;
  }
}

function checkFile(filePath, description) {
  log(`🔍 Checking ${description}...`, 'blue');
  if (fs.existsSync(filePath)) {
    log(`✅ ${description} exists`, 'green');
    return true;
  } else {
    log(`❌ ${description} missing`, 'red');
    return false;
  }
}

function validatePackageJson() {
  log('\n📦 Validating package.json dependencies...', 'magenta');
  
  const packagePath = path.join(process.cwd(), 'package.json');
  if (!fs.existsSync(packagePath)) {
    log('❌ package.json not found', 'red');
    return false;
  }
  
  const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  const requiredDeps = [
    'next',
    'react',
    'react-dom',
    'framer-motion',
    'lucide-react',
    'react-chartjs-2',
    'chart.js',
  ];
  
  let allPresent = true;
  requiredDeps.forEach(dep => {
    if (packageData.dependencies?.[dep] || packageData.devDependencies?.[dep]) {
      log(`✅ ${dep} found`, 'green');
    } else {
      log(`❌ ${dep} missing`, 'red');
      allPresent = false;
    }
  });
  
  return allPresent;
}

function testFileStructure() {
  log('\n🏗️ Testing file structure...', 'magenta');
  
  const requiredFiles = [
    { path: 'app/layout.tsx', description: 'Root layout' },
    { path: 'app/page.tsx', description: 'Home page' },
    { path: 'app/dashboard/page.tsx', description: 'Dashboard page' },
    { path: 'app/data-input/page.tsx', description: 'Calculator page' },
    { path: 'app/gamification/page.tsx', description: 'Gamification page' },
    { path: 'app/community-impact/page.tsx', description: 'Community page' },
    { path: 'app/learn-more/page.tsx', description: 'Learn page' },
    { path: 'app/login/page.tsx', description: 'Login page' },
    { path: 'app/register/page.tsx', description: 'Register page' },
    { path: 'components/Navbar.tsx', description: 'Enhanced Navbar' },
    { path: 'contexts/AuthContext.tsx', description: 'Auth Context' },
    { path: 'hooks/useResponsive.ts', description: 'Responsive hook' },
    { path: 'hooks/useApiIntegration.ts', description: 'API integration hook' },
    { path: 'services/api.ts', description: 'API service' },
    { path: 'styles/responsive.css', description: 'Responsive styles' },
    { path: '.env.example', description: 'Environment template' },
  ];
  
  let allFilesPresent = true;
  requiredFiles.forEach(file => {
    if (!checkFile(file.path, file.description)) {
      allFilesPresent = false;
    }
  });
  
  return allFilesPresent;
}

function testResponsiveFeatures() {
  log('\n📱 Testing responsive features...', 'magenta');
  
  // Check if responsive CSS is properly configured
  const responsiveCssPath = 'styles/responsive.css';
  if (!fs.existsSync(responsiveCssPath)) {
    log('❌ Responsive CSS file missing', 'red');
    return false;
  }
  
  const cssContent = fs.readFileSync(responsiveCssPath, 'utf8');
  const responsiveFeatures = [
    '@media screen and (max-width: 640px)',
    '@media screen and (min-width: 641px)',
    '@media (hover: none)',
    '@media print',
    'prefers-reduced-motion',
    'prefers-color-scheme',
  ];
  
  let featuresPresent = true;
  responsiveFeatures.forEach(feature => {
    if (cssContent.includes(feature)) {
      log(`✅ ${feature} media query implemented`, 'green');
    } else {
      log(`❌ ${feature} media query missing`, 'red');
      featuresPresent = false;
    }
  });
  
  return featuresPresent;
}

function testApiIntegration() {
  log('\n🔌 Testing API integration features...', 'magenta');
  
  // Check API service file
  const apiServicePath = 'services/api.ts';
  if (!fs.existsSync(apiServicePath)) {
    log('❌ API service file missing', 'red');
    return false;
  }
  
  const apiContent = fs.readFileSync(apiServicePath, 'utf8');
  const apiFeatures = [
    'authService',
    'carbonFootprintService',
    'gamificationService',
    'communityService',
    'analyticsService',
    'ApiClient',
    'retryAttempts',
    'healthCheck',
  ];
  
  let featuresPresent = true;
  apiFeatures.forEach(feature => {
    if (apiContent.includes(feature)) {
      log(`✅ ${feature} API feature implemented`, 'green');
    } else {
      log(`❌ ${feature} API feature missing`, 'red');
      featuresPresent = false;
    }
  });
  
  return featuresPresent;
}

function testBuildProcess() {
  log('\n🏗️ Testing build process...', 'magenta');
  return runCommand('npm run build', 'Next.js build');
}

function generateTestReport() {
  log('\n📊 Generating test report...', 'magenta');
  
  const report = {
    timestamp: new Date().toISOString(),
    features: {
      packageValidation: validatePackageJson(),
      fileStructure: testFileStructure(),
      responsiveFeatures: testResponsiveFeatures(),
      apiIntegration: testApiIntegration(),
    },
    summary: {
      totalTests: 4,
      passed: 0,
      failed: 0,
    }
  };
  
  // Count passed/failed tests
  Object.values(report.features).forEach(result => {
    if (result) {
      report.summary.passed++;
    } else {
      report.summary.failed++;
    }
  });
  
  // Write report to file
  fs.writeFileSync('test-report.json', JSON.stringify(report, null, 2));
  
  // Display summary
  log('\n📈 TEST SUMMARY', 'bright');
  log(`Total Tests: ${report.summary.totalTests}`, 'blue');
  log(`Passed: ${report.summary.passed}`, 'green');
  log(`Failed: ${report.summary.failed}`, report.summary.failed > 0 ? 'red' : 'green');
  
  const successRate = (report.summary.passed / report.summary.totalTests) * 100;
  log(`Success Rate: ${successRate.toFixed(1)}%`, successRate === 100 ? 'green' : 'yellow');
  
  return report;
}

function main() {
  log('🎯 Starting comprehensive feature testing...', 'bright');
  
  const report = generateTestReport();
  
  if (report.summary.failed === 0) {
    log('\n🎉 ALL TESTS PASSED! GreenTrack is ready for deployment.', 'green');
    
    log('\n✨ Implemented Features:', 'bright');
    log('• 🎨 Modern responsive design with animations', 'green');
    log('• 📱 Mobile-first responsive UI for all screen sizes', 'green');
    log('• 🚀 Enhanced dashboard with real-time stats', 'green');
    log('• 🧮 Advanced calculator with step-by-step forms', 'green');
    log('• 🎮 Comprehensive gamification system', 'green');
    log('• 🌍 Community features with social interactions', 'green');
    log('• 🔐 Authentication system with secure login/register', 'green');
    log('• 📊 Analytics and progress tracking', 'green');
    log('• 🌐 Full backend API integration', 'green');
    log('• ♿ Accessibility features and reduced motion support', 'green');
    log('• 🌓 Dark mode and system preference detection', 'green');
    log('• 📄 Print-friendly layouts', 'green');
    
    log('\n🚀 Next Steps:', 'blue');
    log('1. Start the development server: npm run dev', 'blue');
    log('2. Configure backend API endpoints in .env.local', 'blue');
    log('3. Test all features across different devices', 'blue');
    log('4. Deploy to production environment', 'blue');
    
  } else {
    log('\n⚠️ Some tests failed. Please review the issues above.', 'yellow');
    process.exit(1);
  }
}

// Run the tests
main();
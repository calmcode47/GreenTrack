#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 GreenTrack Performance Audit');
console.log('================================\n');

const buildDir = path.join(__dirname, '../.next');
const staticDir = path.join(buildDir, 'static');

// Check if build exists
if (!fs.existsSync(buildDir)) {
  console.error('❌ Build not found. Please run "npm run build" first.');
  process.exit(1);
}

// Function to get file size in KB
function getFileSize(filePath) {
  const stats = fs.statSync(filePath);
  return (stats.size / 1024).toFixed(2);
}

// Function to walk directory and get files
function walkDir(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      walkDir(filePath, fileList);
    } else {
      fileList.push(filePath);
    }
  });
  return fileList;
}

try {
  // Get build manifest
  const manifestPath = path.join(buildDir, 'build-manifest.json');
  let manifest = {};
  if (fs.existsSync(manifestPath)) {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  }

  // Analyze JavaScript bundles
  console.log('📦 JavaScript Bundle Analysis:');
  console.log('────────────────────────────────');

  const jsFiles = walkDir(staticDir).filter(file => 
    file.endsWith('.js') && !file.includes('.map')
  );

  let totalJSSize = 0;
  const bundleInfo = [];

  jsFiles.forEach(file => {
    const size = getFileSize(file);
    totalJSSize += parseFloat(size);
    const relativePath = path.relative(staticDir, file);
    bundleInfo.push({ path: relativePath, size: parseFloat(size) });
  });

  // Sort by size
  bundleInfo.sort((a, b) => b.size - a.size);

  bundleInfo.slice(0, 10).forEach((bundle, index) => {
    const emoji = index === 0 ? '🔥' : index < 3 ? '⚠️' : '📄';
    console.log(`${emoji} ${bundle.path}: ${bundle.size} KB`);
  });

  console.log(`\n📊 Total JavaScript: ${totalJSSize.toFixed(2)} KB`);

  // Performance recommendations
  console.log('\n🎯 Performance Recommendations:');
  console.log('─────────────────────────────────');

  if (totalJSSize > 1000) {
    console.log('❌ Large JavaScript bundle detected (>1MB)');
    console.log('   💡 Consider code splitting and lazy loading');
  } else if (totalJSSize > 500) {
    console.log('⚠️ JavaScript bundle is moderately large (>500KB)');
    console.log('   💡 Look for optimization opportunities');
  } else {
    console.log('✅ JavaScript bundle size is reasonable');
  }

  // Check for duplicate dependencies
  console.log('\n🔍 Bundle Analysis:');
  console.log('──────────────────');

  const largestBundles = bundleInfo.filter(bundle => bundle.size > 100);
  if (largestBundles.length > 0) {
    console.log('🔥 Large bundles (>100KB):');
    largestBundles.forEach(bundle => {
      console.log(`   - ${bundle.path}: ${bundle.size} KB`);
    });
  }

  // CSS Analysis
  const cssFiles = walkDir(staticDir).filter(file => file.endsWith('.css'));
  let totalCSSSize = 0;

  cssFiles.forEach(file => {
    totalCSSSize += parseFloat(getFileSize(file));
  });

  console.log(`\n🎨 Total CSS: ${totalCSSSize.toFixed(2)} KB`);

  if (totalCSSSize > 100) {
    console.log('⚠️ CSS bundle is large (>100KB)');
    console.log('   💡 Consider CSS purging and optimization');
  } else {
    console.log('✅ CSS size is reasonable');
  }

  // Performance score calculation
  let score = 100;
  if (totalJSSize > 1000) score -= 30;
  else if (totalJSSize > 500) score -= 15;
  else if (totalJSSize > 250) score -= 5;

  if (totalCSSSize > 150) score -= 15;
  else if (totalCSSSize > 100) score -= 10;
  else if (totalCSSSize > 50) score -= 5;

  if (bundleInfo.length > 20) score -= 10;

  console.log('\n🏆 Performance Score:', score + '/100');
  
  const getGrade = (score) => {
    if (score >= 90) return { grade: 'A+', emoji: '🏆', color: 'green' };
    if (score >= 80) return { grade: 'A', emoji: '🥇', color: 'green' };
    if (score >= 70) return { grade: 'B', emoji: '🥈', color: 'yellow' };
    if (score >= 60) return { grade: 'C', emoji: '🥉', color: 'orange' };
    return { grade: 'D', emoji: '⚠️', color: 'red' };
  };

  const result = getGrade(score);
  console.log(`${result.emoji} Grade: ${result.grade}`);

  // Optimization suggestions
  console.log('\n💡 Optimization Suggestions:');
  console.log('───────────────────────────────');

  const suggestions = [
    '• Use dynamic imports for heavy components',
    '• Implement code splitting at route level',
    '• Enable tree shaking for unused code',
    '• Use React.memo for expensive components',
    '• Optimize images with Next.js Image component',
    '• Consider using a CDN for static assets',
    '• Enable gzip/brotli compression',
    '• Use service workers for caching',
  ];

  if (score < 80) {
    console.log('Priority recommendations:');
    suggestions.slice(0, 4).forEach(suggestion => console.log(suggestion));
  } else {
    console.log('Additional optimizations:');
    suggestions.slice(4).forEach(suggestion => console.log(suggestion));
  }

  console.log('\n🔧 Commands to improve performance:');
  console.log('─────────────────────────────────');
  console.log('npm run bundle-analyzer  # Analyze bundle composition');
  console.log('npm run perf:optimize    # Run full optimization pipeline');
  console.log('npm run analyze          # Generate bundle analysis report');

  console.log('\n✨ Audit completed successfully!');

} catch (error) {
  console.error('❌ Error during performance audit:', error.message);
  process.exit(1);
}
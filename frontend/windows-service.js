// GreenTrack Windows Service Configuration
// This allows GreenTrack to run as a Windows service

const Service = require('node-windows').Service;
const path = require('path');

// Create a new service object
const svc = new Service({
  name: 'GreenTrack Service',
  description: 'GreenTrack Eco-friendly Lifestyle & Carbon Footprint Tracker',
  script: path.join(__dirname, 'frontend', 'server.js'),
  nodeOptions: [
    '--harmony',
    '--max_old_space_size=4096'
  ],
  env: [
    {
      name: "NODE_ENV",
      value: "production"
    },
    {
      name: "NEXT_PUBLIC_PLATFORM",
      value: "windows"
    },
    {
      name: "NEXT_PUBLIC_WINDOWS_OPTIMIZATION",
      value: "true"
    }
  ],
  workingDirectory: path.join(__dirname, 'frontend'),
  allowServiceLogon: true
});

// Listen for events
svc.on('install', function() {
  console.log('GreenTrack service installed successfully!');
  svc.start();
});

svc.on('start', function() {
  console.log('GreenTrack service started successfully!');
});

// Check command line arguments
const args = process.argv.slice(2);

if (args.includes('--install')) {
  svc.install();
} else if (args.includes('--uninstall')) {
  svc.uninstall();
} else {
  console.log('Usage: node windows-service.js --install|--uninstall');
}
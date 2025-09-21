#!/bin/bash
# setup-network.sh
# Configure GreenTrack for network access from other devices

echo "🌐 Setting up GreenTrack for network access..."
echo ""

# Get the current IP address
IP_ADDRESS=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)

if [ -z "$IP_ADDRESS" ]; then
    echo "❌ Could not detect IP address automatically"
    echo "Please run: ifconfig | grep 'inet '"
    echo "And manually set your IP address in the configuration files"
    exit 1
fi

echo "🔍 Detected IP address: $IP_ADDRESS"

# Copy network environment file
echo "📝 Setting up network environment..."
cp frontend/.env.network frontend/.env.local

# Update the IP address in the network config
sed -i '' "s/10\.184\.35\.141/$IP_ADDRESS/g" frontend/.env.local

echo "✅ Network configuration updated!"
echo ""
echo "📱 Local Access:"
echo "- Frontend: http://localhost:3000"
echo "- Backend: http://localhost:8000"
echo ""
echo "🌐 Network Access (from other devices):"
echo "- Frontend: http://$IP_ADDRESS:3000"
echo "- Backend: http://$IP_ADDRESS:8000"
echo ""
echo "🚀 Now run: ./start_all.sh"
echo ""
echo "💡 To revert to local-only access, run:"
echo "   cp frontend/.env.example frontend/.env.local"
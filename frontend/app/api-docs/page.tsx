'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Code, 
  Book, 
  Zap, 
  Key, 
  Globe, 
  Database,
  ArrowRight,
  Copy,
  CheckCircle,
  ExternalLink,
  Play,
  Terminal,
  Layers,
  Shield,
  BarChart3,
  Users,
  Rocket
} from 'lucide-react';

const APIDocsPage = () => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState('calculate');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const features = [
    {
      icon: Zap,
      title: 'Real-time Calculations',
      description: 'Get instant carbon footprint calculations with our high-performance API',
      color: 'from-yellow-500 to-orange-600'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with 99.9% uptime guarantee',
      color: 'from-blue-500 to-cyan-600'
    },
    {
      icon: Globe,
      title: 'Global Coverage',
      description: 'Localized emission factors for 195+ countries worldwide',
      color: 'from-green-500 to-emerald-600'
    },
    {
      icon: BarChart3,
      title: 'Rich Analytics',
      description: 'Comprehensive data insights and trend analysis',
      color: 'from-purple-500 to-pink-600'
    }
  ];

  const endpoints = [
    {
      id: 'calculate',
      method: 'POST',
      path: '/api/v1/calculate',
      title: 'Calculate Carbon Footprint',
      description: 'Calculate carbon emissions based on activity data',
      example: `{
  "transport": {
    "car_km": 100,
    "bus_km": 50,
    "train_km": 200,
    "flight_hours": 2
  },
  "energy": {
    "electricity_kwh": 300,
    "heating_units": 150
  },
  "lifestyle": {
    "meat_kg": 2.5,
    "waste_kg": 8
  }
}`,
      response: `{
  "total_emissions": 156.7,
  "breakdown": {
    "transport": 89.2,
    "energy": 45.8,
    "lifestyle": 21.7
  },
  "recommendations": [
    {
      "category": "transport",
      "suggestion": "Consider using public transport",
      "potential_saving": 25.4
    }
  ]
}`
    },
    {
      id: 'recommendations',
      method: 'GET',
      path: '/api/v1/recommendations',
      title: 'Get AI Recommendations',
      description: 'Receive personalized sustainability recommendations',
      example: `GET /api/v1/recommendations?user_id=123&category=transport`,
      response: `{
  "recommendations": [
    {
      "id": "rec_001",
      "title": "Switch to Electric Vehicle",
      "description": "Reduce transport emissions by 70%",
      "impact": 45.2,
      "difficulty": "medium",
      "cost_estimate": "$25,000"
    }
  ]
}`
    },
    {
      id: 'trends',
      method: 'GET',
      path: '/api/v1/trends',
      title: 'Emission Trends',
      description: 'Get historical emission data and trends',
      example: `GET /api/v1/trends?user_id=123&period=monthly&months=12`,
      response: `{
  "period": "monthly",
  "data": [
    {
      "month": "2024-01",
      "total": 145.2,
      "transport": 82.1,
      "energy": 41.3,
      "lifestyle": 21.8
    }
  ],
  "trend": "decreasing",
  "improvement": 12.5
}`
    },
    {
      id: 'factors',
      method: 'GET',
      path: '/api/v1/emission-factors',
      title: 'Emission Factors',
      description: 'Get current emission factors by country/region',
      example: `GET /api/v1/emission-factors?country=US&category=electricity`,
      response: `{
  "country": "US",
  "factors": {
    "electricity": 0.47,
    "gasoline": 2.31,
    "natural_gas": 0.18,
    "beef": 60.0
  },
  "last_updated": "2024-01-15T10:30:00Z"
}`
    }
  ];

  const quickStart = `# Install the GreenTrack SDK
npm install @greentrack/api-client

# Initialize the client
import { GreenTrackAPI } from '@greentrack/api-client';

const client = new GreenTrackAPI({
  apiKey: 'your-api-key',
  environment: 'production' // or 'sandbox'
});

# Calculate carbon footprint
const result = await client.calculate({
  transport: { car_km: 100 },
  energy: { electricity_kwh: 300 },
  lifestyle: { meat_kg: 2.5 }
});

console.log(\`Total emissions: \${result.total_emissions} kg CO2\`);`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 180, 360],
              scale: [0.5, 1, 0.5],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{
              duration: 10 + Math.random() * 5,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeInOut"
            }}
          >
            {['⚡', '🔧', '📊', '🌐', '🔑'][Math.floor(Math.random() * 5)]}
          </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Code className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">
            API Documentation
          </h1>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Integrate GreenTrack's powerful carbon calculation engine into your applications with our comprehensive REST API.
          </p>
          <motion.div 
            className="mt-6 inline-flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-400/30"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Rocket className="h-5 w-5 text-green-400" />
            <span className="text-green-300 font-medium">v2.1.0 - Latest Version</span>
          </motion.div>
        </motion.div>

        {/* Features */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-4xl font-bold text-center text-white mb-12"
            variants={itemVariants}
          >
            API Features
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center group"
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className={`inline-block p-4 rounded-xl bg-gradient-to-r ${feature.color} text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Start */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20">
            <div className="flex items-center space-x-3 mb-6">
              <Terminal className="h-8 w-8 text-green-400" />
              <h2 className="text-3xl font-bold text-white">Quick Start</h2>
            </div>
            <div className="relative">
              <pre className="bg-gray-900/50 rounded-xl p-6 text-green-400 text-sm overflow-x-auto border border-gray-700">
                <code>{quickStart}</code>
              </pre>
              <motion.button
                onClick={() => copyToClipboard(quickStart, 'quickstart')}
                className="absolute top-4 right-4 p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {copiedCode === 'quickstart' ? (
                  <CheckCircle className="h-5 w-5 text-green-400" />
                ) : (
                  <Copy className="h-5 w-5 text-gray-400" />
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* API Endpoints */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-4xl font-bold text-center text-white mb-12"
            variants={itemVariants}
          >
            API Endpoints
          </motion.h2>
          
          {/* Endpoint Navigation */}
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {endpoints.map((endpoint) => (
              <motion.button
                key={endpoint.id}
                onClick={() => setSelectedEndpoint(endpoint.id)}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  selectedEndpoint === endpoint.id
                    ? 'bg-indigo-500 text-white shadow-lg'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className={`inline-block px-2 py-1 rounded text-xs font-bold mr-2 ${
                  endpoint.method === 'GET' ? 'bg-green-500' : 'bg-blue-500'
                }`}>
                  {endpoint.method}
                </span>
                {endpoint.title}
              </motion.button>
            ))}
          </div>

          {/* Selected Endpoint Details */}
          {endpoints.map((endpoint) => (
            selectedEndpoint === endpoint.id && (
              <motion.div
                key={endpoint.id}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center space-x-4 mb-6">
                  <span className={`px-3 py-1 rounded-lg text-sm font-bold ${
                    endpoint.method === 'GET' ? 'bg-green-500' : 'bg-blue-500'
                  } text-white`}>
                    {endpoint.method}
                  </span>
                  <code className="text-lg font-mono text-indigo-300">{endpoint.path}</code>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-2">{endpoint.title}</h3>
                <p className="text-gray-300 mb-6 leading-relaxed">{endpoint.description}</p>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Request Example */}
                  <div>
                    <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                      <Play className="h-5 w-5 mr-2 text-green-400" />
                      Request Example
                    </h4>
                    <div className="relative">
                      <pre className="bg-gray-900/50 rounded-xl p-4 text-green-400 text-sm overflow-x-auto border border-gray-700">
                        <code>{endpoint.example}</code>
                      </pre>
                      <motion.button
                        onClick={() => copyToClipboard(endpoint.example, `request-${endpoint.id}`)}
                        className="absolute top-2 right-2 p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {copiedCode === `request-${endpoint.id}` ? (
                          <CheckCircle className="h-4 w-4 text-green-400" />
                        ) : (
                          <Copy className="h-4 w-4 text-gray-400" />
                        )}
                      </motion.button>
                    </div>
                  </div>
                  
                  {/* Response Example */}
                  <div>
                    <h4 className="text-lg font-bold text-white mb-4 flex items-center">
                      <ArrowRight className="h-5 w-5 mr-2 text-blue-400" />
                      Response Example
                    </h4>
                    <div className="relative">
                      <pre className="bg-gray-900/50 rounded-xl p-4 text-blue-400 text-sm overflow-x-auto border border-gray-700">
                        <code>{endpoint.response}</code>
                      </pre>
                      <motion.button
                        onClick={() => copyToClipboard(endpoint.response, `response-${endpoint.id}`)}
                        className="absolute top-2 right-2 p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {copiedCode === `response-${endpoint.id}` ? (
                          <CheckCircle className="h-4 w-4 text-green-400" />
                        ) : (
                          <Copy className="h-4 w-4 text-gray-400" />
                        )}
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          ))}
        </motion.div>

        {/* Authentication */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20">
            <div className="flex items-center space-x-3 mb-6">
              <Key className="h-8 w-8 text-yellow-400" />
              <h2 className="text-3xl font-bold text-white">Authentication</h2>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed">
              All API requests require authentication using an API key. Include your API key in the request headers:
            </p>
            <div className="relative">
              <pre className="bg-gray-900/50 rounded-xl p-4 text-yellow-400 text-sm overflow-x-auto border border-gray-700">
                <code>{`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     -H "Content-Type: application/json" \\
     -X POST https://api.greentrack.com/v1/calculate \\
     -d '{"transport": {"car_km": 100}}'`}</code>
              </pre>
              <motion.button
                onClick={() => copyToClipboard(`curl -H "Authorization: Bearer YOUR_API_KEY" \\
     -H "Content-Type: application/json" \\
     -X POST https://api.greentrack.com/v1/calculate \\
     -d '{"transport": {"car_km": 100}}'`, 'auth')}
                className="absolute top-2 right-2 p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {copiedCode === 'auth' ? (
                  <CheckCircle className="h-4 w-4 text-green-400" />
                ) : (
                  <Copy className="h-4 w-4 text-gray-400" />
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Rate Limits & Support */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
          <motion.div
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center space-x-3 mb-6">
              <Layers className="h-8 w-8 text-purple-400" />
              <h3 className="text-2xl font-bold text-white">Rate Limits</h3>
            </div>
            <div className="space-y-4 text-gray-300">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span>Free Tier</span>
                <span className="font-bold text-white">1,000 requests/month</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span>Pro Tier</span>
                <span className="font-bold text-white">50,000 requests/month</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span>Enterprise</span>
                <span className="font-bold text-white">Unlimited</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center space-x-3 mb-6">
              <Users className="h-8 w-8 text-green-400" />
              <h3 className="text-2xl font-bold text-white">Developer Support</h3>
            </div>
            <div className="space-y-4">
              <motion.a
                href="/contact"
                className="block p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors group"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-gray-300 group-hover:text-white">Contact Support</span>
                  <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-white" />
                </div>
              </motion.a>
              <motion.a
                href="https://github.com/greentrack/api-examples"
                className="block p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors group"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-gray-300 group-hover:text-white">Code Examples</span>
                  <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-white" />
                </div>
              </motion.a>
              <motion.a
                href="https://status.greentrack.com"
                className="block p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors group"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-gray-300 group-hover:text-white">API Status</span>
                  <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-white" />
                </div>
              </motion.a>
            </div>
          </motion.div>
        </div>

        {/* Get Started CTA */}
        <motion.div
          className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            🚀
          </motion.div>
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-6 opacity-90">
            Get your API key and start building sustainable applications today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              className="bg-white text-indigo-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get API Key
            </motion.button>
            <motion.a
              href="/contact"
              className="bg-white/20 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/30 transition-colors border border-white/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Contact Sales
            </motion.a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default APIDocsPage;
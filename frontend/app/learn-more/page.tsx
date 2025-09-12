'use client';

import Link from "next/link";

export default function LearnMore() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-6xl md:text-7xl font-extrabold text-green-700 dark:text-green-400 mb-6 animate-bounce-in">
            About GreenTrack
          </h1>
          <p className="text-2xl md:text-3xl text-gray-700 dark:text-gray-300 mb-8 max-w-4xl mx-auto animate-slide-in-up delay-300">
            Empowering individuals to make a real difference in the fight against climate change
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4 bg-white dark:bg-gray-800">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-left">
              <h2 className="text-5xl font-bold text-green-700 dark:text-green-400 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                GreenTrack was born from the urgent need to democratize environmental awareness. 
                We believe that every individual has the power to contribute to global sustainability, 
                but many lack the tools and knowledge to measure their environmental impact.
              </p>
              <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                Our platform transforms complex environmental data into actionable insights, 
                making sustainability accessible, engaging, and rewarding for everyone.
              </p>
            </div>
            <div className="animate-fade-in-right">
              <div className="bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900 p-8 rounded-3xl shadow-2xl">
                <h3 className="text-3xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Why It Matters</h3>
                <ul className="space-y-4 text-gray-700 dark:text-gray-300">
                  <li className="flex items-center">
                    <span className="text-green-600 mr-3 text-2xl">🌍</span>
                    <span>Global emissions must be reduced by 45% by 2030</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-blue-600 mr-3 text-2xl">💡</span>
                    <span>Individual actions collectively create massive impact</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-600 mr-3 text-2xl">📊</span>
                    <span>Data-driven decisions lead to better outcomes</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto">
          <h2 className="text-5xl font-bold text-center text-green-700 dark:text-green-400 mb-16 animate-zoom-in">
            Powerful Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: "📱",
                title: "Smart Tracking",
                description: "Effortlessly log your daily activities with our intuitive interface. Track transportation, energy usage, food consumption, and more."
              },
              {
                icon: "🧮",
                title: "AI-Powered Calculations",
                description: "Our advanced algorithms automatically calculate your carbon footprint using the latest environmental data and scientific models."
              },
              {
                icon: "📈",
                title: "Visual Analytics",
                description: "Understand your progress with beautiful charts, graphs, and visual representations of your environmental impact over time."
              },
              {
                icon: "🎯",
                title: "Personal Goals",
                description: "Set customizable sustainability targets and receive personalized recommendations to achieve your environmental objectives."
              },
              {
                icon: "🏆",
                title: "Gamification",
                description: "Earn badges, maintain streaks, and compete with friends to make sustainability fun and engaging."
              },
              {
                icon: "🌱",
                title: "Community Impact",
                description: "See how your efforts contribute to broader environmental goals and connect with like-minded eco-warriors."
              }
            ].map((feature, index) => (
              <div
                key={index}
                className={`bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 animate-card-flip delay-${(index + 1) * 100}`}
              >
                <div className="text-6xl mb-4 text-center">{feature.icon}</div>
                <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-center leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Statistics */}
      <section className="py-16 px-4 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-5xl font-bold mb-16 animate-glow">Global Impact</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { number: "50,000+", label: "Active Users", icon: "👥" },
              { number: "2.5M kg", label: "CO₂ Saved", icon: "🌱" },
              { number: "180+", label: "Countries", icon: "🌍" },
              { number: "95%", label: "User Satisfaction", icon: "⭐" }
            ].map((stat, index) => (
              <div
                key={index}
                className={`bg-white bg-opacity-10 backdrop-blur-md p-8 rounded-2xl animate-counter delay-${(index + 1) * 200}`}
              >
                <div className="text-6xl mb-4">{stat.icon}</div>
                <div className="text-4xl font-bold mb-2">{stat.number}</div>
                <div className="text-xl opacity-90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How We Calculate */}
      <section className="py-16 px-4 bg-white dark:bg-gray-800">
        <div className="container mx-auto">
          <h2 className="text-5xl font-bold text-center text-green-700 dark:text-green-400 mb-16 animate-zoom-in">
            Scientific Accuracy
          </h2>
          <div className="max-w-4xl mx-auto">
            <p className="text-xl text-gray-700 dark:text-gray-300 mb-8 text-center leading-relaxed">
              Our carbon footprint calculations are based on internationally recognized methodologies 
              and constantly updated emission factors from leading environmental organizations.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl animate-slide-in-left">
                <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Data Sources</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• IPCC Guidelines for National Greenhouse Gas Inventories</li>
                  <li>• EPA Emission Factors Hub</li>
                  <li>• International Energy Agency (IEA) Database</li>
                  <li>• Carbon Trust Conversion Factors</li>
                </ul>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl animate-slide-in-right">
                <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Calculation Methods</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• Activity-based emission factors</li>
                  <li>• Regional electricity grid considerations</li>
                  <li>• Lifecycle assessments for products</li>
                  <li>• Regular updates with latest research</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-4 bg-gradient-to-br from-green-600 to-blue-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-5xl font-bold mb-6 animate-pulse-glow">Ready to Make a Difference?</h2>
          <p className="text-2xl mb-12 max-w-3xl mx-auto opacity-90">
            Join thousands of eco-conscious individuals who are already tracking their impact and creating positive change.
          </p>
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 justify-center">
            <Link href="/register">
              <button className="bg-white text-green-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-full text-xl shadow-lg transform transition duration-300 hover:scale-110 animate-button-bounce">
                Start Your Journey
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="bg-transparent border-2 border-white hover:bg-white hover:text-green-600 text-white font-bold py-4 px-8 rounded-full text-xl shadow-lg transform transition duration-300 hover:scale-110 animate-button-bounce delay-200">
                View Dashboard
              </button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

'use client';
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] py-2 bg-gray-100 dark:bg-gray-900">
      <div className="text-center px-4 py-12">
        <h1 className="text-5xl md:text-6xl font-extrabold text-green-700 dark:text-green-400 mb-4 animate-fade-in-down">
          GreenTrack
        </h1>
        <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 mb-8 animate-fade-in-up delay-200">
          Eco-friendly Lifestyle & Carbon Footprint Tracker
        </p>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 justify-center animate-fade-in-up delay-400">
          <Link href="/register">
            <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-full text-lg shadow-lg transform transition duration-300 hover:scale-105">
              Get Started
            </button>
          </Link>
          <Link href="/learn-more">
            <button className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 px-6 rounded-full text-lg shadow-lg transform transition duration-300 hover:scale-105">
              Learn More
            </button>
          </Link>
        </div>
      </div>

      {/* Why GreenTrack Section */}
      <section className="w-full bg-white dark:bg-gray-800 py-16 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold text-green-700 dark:text-green-400 mb-8 animate-fade-in-down delay-600">Why GreenTrack?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-md animate-fade-in-scale delay-700">
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Awareness</h3>
              <p className="text-gray-600 dark:text-gray-400">Understand the impact of your daily choices on the environment.</p>
            </div>
            <div className="flex flex-col items-center p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-md animate-fade-in-scale delay-800">
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Motivation</h3>
              <p className="text-gray-600 dark:text-gray-400">Rewards, badges, and streaks encourage eco-friendly habits.</p>
            </div>
            <div className="flex flex-col items-center p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-md animate-fade-in-scale delay-900">
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Community</h3>
              <p className="text-gray-600 dark:text-gray-400">Join a community driven by friendly competition for sustainability.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="w-full py-16 px-4 bg-gray-100 dark:bg-gray-900">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold text-green-700 dark:text-green-400 mb-8 animate-zoom-in delay-1000">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover-lift animate-card-flip delay-1100">
              <div className="text-6xl mb-4 animate-float">📊</div>
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">1. Input Data</h3>
              <p className="text-gray-600 dark:text-gray-400">Easily log your travel, food, and energy usage daily with our intuitive interface.</p>
            </div>
            <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover-lift animate-card-flip delay-1200">
              <div className="text-6xl mb-4 animate-float delay-200">🧮</div>
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">2. Calculate Footprint</h3>
              <p className="text-gray-600 dark:text-gray-400">Our AI-powered system calculates your carbon score using scientific data.</p>
            </div>
            <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover-lift animate-card-flip delay-1300">
              <div className="text-6xl mb-4 animate-float delay-300">📈</div>
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">3. Track Progress</h3>
              <p className="text-gray-600 dark:text-gray-400">Monitor your journey with beautiful charts and personalized insights.</p>
            </div>
            <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover-lift animate-card-flip delay-1400">
              <div className="text-6xl mb-4 animate-float delay-500">🏆</div>
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">4. Earn Rewards</h3>
              <p className="text-gray-600 dark:text-gray-400">Get badges and achievements for every sustainable action you take.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Statistics Section */}
      <section className="w-full py-16 px-4 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold mb-12 animate-glow">Our Global Impact</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="animate-counter delay-100">
              <div className="text-5xl font-bold mb-2">25,000+</div>
              <div className="text-lg opacity-90">Active Users</div>
            </div>
            <div className="animate-counter delay-200">
              <div className="text-5xl font-bold mb-2">1.2M kg</div>
              <div className="text-lg opacity-90">CO₂ Reduced</div>
            </div>
            <div className="animate-counter delay-300">
              <div className="text-5xl font-bold mb-2">150+</div>
              <div className="text-lg opacity-90">Countries</div>
            </div>
            <div className="animate-counter delay-500">
              <div className="text-5xl font-bold mb-2">98%</div>
              <div className="text-lg opacity-90">Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* Environmental Tips Section */}
      <section className="w-full py-16 px-4 bg-white dark:bg-gray-800">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-center text-green-700 dark:text-green-400 mb-12 animate-zoom-in">Quick Eco Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 p-6 rounded-2xl shadow-lg hover-scale animate-slide-in-left">
              <div className="text-4xl mb-4">🚲</div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3">Choose Active Transport</h3>
              <p className="text-gray-600 dark:text-gray-400">Walk, cycle, or use public transport to reduce your carbon footprint by up to 2.6 tons CO₂ per year.</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 p-6 rounded-2xl shadow-lg hover-scale animate-slide-in-up delay-200">
              <div className="text-4xl mb-4">🌱</div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3">Eat More Plant-Based</h3>
              <p className="text-gray-600 dark:text-gray-400">Reducing meat consumption can cut your food-related emissions by up to 73% while improving health.</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800 p-6 rounded-2xl shadow-lg hover-scale animate-slide-in-right delay-300">
              <div className="text-4xl mb-4">💡</div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3">Switch to Renewable Energy</h3>
              <p className="text-gray-600 dark:text-gray-400">Using renewable energy sources can eliminate up to 1.5 tons of CO₂ emissions from your home annually.</p>
            </div>
          </div>
        </div>
      </section>

      {/* User Testimonials Section */}
      <section className="w-full py-16 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl font-bold text-green-700 dark:text-green-400 mb-12 animate-zoom-in">What Our Users Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover-lift animate-fade-in-scale delay-100">
              <div className="text-6xl mb-4">⭐</div>
              <p className="text-gray-600 dark:text-gray-400 mb-6 italic">"GreenTrack opened my eyes to my environmental impact. I've reduced my carbon footprint by 40% in just 3 months!"</p>
              <div className="font-semibold text-gray-800 dark:text-gray-200">Sarah Chen</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Environmental Scientist</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover-lift animate-fade-in-scale delay-200">
              <div className="text-6xl mb-4">💚</div>
              <p className="text-gray-600 dark:text-gray-400 mb-6 italic">"The gamification aspect makes sustainability fun! My whole family is now competing to be more eco-friendly."</p>
              <div className="font-semibold text-gray-800 dark:text-gray-200">Marcus Rodriguez</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Software Engineer</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover-lift animate-fade-in-scale delay-300">
              <div className="text-6xl mb-4">🌍</div>
              <p className="text-gray-600 dark:text-gray-400 mb-6 italic">"Simple, accurate, and motivating. GreenTrack has become an essential part of my daily routine."</p>
              <div className="font-semibold text-gray-800 dark:text-gray-200">Emma Thompson</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Marketing Manager</div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="w-full py-20 px-4 bg-gradient-to-br from-green-600 to-blue-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-5xl font-bold mb-6 animate-pulse-glow">Start Your Sustainability Journey Today</h2>
          <p className="text-xl mb-12 max-w-3xl mx-auto opacity-90">
            Join thousands of environmentally conscious individuals making a real difference. 
            Every action counts, and together we can create a more sustainable future.
          </p>
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 justify-center">
            <Link href="/register">
              <button className="bg-white text-green-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-full text-xl shadow-lg transform transition duration-300 hover:scale-110 animate-button-bounce">
                🚀 Get Started Free
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="bg-transparent border-2 border-white hover:bg-white hover:text-green-600 text-white font-bold py-4 px-8 rounded-full text-xl shadow-lg transform transition duration-300 hover:scale-110 animate-button-bounce delay-200">
                📊 View Demo
              </button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

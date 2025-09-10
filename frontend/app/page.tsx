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
          <Link href="/">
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
          <h2 className="text-4xl font-bold text-green-700 dark:text-green-400 mb-8 animate-fade-in-down delay-1000">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md animate-fade-in-scale delay-1100">
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">1. Input Data</h3>
              <p className="text-gray-600 dark:text-gray-400">Easily log your travel, food, and energy usage daily.</p>
            </div>
            <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md animate-fade-in-scale delay-1200">
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">2. Calculate Footprint</h3>
              <p className="text-gray-600 dark:text-gray-400">Our system calculates your carbon score automatically.</p>
            </div>
            <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md animate-fade-in-scale delay-1300">
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">3. Track Progress</h3>
              <p className="text-gray-600 dark:text-gray-400">Monitor your journey with intuitive graphs and charts.</p>
            </div>
            <div className="flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md animate-fade-in-scale delay-1400">
              <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">4. Earn Rewards</h3>
              <p className="text-gray-600 dark:text-gray-400">Get rewarded for every step you take towards sustainability.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

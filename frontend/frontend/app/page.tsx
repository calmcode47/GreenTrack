'use client';
import Link from "next/link";
import { motion } from "framer-motion";
import { AnimatedBackground, FloatingShapes, GradientWave } from "../components/AnimatedBackground";
import { FeatureCard, StatCard, TestimonialCard, InfoCard } from "../components/AnimatedCard";
import AnimatedFooter from "../components/Footer";
import { CrossPlatformWrapper } from "../components/CrossPlatformWrapper";

export default function Home() {
  return (
    <CrossPlatformWrapper className="relative overflow-hidden min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-blue-50 dark:from-gray-900 dark:via-green-900/10 dark:to-blue-900/10">
      {/* Animated Background Elements */}
      <AnimatedBackground />
      <FloatingShapes />
      <GradientWave />
      
      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="mb-8"
          >
            <h1 className="text-7xl md:text-8xl lg:text-9xl font-black bg-clip-text text-transparent bg-gradient-to-r from-green-600 via-emerald-500 to-blue-600 animate-gradient-shift mb-6">
              GreenTrack
            </h1>
            <motion.div
              className="text-2xl md:text-3xl lg:text-4xl text-gray-700 dark:text-gray-200 font-light mb-8 animate-typing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 1 }}
            >
              Transform Your Carbon Footprint into Positive Impact 🌱
            </motion.div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed"
          >
            Join the global movement towards sustainability with AI-powered insights, 
            gamified challenges, and a community of eco-warriors making a difference.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
          >
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group relative px-12 py-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-xl rounded-2xl shadow-2xl hover:shadow-green-500/25 transition-all duration-300 overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-3">
                  🚀 Start Your Journey
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </motion.button>
            </Link>
            
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group px-12 py-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-800 dark:text-white font-bold text-xl rounded-2xl shadow-2xl border-2 border-green-200 dark:border-green-700 hover:border-green-400 dark:hover:border-green-500 transition-all duration-300"
              >
                <span className="flex items-center gap-3">
                  📊 View Live Demo
                </span>
              </motion.button>
            </Link>
          </motion.div>

          {/* Floating Achievement Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="flex justify-center gap-8 flex-wrap"
          >
            {[
              { icon: "🏆", text: "#1 Carbon Tracker", delay: 0.1 },
              { icon: "⭐", text: "98% User Satisfaction", delay: 0.2 },
              { icon: "🌍", text: "150+ Countries", delay: 0.3 },
              { icon: "🎯", text: "1.2M kg CO₂ Saved", delay: 0.4 }
            ].map((badge, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 2 + badge.delay, duration: 0.5, type: "spring" }}
                className="glass px-6 py-3 rounded-full text-sm font-semibold text-gray-700 dark:text-gray-200 animate-float"
                style={{ animationDelay: `${badge.delay * 1000}ms` }}
              >
                <span className="text-lg mr-2">{badge.icon}</span>
                {badge.text}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>


      {/* Why Choose GreenTrack Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-6xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-blue-600 mb-6">
              Why Choose GreenTrack?
            </h2>
            <p className="text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto">
              Discover the powerful features that make environmental change achievable and rewarding
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon="🧠"
              title="AI-Powered Insights"
              description="Get personalized recommendations based on your lifestyle patterns, backed by machine learning algorithms that help you make the biggest impact with the smallest changes."
              delay={0.1}
              gradient="from-green-500 to-emerald-500"
            />
            <FeatureCard
              icon="🎮"
              title="Gamified Experience"
              description="Turn sustainability into an adventure with badges, achievements, streaks, and friendly competitions that make going green exciting and rewarding."
              delay={0.2}
              gradient="from-blue-500 to-cyan-500"
            />
            <FeatureCard
              icon="👥"
              title="Global Community"
              description="Connect with millions of eco-warriors worldwide, share your journey, learn from others, and multiply your impact through collective action."
              delay={0.3}
              gradient="from-purple-500 to-pink-500"
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative z-10 py-24 px-4 bg-white/30 dark:bg-gray-900/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-6xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6">
              How It <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-blue-600">Works</span>
            </h2>
            <p className="text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto">
              Four simple steps to transform your environmental impact
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon="📊"
              title="1. Input Your Data"
              description="Easily log your daily activities - transportation, energy use, food choices, and purchases through our intuitive interface or mobile app."
              delay={0.1}
              gradient="from-emerald-500 to-teal-500"
            />
            <FeatureCard
              icon="🔬"
              title="2. AI Analysis"
              description="Our advanced algorithms analyze your data using scientific carbon calculation models to provide accurate, personalized environmental impact assessments."
              delay={0.2}
              gradient="from-blue-500 to-indigo-500"
            />
            <FeatureCard
              icon="📈"
              title="3. Track Progress"
              description="Visualize your carbon footprint trends with beautiful charts, set goals, and monitor your progress towards a more sustainable lifestyle."
              delay={0.3}
              gradient="from-purple-500 to-violet-500"
            />
            <FeatureCard
              icon="🏆"
              title="4. Earn & Share"
              description="Unlock achievements, earn badges, climb leaderboards, and inspire others by sharing your sustainability milestones and success stories."
              delay={0.4}
              gradient="from-orange-500 to-red-500"
            />
          </div>
        </div>
      </section>

      {/* Impact Statistics Section */}
      <section className="relative z-10 py-24 px-4 bg-gradient-to-br from-green-600 via-emerald-600 to-blue-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)] animate-pulse" />
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-6xl md:text-7xl font-bold mb-6 animate-pulse-glow">
              Global Impact
            </h2>
            <p className="text-2xl opacity-90 max-w-4xl mx-auto">
              Together, we're making a measurable difference for our planet
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            <StatCard value="25,000+" label="Active Users" delay={0.1} color="text-white" />
            <StatCard value="1.2M" label="kg CO₂ Reduced" delay={0.2} color="text-white" />
            <StatCard value="150+" label="Countries" delay={0.3} color="text-white" />
            <StatCard value="98%" label="User Satisfaction" delay={0.4} color="text-white" />
          </div>

          {/* Additional Impact Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            viewport={{ once: true }}
            className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <InfoCard
              title="Trees Equivalent"
              icon="🌳"
              delay={0.5}
              variant="success"
            >
              Our community's carbon reduction equals <strong>54,545 trees</strong> planted and grown for 10 years.
            </InfoCard>
            <InfoCard
              title="Energy Saved"
              icon="⚡"
              delay={0.6}
              variant="info"
            >
              Equivalent to powering <strong>1,200 homes</strong> for an entire year with clean energy.
            </InfoCard>
            <InfoCard
              title="Ocean Impact"
              icon="🌊"
              delay={0.7}
              variant="success"
            >
              Prevented <strong>2.4 tons</strong> of plastic waste from entering our oceans through better choices.
            </InfoCard>
          </motion.div>
        </div>
      </section>

      {/* Sustainability Tips Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-6xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6">
              Eco <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-blue-600">Tips</span>
            </h2>
            <p className="text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto">
              Small changes, big impact - start your sustainable journey today
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon="🚲"
              title="Active Transportation"
              description="Walk, cycle, or use public transport. A 5km daily bike commute can save 1.3 tons of CO₂ annually while improving your health and saving money."
              delay={0.1}
              gradient="from-green-500 to-emerald-500"
            />
            <FeatureCard
              icon="🌱"
              title="Plant-Based Eating"
              description="Reduce meat consumption by just 2 days per week. This simple change can cut your food-related carbon footprint by 35% while boosting your health."
              delay={0.2}
              gradient="from-lime-500 to-green-500"
            />
            <FeatureCard
              icon="💡"
              title="Energy Efficiency"
              description="Switch to LED bulbs, unplug electronics, and use smart thermostats. These changes can reduce home energy use by 25% and save hundreds annually."
              delay={0.3}
              gradient="from-yellow-500 to-orange-500"
            />
            <FeatureCard
              icon="♻️"
              title="Smart Recycling"
              description="Proper recycling and composting can reduce household waste by 60%. Learn what can be recycled in your area and start composting organic waste."
              delay={0.4}
              gradient="from-teal-500 to-cyan-500"
            />
            <FeatureCard
              icon="💧"
              title="Water Conservation"
              description="Fix leaks, take shorter showers, and use water-efficient appliances. Save up to 30% on water usage while reducing your environmental footprint."
              delay={0.5}
              gradient="from-blue-500 to-indigo-500"
            />
            <FeatureCard
              icon="🛒"
              title="Conscious Consumption"
              description="Buy local, choose sustainable brands, and reduce packaging waste. Make informed decisions that support both the planet and ethical businesses."
              delay={0.6}
              gradient="from-purple-500 to-pink-500"
            />
          </div>
        </div>
      </section>

      {/* User Testimonials Section */}
      <section className="relative z-10 py-24 px-4 bg-gray-50/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-6xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6">
              Success <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-blue-600">Stories</span>
            </h2>
            <p className="text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto">
              Real people, real impact - hear from our community of eco-champions
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <TestimonialCard
              quote="GreenTrack completely transformed my understanding of my environmental impact. I've reduced my carbon footprint by 40% in just 3 months and saved over $500 on utilities!"
              author="Sarah Chen"
              role="Environmental Scientist"
              avatar="👩‍🔬"
              delay={0.1}
            />
            <TestimonialCard
              quote="The gamification aspect makes sustainability genuinely fun! My whole family is now competing to be more eco-friendly. We've made it a game, and the planet wins!"
              author="Marcus Rodriguez"
              role="Software Engineer & Father"
              avatar="👨‍💻"
              delay={0.2}
            />
            <TestimonialCard
              quote="Simple, accurate, and incredibly motivating. GreenTrack has become an essential part of my daily routine. The AI recommendations are spot-on and easy to follow."
              author="Emma Thompson"
              role="Marketing Manager"
              avatar="👩‍💼"
              delay={0.3}
            />
          </div>

          {/* Additional testimonials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
            <TestimonialCard
              quote="As a business owner, GreenTrack helped me reduce our company's carbon footprint by 35% while cutting operational costs. It's a win-win for business and the environment!"
              author="David Park"
              role="CEO, Sustainable Solutions Inc."
              avatar="👨‍💼"
              delay={0.4}
            />
            <TestimonialCard
              quote="The community aspect is incredible. I've connected with like-minded people globally, shared tips, and learned so much. Together, we're making a real difference!"
              author="Maria Santos"
              role="Teacher & Environmental Advocate"
              avatar="👩‍🏫"
              delay={0.5}
            />
          </div>
        </div>
      </section>

      {/* Enhanced Call to Action Section */}
      <section className="relative z-10 py-32 px-4 bg-gradient-to-br from-green-600 via-emerald-600 to-blue-600 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.1%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-pulse" />
        </div>
        
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-6xl md:text-8xl font-bold mb-8 animate-pulse-glow">
              Ready to Make a Difference?
            </h2>
            <p className="text-2xl md:text-3xl mb-16 max-w-4xl mx-auto opacity-90 leading-relaxed">
              Join <strong>25,000+</strong> eco-warriors who are already transforming their carbon footprint. 
              Start your sustainability journey today and be part of the solution our planet needs.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row gap-8 justify-center items-center mb-16"
          >
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.05, rotateX: 5 }}
                whileTap={{ scale: 0.95 }}
                className="group relative px-16 py-8 bg-white text-green-600 font-bold text-2xl rounded-3xl shadow-2xl hover:shadow-white/25 transition-all duration-300 overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-4">
                  🚀 Start Free Today
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-emerald-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute -inset-1 bg-gradient-to-r from-white to-green-100 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-xl" />
              </motion.button>
            </Link>
            
            <Link href="/learn-more">
              <motion.button
                whileHover={{ scale: 1.05, rotateX: -5 }}
                whileTap={{ scale: 0.95 }}
                className="group px-16 py-8 bg-transparent border-4 border-white text-white font-bold text-2xl rounded-3xl shadow-2xl hover:bg-white hover:text-green-600 transition-all duration-300"
              >
                <span className="flex items-center gap-4">
                  🌍 Learn More
                </span>
              </motion.button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 1 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-8 text-lg opacity-90"
          >
            <span className="flex items-center gap-2">
              ✅ Free to start
            </span>
            <span className="flex items-center gap-2">
              ✅ No credit card required
            </span>
            <span className="flex items-center gap-2">
              ✅ Cancel anytime
            </span>
            <span className="flex items-center gap-2">
              ✅ 14-day premium trial
            </span>
          </motion.div>
        </div>
      </section>

      {/* Animated Footer */}
      <AnimatedFooter />
    </CrossPlatformWrapper>
  );
}

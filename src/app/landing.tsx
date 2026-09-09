"use client";

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';

export default function Landing() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsLoaded(true));
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="relative w-full min-h-screen bg-slate-900 text-white overflow-x-hidden">
      {/* Animated Background Gradient */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%'],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />

        {/* Floating Orbs - Light Blue */}
        <motion.div
          className="absolute top-20 left-10 w-72 h-72 bg-sky-400/20 rounded-full blur-3xl"
          animate={{
            y: [0, 50, 0],
            x: [0, 30, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
          }}
        />

        <motion.div
          className="absolute bottom-32 right-10 w-80 h-80 bg-sky-300/15 rounded-full blur-3xl"
          animate={{
            y: [0, -40, 0],
            x: [0, -40, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
            delay: 1,
          }}
        />

        <motion.div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl"
          animate={{
            y: [0, 60, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
            delay: 2,
          }}
        />
      </div>

      {/* Mouse-follow glow effect */}
      {isLoaded && (
        <motion.div
          className="fixed w-96 h-96 bg-sky-400/5 rounded-full blur-3xl pointer-events-none z-0"
          animate={{
            x: mousePosition.x - 192,
            y: mousePosition.y - 192,
          }}
          transition={{
            type: 'spring',
            damping: 30,
            stiffness: 200,
          }}
        />
      )}

      {/* Hero Content */}
      <div className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center px-4 py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : -20 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="mb-8 text-center"
        >
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-block px-4 py-1.5 mb-6 bg-sky-400/10 border border-sky-400/30 rounded-full"
          >
            <span className="text-xs font-semibold text-sky-300 tracking-widest uppercase">
              Amplify Change
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 20 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="text-6xl md:text-7xl font-black tracking-tight mb-6 bg-gradient-to-r from-sky-200 via-sky-300 to-cyan-300 bg-clip-text text-transparent"
          >
            Drive Civic Change
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 20 }}
            transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
            className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-light"
          >
            Sign petitions that matter. Monitor real-time civic engagement. Amplify movements that drive change in your community.
          </motion.p>
        </motion.div>

        {/* Enter Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: isLoaded ? 1 : 0, scale: isLoaded ? 1 : 0.8 }}
          transition={{ duration: 0.8, delay: 0.6, ease: 'easeOut' }}
          className="relative mt-8"
        >
          {/* Button Glow Background */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-sky-400 to-cyan-400 rounded-full blur-xl opacity-0 group-hover:opacity-100"
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          <Link href="/dashboard">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative px-12 py-4 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-900 font-bold text-lg rounded-full shadow-2xl overflow-hidden transition-all duration-300 cursor-pointer"
            >
              {/* Animated shine effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{
                  x: ['-100%', '100%'],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 1,
                }}
              />

              <span className="relative flex items-center justify-center gap-2">
                Enter
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  →
                </motion.span>
              </span>
            </motion.button>
          </Link>
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 40 }}
          transition={{ duration: 0.8, delay: 0.8, ease: 'easeOut' }}
          className="mt-16 flex gap-12 md:gap-16 text-center"
        >
          {[
            { label: 'Active Petitions', value: '1,200+' },
            { label: 'Total Signatures', value: '2.5M+' },
            { label: 'Communities', value: '150+' },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -5 }}
              className="flex flex-col items-center"
            >
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: idx * 0.2 }}
                className="text-3xl md:text-4xl font-black text-sky-300 mb-1"
              >
                {stat.value}
              </motion.div>
              <div className="text-sm text-slate-400 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Scroll Indicator Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoaded ? 1 : 0 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="mt-16 z-20"
        >
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('explore');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="group flex flex-col items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-2xl px-4 py-2"
            aria-label="Scroll to explore"
          >
            <span className="text-xs text-slate-400 group-hover:text-sky-300 font-semibold uppercase tracking-widest transition-colors duration-200">
              Scroll to explore
            </span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-800/80 border border-slate-700/80 group-hover:border-sky-400/60 group-hover:bg-sky-400/10 transition-all duration-200 shadow-md"
            >
              <svg
                className="w-4 h-4 text-sky-400 group-hover:text-sky-300 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                />
              </svg>
            </motion.div>
          </button>
        </motion.div>
      </div>

      {/* Explore Section */}
      <section
        id="explore"
        className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-slate-800/80 scroll-mt-6"
      >
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-400/10 border border-sky-400/30 text-sky-300 text-xs font-bold uppercase tracking-widest mb-4">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
            Live Civic Transparency
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-4">
            Empowering Citizen-Driven Legislation
          </h2>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-light">
            PetitionPulse connects everyday citizens directly with official UK Parliament petitions, surfacing high-velocity movements and measurable policy change in real time.
          </p>
        </div>

        {/* 3 Pillar Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="relative p-8 rounded-2xl bg-slate-800/60 border border-slate-700/70 backdrop-blur-xl shadow-xl hover:border-sky-400/50 hover:shadow-sky-500/10 transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-sky-400/10 border border-sky-400/30 flex items-center justify-center text-sky-300 mb-6 group-hover:scale-110 group-hover:bg-sky-400/20 transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Real-Time Velocity Tracking</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Monitor signature growth velocity to discover rapidly surging petitions before they hit parliamentary debates and national headlines.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-700/60 flex items-center text-xs font-bold text-sky-300 gap-1 group-hover:translate-x-1 transition-transform">
              <span>Live velocity indicators</span>
              <span>→</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="relative p-8 rounded-2xl bg-slate-800/60 border border-slate-700/70 backdrop-blur-xl shadow-xl hover:border-cyan-400/50 hover:shadow-cyan-500/10 transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300 mb-6 group-hover:scale-110 group-hover:bg-cyan-400/20 transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">UK Parliament Verified</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Direct integration with official UK Parliament petitions, tracking government response thresholds at 10,000 and debate milestones at 100,000 signatures.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-700/60 flex items-center text-xs font-bold text-cyan-300 gap-1 group-hover:translate-x-1 transition-transform">
              <span>Official legislative data</span>
              <span>→</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="relative p-8 rounded-2xl bg-slate-800/60 border border-slate-700/70 backdrop-blur-xl shadow-xl hover:border-indigo-400/50 hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-400/10 border border-indigo-400/30 flex items-center justify-center text-indigo-300 mb-6 group-hover:scale-110 group-hover:bg-indigo-400/20 transition-all">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Community Mobilization</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Save liked petitions, share critical causes with 1-click tools, and mobilize collective civic engagement to hold elected officials accountable.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-700/60 flex items-center text-xs font-bold text-indigo-300 gap-1 group-hover:translate-x-1 transition-transform">
              <span>Direct citizen action</span>
              <span>→</span>
            </div>
          </motion.div>
        </div>

        {/* Trending Categories Section */}
        <div className="mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Explore Trending Categories
              </h3>
              <p className="text-sm text-slate-400">
                Filter and track civic issues that align with what you care about most.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="mt-4 md:mt-0 text-sm font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 group"
            >
              <span>View all categories in dashboard</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: 'Environment', icon: '🌱', count: 'Active Issues' },
              { name: 'Healthcare', icon: '🩺', count: 'NHS & Health' },
              { name: 'Education', icon: '🎓', count: 'Schools & Uni' },
              { name: 'Animal Welfare', icon: '🐾', count: 'Wildlife & Pets' },
              { name: 'Economy & Tax', icon: '📊', count: 'Cost of Living' },
              { name: 'Justice & Law', icon: '⚖️', count: 'Civil Rights' },
            ].map((cat, idx) => (
              <Link key={idx} href="/dashboard">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  whileHover={{ y: -6, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 hover:border-sky-400/50 hover:bg-slate-800/90 shadow-md hover:shadow-sky-500/10 transition-all text-center cursor-pointer group flex flex-col items-center justify-center gap-2"
                >
                  <span className="text-3xl group-hover:scale-125 transition-transform duration-300">{cat.icon}</span>
                  <span className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors duration-200">
                    {cat.name}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {cat.count}
                  </span>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl p-8 sm:p-12 overflow-hidden bg-gradient-to-r from-sky-900/40 via-slate-800/80 to-cyan-900/40 border border-sky-500/20 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="max-w-xl text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-black text-white mb-3">
              Ready to Drive Meaningful Change?
            </h3>
            <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed">
              Explore thousands of verified UK Parliament petitions, track signature velocity in real time, and join millions of engaged citizens today.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center shrink-0">
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-3.5 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-900 font-bold text-base rounded-full shadow-lg shadow-sky-500/25 transition-all cursor-pointer flex items-center gap-2"
              >
                <span>Launch Dashboard</span>
                <span>→</span>
              </motion.button>
            </Link>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-sm rounded-full border border-slate-700 transition-all cursor-pointer"
            >
              Back to Top ↑
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

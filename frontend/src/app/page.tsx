"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Shield, Zap, TrendingUp } from 'lucide-react';

import { BentoCard } from '@/components/ui/Bento';

export default function Home() {
  return (
    <main className="min-h-screen xl:pl-32">
      <div className="relative z-10">
        {/* Navigation / Header */}
        <header className="p-8 max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl shadow-2xl shadow-blue-500/40">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-2xl tracking-tighter leading-none">
                CAREER<span className="text-blue-500">ALIGN</span>
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">AI Intelligence</span>
            </div>
          </div>

          <nav className="flex items-center gap-8">
            <Link href="/start" className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              Core Engine
            </Link>
            <Link
              href="/start"
              className="px-8 py-3 bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all backdrop-blur-xl shadow-xl"
            >
              Launch Terminal
            </Link>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="pt-12 md:pt-24 pb-24 px-12 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-3 px-5 py-2.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-[10px] font-black uppercase tracking-widest text-blue-500 dark:text-blue-400 w-fit"
              >
                <Sparkles className="w-4 h-4" />
                V1.0 Operational • Quantum Match Engine
              </motion.div>

              <div className="space-y-4">
                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-6xl md:text-8xl font-black tracking-[ -0.04em] leading-[0.9] text-gray-900 dark:text-white"
                >
                  ENGINEERED <br />
                  <span className="text-blue-500 italic">FOR GROWTH.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-xl text-gray-500 dark:text-gray-400 font-medium leading-relaxed max-w-xl"
                >
                  The world's most sophisticated high-fidelity resume optimizer.
                  Bridge the semantic gap between your experience and elite opportunities.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center gap-6 mt-4"
              >
                <Link
                  href="/start"
                  className="group relative px-12 py-6 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-[2rem] text-sm font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 overflow-hidden"
                >
                  <span className="relative z-10">Initialize Optimization</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform relative z-10" />
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>

                <div className="flex items-center gap-4 px-6 py-4 bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/5 rounded-2xl backdrop-blur-xl">
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-900 bg-gray-200" />
                    ))}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Used by 4,000+ candidates</span>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-12 mt-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <BentoCard title="Semantic Alignment" badge="AI" delay={0.4}>
                  <div className="flex flex-col gap-4">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                      <Zap className="w-6 h-6 text-blue-500" />
                    </div>
                    <h3 className="text-xl font-bold">Deep Match Engine</h3>
                    <p className="text-sm text-gray-500 leading-relaxed font-medium">
                      Goes beyond keywords. We align the philosophical and semantic core of your resume with the job's intent.
                    </p>
                  </div>
                </BentoCard>

                <BentoCard title="ATS Hardened" badge="Security" delay={0.5}>
                  <div className="flex flex-col gap-4">
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                      <Shield className="w-6 h-6 text-emerald-500" />
                    </div>
                    <h3 className="text-xl font-bold">Privacy Guaranteed</h3>
                    <p className="text-sm text-gray-500 leading-relaxed font-medium">
                      Your data is processed locally. No training on your data. No leaks. Just professional-grade results.
                    </p>
                  </div>
                </BentoCard>

                <BentoCard title="Real-time Visualization" badge="UX" delay={0.6}>
                  <div className="flex flex-col gap-4">
                    <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-purple-500" />
                    </div>
                    <h3 className="text-xl font-bold">High Fidelity Insights</h3>
                    <p className="text-sm text-gray-500 leading-relaxed font-medium">
                      Watch your score climb as you refine your content. Interactive Bento dashboards guide your progress.
                    </p>
                  </div>
                </BentoCard>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-12 border-t border-white/5 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 dark:bg-white/5 rounded-xl">
              <TrendingUp className="w-4 h-4 text-gray-400" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">© 2026 CAREERALIGN ANALYTICS</span>
          </div>
          <div className="flex gap-8">
            {['Privacy', 'Operational Status', 'Core Architecture'].map(item => (
              <span key={item} className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-blue-500 cursor-pointer transition-colors">
                {item}
              </span>
            ))}
          </div>
        </footer>
      </div>
    </main>
  );
}

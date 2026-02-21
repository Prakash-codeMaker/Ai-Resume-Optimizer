"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Sparkles, CheckCircle, Search, MessageSquare } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, description, delay }: { icon: any, title: string, description: string, delay: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay, duration: 0.6, ease: "easeOut" }}
        whileHover={{ y: -5, transition: { duration: 0.2 } }}
        className="relative group p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md overflow-hidden"
    >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="mb-6 inline-flex p-4 bg-blue-500/10 rounded-2xl text-blue-400 group-hover:scale-110 transition-transform">
            <Icon className="w-8 h-8" />
        </div>

        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-300 transition-colors">
            {title}
        </h3>

        <p className="text-gray-400 leading-relaxed">
            {description}
        </p>
    </motion.div>
);

export const NarrativeSection = () => {
    return (
        <div className="py-24 px-6 max-w-7xl mx-auto">
            <div className="text-center mb-20">
                <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-3xl md:text-5xl font-black text-white mb-6"
                >
                    Built for Results. <span className="text-blue-500">Trusted by Experts.</span>
                </motion.h2>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-400 text-lg max-w-2xl mx-auto"
                >
                    We combined recruiter insights with advanced AI to create a tool that actually works for you.
                </motion.p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <FeatureCard
                    icon={Search}
                    title="ATS-Safe Optimization"
                    description="We use professional industry concepts that ATS scanners love, ensuring your resume lands in front of humans."
                    delay={0.1}
                />
                <FeatureCard
                    icon={Shield}
                    title="Privacy-First by Design"
                    description="Your personal data never leaves your browser. Local processing means your info stays your info."
                    delay={0.2}
                />
                <FeatureCard
                    icon={Sparkles}
                    title="Zero Hallucinations"
                    description="Unlike generic AI, we only rephrase and improve your actual experience. No fake skills, ever."
                    delay={0.3}
                />
            </div>

            {/* Trust Quote / Micro-copy */}
            <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="mt-24 text-center"
            >
                <div className="inline-flex items-center gap-4 px-6 py-3 rounded-full bg-white/5 border border-white/10 text-gray-400 text-sm italic">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    "The most honest resume tool I've used." — Early Career Mentor
                </div>
            </motion.div>
        </div>
    );
};

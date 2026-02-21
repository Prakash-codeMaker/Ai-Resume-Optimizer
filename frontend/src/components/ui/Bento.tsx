"use client";

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

import { type LucideIcon } from 'lucide-react';

interface BentoCardProps {
    children: React.ReactNode;
    className?: string;
    title?: string;
    icon?: LucideIcon;
    badge?: string;
    delay?: number;
}

export function BentoCard({ children, className, title, icon: Icon, badge, delay = 0 }: BentoCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay, ease: [0.23, 1, 0.32, 1] }}
            className={cn(
                "relative group overflow-hidden rounded-[2rem] border border-white/20 dark:border-gray-800/50 bg-white/70 dark:bg-gray-900/40 backdrop-blur-xl shadow-2xl p-6",
                className
            )}
        >
            {/* Gloss Highlight */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />

            {title && (
                <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-2">
                        {Icon && <Icon className="w-4 h-4 text-gray-500 dark:text-gray-400" />}
                        <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">{title}</span>
                    </div>
                    {badge && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 text-[9px] font-bold border border-blue-500/20">
                            {badge}
                        </span>
                    )}
                </div>
            )}

            <div className="relative z-10 h-full flex flex-col">
                {children}
            </div>
        </motion.div>
    );
}

export function ScanBeam({ className }: { className?: string }) {
    return (
        <motion.div
            initial={{ top: "-10%" }}
            animate={{ top: "110%" }}
            transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear"
            }}
            className={cn(
                "absolute left-0 right-0 h-24 bg-gradient-to-b from-transparent via-blue-500/20 to-transparent pointer-events-none z-20 flex flex-col items-center",
                className
            )}
        >
            <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_15px_rgba(59,130,246,0.8)]" />
            <div className="w-full h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent blur-[1px]" />
        </motion.div>
    );
}

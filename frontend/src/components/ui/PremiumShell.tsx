"use client";

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Layout, Home, Sparkles, Download, Settings, User as UserIcon, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useOptimizerStore } from '@/lib/store';
import { AuthModal } from '../shared/AuthModal';
import { useState } from 'react';

export function MeshBackground() {
    return (
        <div className="fixed inset-0 -z-10 overflow-hidden bg-gray-50 dark:bg-zinc-950 transition-colors duration-1000">
            {/* Animated Blobs */}
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    x: [0, 100, 0],
                    y: [0, 50, 0],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-blue-500/10 dark:bg-blue-600/10 rounded-full blur-[120px]"
            />
            <motion.div
                animate={{
                    scale: [1, 1.3, 1],
                    x: [0, -100, 0],
                    y: [0, -50, 0],
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-cyan-500/10 dark:bg-cyan-600/10 rounded-full blur-[120px]"
            />
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.3, 0.5, 0.3],
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute top-[20%] left-[30%] w-[40%] h-[40%] bg-purple-500/5 dark:bg-purple-600/5 rounded-full blur-[100px]"
            />

            {/* Fine Grid Pattern */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none mix-blend-overlay" />
            <div className="absolute inset-0 bg-grid-slate-200/[0.04] bg-[bottom_1px_center] dark:bg-grid-white/[0.02] [mask-image:linear-gradient(to_bottom,transparent,black,transparent)] pointer-events-none" />

            {/* Scanning Line */}
            <motion.div
                animate={{ y: ['0%', '100%', '0%'] }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-px bg-blue-500/20 dark:bg-blue-400/10 blur-[2px] z-0 pointer-events-none"
            />
        </div>
    );
}

const NAV_ITEMS = [
    { id: 'home', icon: Home, href: '/', label: 'Home' },
    { id: 'start', icon: Layout, href: '/start', label: 'Upload' },
    { id: 'editor', icon: Sparkles, href: '/editor', label: 'Optimize' },
    { id: 'export', icon: Download, href: '/export', label: 'Report' },
];

export function PremiumSidebar() {
    const pathname = usePathname();
    const { user, isAuthModalOpen, setAuthModalOpen, logout } = useOptimizerStore();

    return (
        <>
            <aside className="fixed left-6 top-1/2 -translate-y-1/2 z-50 hidden xl:flex flex-col gap-4 p-2 bg-white/40 dark:bg-black/40 backdrop-blur-2xl border border-white/20 dark:border-white/5 rounded-2xl shadow-2xl transition-all hover:scale-[1.02]">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            className={cn(
                                "p-3 rounded-xl transition-all relative group",
                                isActive
                                    ? "bg-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.5)]"
                                    : "text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/10"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="absolute left-full ml-4 px-2 py-1 bg-gray-900 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap uppercase tracking-widest">
                                {item.label}
                            </span>
                        </Link>
                    );
                })}

                <div className="h-px bg-white/20 dark:bg-white/5 mx-2 my-2" />

                {user ? (
                    <>
                        <Link
                            href="/account"
                            className="p-3 text-gray-400 hover:text-blue-500 transition-all relative group"
                        >
                            <UserIcon className="w-5 h-5" />
                            <span className="absolute left-full ml-4 px-2 py-1 bg-gray-900 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap uppercase tracking-widest">
                                {user.name}
                            </span>
                        </Link>
                        <button
                            className="p-3 text-gray-400 hover:text-rose-500 transition-all relative group"
                            onClick={() => logout()}
                        >
                            <LogOut className="w-5 h-5" />
                            <span className="absolute left-full ml-4 px-2 py-1 bg-gray-900 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap uppercase tracking-widest">
                                Logout
                            </span>
                        </button>
                    </>
                ) : (
                    <button
                        className="p-3 text-gray-400 hover:text-blue-500 transition-all relative group"
                        onClick={() => setAuthModalOpen(true)}
                    >
                        <UserIcon className="w-5 h-5" />
                        <span className="absolute left-full ml-4 px-2 py-1 bg-gray-900 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap uppercase tracking-widest">
                            Sign In
                        </span>
                    </button>
                )}

                <button className="p-3 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all">
                    <Settings className="w-5 h-5" />
                </button>
            </aside>

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setAuthModalOpen(false)}
            />
        </>
    );
}

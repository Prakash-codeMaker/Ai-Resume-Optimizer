"use client";

import { motion } from 'framer-motion';
import { User, Mail, Shield, Zap, Clock, FileText, Settings, ChevronRight, CreditCard, Loader2 } from 'lucide-react';
import { useOptimizerStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { BentoCard } from '@/components/ui/Bento';
import { MeshBackground } from '@/components/ui/PremiumShell';
import { api } from '@/lib/api';
import { useState } from 'react';

export default function AccountPage() {
    const { user } = useOptimizerStore();
    const [isUpgrading, setIsUpgrading] = useState(false);

    const handleUpgrade = async () => {
        setIsUpgrading(true);
        try {
            const result = await api.createCheckoutSession();
            if (!result.success) {
                alert(result.error || 'Failed to start checkout. Check Stripe configuration.');
                return;
            }

            if (result.data.url) {
                window.location.href = result.data.url;
            } else {
                alert('Checkout URL not found. Please try again.');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsUpgrading(false);
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <MeshBackground />
                <div className="text-center">
                    <h1 className="text-2xl font-black mb-4">Please sign in to view your account</h1>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen p-8 lg:p-12 xl:pl-32">
            <MeshBackground />

            <div className="max-w-6xl mx-auto space-y-12">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-5xl font-black tracking-tight text-gray-900 dark:text-white"
                        >
                            Your Profile
                        </motion.h1>
                        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-2">Manage your evolution</p>
                    </div>
                </div>

                {/* Main Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* User Info Card */}
                    <BentoCard className="md:col-span-2 p-8">
                        <div className="flex items-start justify-between">
                            <div className="flex gap-6 items-center">
                                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl">
                                    <User className="w-10 h-10 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900 dark:text-white">{user.name}</h2>
                                    <div className="flex items-center gap-2 text-gray-500 text-sm font-medium mt-1">
                                        <Mail className="w-4 h-4" />
                                        {user.email}
                                    </div>
                                </div>
                            </div>
                            <button className="px-4 py-2 bg-gray-100 dark:bg-white/5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">
                                Edit Profile
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-8">
                            <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-transparent hover:border-blue-500/20 transition-all">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Account Created</p>
                                <p className="text-sm font-bold">January 2026</p>
                            </div>
                            <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-transparent hover:border-blue-500/20 transition-all">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Security Level</p>
                                <div className="flex items-center gap-2 text-green-500">
                                    <Shield className="w-4 h-4" />
                                    <p className="text-sm font-bold uppercase tracking-widest">Enhanced</p>
                                </div>
                            </div>
                        </div>
                    </BentoCard>

                    {/* Subscription Status */}
                    <BentoCard className="p-8 group">
                        <div className="flex flex-col h-full">
                            <div className="flex items-center justify-between mb-6">
                                <Zap className={cn(
                                    "w-8 h-8",
                                    user.subscription_tier === 'pro' ? "text-amber-500 fill-amber-500" : "text-gray-400"
                                )} />
                                <span className={cn(
                                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm",
                                    user.subscription_tier === 'pro'
                                        ? "bg-amber-500 text-white"
                                        : "bg-gray-100 dark:bg-white/10 text-gray-500"
                                )}>
                                    {user.subscription_tier}
                                </span>
                            </div>

                            <h3 className="text-xl font-black mb-2">
                                {user.subscription_tier === 'pro' ? 'Pro Member' : 'Free Plan'}
                            </h3>
                            <p className="text-xs text-gray-500 font-bold mb-auto">
                                {user.subscription_tier === 'pro'
                                    ? 'Unlimited AI analysis and high-fidelity exports enabled.'
                                    : 'Limit of 3 analyses per day. Upgrade for unlimited power.'}
                            </p>

                            <button
                                onClick={handleUpgrade}
                                disabled={isUpgrading || user.subscription_tier === 'pro'}
                                className={cn(
                                    "w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest mt-6 transition-all shadow-xl flex items-center justify-center gap-2",
                                    user.subscription_tier === 'pro'
                                        ? "bg-gray-100 dark:bg-white/5 text-gray-400 cursor-not-allowed"
                                        : "bg-blue-600 text-white hover:scale-[1.02] active:scale-95"
                                )}
                            >
                                {isUpgrading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : user.subscription_tier === 'pro' ? (
                                    'Active Subscription'
                                ) : (
                                    'Upgrade to Pro'
                                )}
                            </button>
                        </div>
                    </BentoCard>

                    {/* Recent Activity */}
                    <BentoCard className="md:col-span-3 p-8">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <Clock className="w-5 h-5 text-gray-400" />
                                <h3 className="text-lg font-black uppercase tracking-widest text-xs">Recent Activity</h3>
                            </div>
                            <button className="text-xs font-black text-blue-500 hover:text-blue-600 transition-colors uppercase tracking-widest">
                                View All
                            </button>
                        </div>

                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-white/5 rounded-2xl hover:bg-gray-100 dark:hover:bg-white/10 transition-all cursor-pointer group">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-white dark:bg-black rounded-xl">
                                            <FileText className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold">Software Engineer Resume</p>
                                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Analyzed 2 hours ago</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-all transform group-hover:translate-x-1" />
                                </div>
                            ))}
                        </div>
                    </BentoCard>

                </div>
            </div>
        </main>
    );
}

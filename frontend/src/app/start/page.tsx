"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, FileText, CheckCircle, AlertCircle, ArrowRight, Upload, Sparkles, RefreshCw } from 'lucide-react';
import { ResumeParser } from '@/components/resume/ResumeParser';
import { useOptimizerStore } from '@/lib/store';
import { api } from '@/lib/api';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { StepProgress } from '@/components/shared/StepProgress';

import { BentoCard } from '@/components/ui/Bento';

export default function StartPage() {
    const router = useRouter();
    const {
        resumeText,
        jobDescription,
        setResumeText,
        setJobDescription,
        analyzeResume,
        isAnalyzing,
        error: storeError,
        setError: setStoreError
    } = useOptimizerStore();

    const [localError, setLocalError] = useState<string | null>(null);
    const [backendStatus, setBackendStatus] = useState<'checking' | 'up' | 'down'>('checking');

    useEffect(() => {
        const checkHealth = async () => {
            const result = await api.checkHealth();
            if (result.success) {
                setBackendStatus('up');
            } else {
                setBackendStatus('down');
            }
        };
        checkHealth();
    }, []);

    const handleParseComplete = (text: string) => {
        setResumeText(text, true);
        localStorage.setItem('resumeText', text);
        setLocalError(null);
        setStoreError(null);
    };

    const handleError = (msg: string) => {
        setLocalError(msg);
        setResumeText('');
    };

    const handleAnalyze = async () => {
        const error = !resumeText ? 'Please upload your resume first.' :
            !jobDescription.trim() ? 'Please provide a job description.' : null;

        if (error) {
            setLocalError(error);
            return;
        }

        setLocalError(null);
        setStoreError(null);
        localStorage.setItem('jobDescription', jobDescription);

        await analyzeResume();

        const state = useOptimizerStore.getState();
        if (!state.error && state.analysis) {
            router.push('/editor');
        }
    };

    const displayError = localError || storeError;

    return (
        <div className="min-h-screen xl:pl-32 pb-12">
            <motion.nav
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="p-6 px-12"
            >
                <Link
                    href="/"
                    className="flex items-center gap-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Return to Base</span>
                </Link>
            </motion.nav>

            <main className="max-w-7xl mx-auto px-12">
                <div className="flex flex-col gap-12">
                    <div className="flex flex-col gap-4">
                        <StepProgress currentStep="upload" className="mb-0 !p-0 !max-w-none" />
                        <h1 className="text-6xl font-black tracking-tighter text-gray-900 dark:text-white">
                            Initialize <span className="text-blue-500">Analysis.</span>
                        </h1>
                        <p className="text-gray-500 font-medium max-w-xl">
                            Our AI scanning engine will cross-reference your experience against 30+ ATS checkpoints in real-time.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column: Upload */}
                        <div className="lg:col-span-5 space-y-8">
                            <BentoCard
                                title="Primary Document"
                                badge={resumeText ? 'Uploaded' : 'Required'}
                                className={cn("min-h-[300px] flex flex-col justify-center", resumeText && "bg-green-500/5 border-green-500/20")}
                            >
                                {!resumeText ? (
                                    <ResumeParser onParseComplete={handleParseComplete} onError={handleError} />
                                ) : (
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-green-500 text-white rounded-2xl shadow-[0_10px_30px_rgba(34,197,94,0.3)]">
                                                <CheckCircle className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 dark:text-white">Data Extraction Success</h3>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Ready for Semantic Matching</p>
                                            </div>
                                        </div>
                                        <div className="p-4 bg-white/50 dark:bg-black/20 rounded-2xl border border-gray-100 dark:border-white/5 font-mono text-[10px] text-gray-500 line-clamp-6">
                                            {resumeText}
                                        </div>
                                        <button
                                            onClick={() => setResumeText('')}
                                            className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] hover:text-blue-600 transition-colors"
                                        >
                                            Reset Document
                                        </button>
                                    </div>
                                )}
                            </BentoCard>

                            {displayError && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex gap-3 text-rose-600 dark:text-rose-400"
                                >
                                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                    <p className="text-xs font-bold leading-relaxed">{displayError}</p>
                                </motion.div>
                            )}
                        </div>

                        {/* Right Column: Context */}
                        <div className="lg:col-span-7 space-y-8">
                            <BentoCard title="Analysis Context" className="h-full">
                                <div className="space-y-6">
                                    <div className="flex flex-col gap-2">
                                        <label className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                            <Sparkles className="w-4 h-4 text-blue-500" />
                                            Paste Job Description
                                        </label>
                                        <textarea
                                            rows={12}
                                            className="w-full bg-gray-50 dark:bg-black/20 rounded-3xl border-2 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-black/40 transition-all p-6 text-sm font-medium resize-none placeholder:text-gray-300 dark:placeholder:text-gray-700"
                                            placeholder="The full job posting content goes here..."
                                            value={jobDescription}
                                            onChange={(e) => setJobDescription(e.target.value)}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between gap-4 pt-4 border-t border-gray-100 dark:border-white/5">
                                        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-white/5 rounded-full">
                                            <div className={cn("w-2 h-2 rounded-full", backendStatus === 'up' ? "bg-green-500" : "bg-yellow-500")} />
                                            <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
                                                AI Processor: {backendStatus === 'up' ? 'Online' : 'Restricted'}
                                            </span>
                                        </div>

                                        <button
                                            onClick={handleAnalyze}
                                            disabled={isAnalyzing}
                                            className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-10 py-5 rounded-[2rem] font-black text-sm transition-all hover:scale-105 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] hover:shadow-blue-500/30 flex items-center gap-3 disabled:opacity-50"
                                        >
                                            {isAnalyzing ? (
                                                <>
                                                    <RefreshCw className="w-5 h-5 animate-spin" />
                                                    Initializing...
                                                </>
                                            ) : (
                                                <>
                                                    Run Semantic Audit
                                                    <ArrowRight className="w-5 h-5" />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </BentoCard>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Download, FileText, CheckCircle,
    Settings, Award, BarChart3, Clock,
    Hash, ShieldCheck, Layout, RefreshCw
} from 'lucide-react';
import { generateFullReport, type ATSReport } from '@/lib/analysis/report';
import { downloadAsTxt, downloadAsPdf } from '@/lib/utils/export';
import { RESUME_PRESETS, DEFAULT_PRESET, ATSCanonicalRenderer } from '@/lib/templates/registry';
import { parseToCanonical } from '@/lib/templates/parser';
import { cn } from '@/lib/utils';
import { useOptimizerStore } from '@/lib/store';
import { StepProgress } from '@/components/shared/StepProgress';

import { BentoCard } from '@/components/ui/Bento';

export default function ExportPage() {
    const router = useRouter();
    const {
        resumeText,
        jobDescription,
        analysis,
        initializeStore,
        analyzeResume,
        reset
    } = useOptimizerStore();

    const [report, setReport] = useState<ATSReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedPresetId, setSelectedPresetId] = useState<string>(DEFAULT_PRESET.id);

    useEffect(() => {
        const loadExportData = async () => {
            const storedResume = localStorage.getItem('resumeText');
            const storedJD = localStorage.getItem('jobDescription');
            const storedPresetId = localStorage.getItem('selectedPresetId');

            if (!storedResume || !storedJD) {
                router.push('/start');
                return;
            }

            initializeStore(storedResume, storedJD);
            if (storedPresetId) setSelectedPresetId(storedPresetId);

            try {
                const fullReport = generateFullReport(storedResume, storedJD);
                setReport(fullReport);

                if (!analysis) {
                    await analyzeResume();
                }
            } catch (err) {
                console.error("Failed to load export data:", err);
            } finally {
                setLoading(false);
            }
        };

        loadExportData();
    }, [router, initializeStore, analyzeResume, analysis]);

    const handleDownloadPdf = () => {
        downloadAsPdf(resumeText, selectedPresetId);
    };

    const handleDownloadTxt = () => {
        downloadAsTxt(resumeText);
    };

    if (loading || !report) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-4"
                >
                    <RefreshCw className="w-12 h-12 animate-spin text-blue-600" />
                    <p className="text-gray-600 dark:text-gray-300 font-medium">Finalizing Your Report...</p>
                </motion.div>
            </div>
        );
    }

    const preset = RESUME_PRESETS.find(p => p.id === selectedPresetId)?.preset || DEFAULT_PRESET.preset;
    const canonicalData = parseToCanonical(resumeText);

    return (
        <div className="min-h-screen xl:pl-32 pb-12">
            <motion.nav
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex items-center justify-between p-6 px-12 sticky top-0 z-40"
            >
                <div className="flex items-center gap-6">
                    <Link
                        href="/editor"
                        className="flex items-center gap-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Editor Base</span>
                    </Link>
                    <div className="h-6 w-px bg-gray-200 dark:bg-gray-800" />
                    <StepProgress currentStep="export" className="mb-0 !p-0 !max-w-none" />
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleDownloadTxt}
                        className="bg-white/50 dark:bg-white/5 text-gray-900 dark:text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 border border-gray-200 dark:border-white/5 flex items-center gap-2"
                    >
                        <FileText className="w-4 h-4" />
                        Plain Text
                    </button>
                    <button
                        onClick={handleDownloadPdf}
                        className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 shadow-xl hover:shadow-blue-500/20 flex items-center gap-2"
                    >
                        <Download className="w-4 h-4" />
                        Download PDF
                    </button>
                </div>
            </motion.nav>

            <main className="max-w-7xl mx-auto px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">

                {/* Statistics Column */}
                <div className="lg:col-span-4 space-y-6">
                    <BentoCard title="ATS Compatibility" badge="Verified" className="!p-8">
                        <div className="flex flex-col items-center text-center py-4">
                            <div className="relative mb-6">
                                <motion.div
                                    initial={{ rotate: -90, opacity: 0 }}
                                    animate={{ rotate: 0, opacity: 1 }}
                                    className="w-32 h-32 rounded-full border-[10px] border-blue-500/10 flex items-center justify-center"
                                >
                                    <span className="text-4xl font-black tabular-nums">{analysis?.overallMatch || 0}%</span>
                                </motion.div>
                                <div className="absolute -top-2 -right-2 p-2 bg-blue-500 text-white rounded-xl shadow-lg">
                                    <Award className="w-4 h-4" />
                                </div>
                            </div>
                            <h3 className="text-lg font-bold mb-2">Optimization Result</h3>
                            <p className="text-xs text-gray-500 font-medium leading-relaxed">
                                {analysis?.explanation}
                            </p>
                        </div>

                        <div className="space-y-4 mt-8">
                            {[
                                { label: 'Semantic Match', val: report.scoreBreakdown.skills, color: 'bg-blue-500' },
                                { label: 'ATS Structure', val: report.scoreBreakdown.structure, color: 'bg-emerald-500' },
                                { label: 'Content Integrity', val: report.scoreBreakdown.integrity, color: 'bg-purple-500' }
                            ].map((s, i) => (
                                <div key={i} className="space-y-1.5">
                                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-gray-400">
                                        <span>{s.label}</span>
                                        <span>{s.val}%</span>
                                    </div>
                                    <div className="h-1.5 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${s.val}%` }}
                                            className={cn("h-full rounded-full", s.color)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </BentoCard>

                    <BentoCard title="Document Metadata" delay={0.1}>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { icon: Hash, label: 'Words', val: report.wordCount },
                                { icon: BarChart3, label: 'Bullets', val: report.bulletPointCount },
                                { icon: Clock, label: 'Read Time', val: `${report.readingTime}m` },
                                { icon: ShieldCheck, label: 'Contact', val: report.hasContactInfo ? 'OK' : 'MISSING' }
                            ].map((stat, i) => (
                                <div key={i} className="p-4 bg-gray-100 dark:bg-white/5 rounded-2xl border border-gray-200 dark:border-white/5">
                                    <stat.icon className="w-4 h-4 text-blue-500 mb-2" />
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                    <p className="text-sm font-black">{stat.val}</p>
                                </div>
                            ))}
                        </div>
                    </BentoCard>

                    <BentoCard title="Mission Summary" delay={0.2} className="!bg-emerald-600 !text-white !p-8 shadow-emerald-500/30">
                        <div className="flex flex-col gap-6">
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold leading-tight">All Systems Green</h3>
                                <p className="text-xs text-emerald-100 font-medium">Your profile now resonates with the job's semantic core.</p>
                            </div>

                            <button
                                onClick={() => {
                                    reset();
                                    router.push('/');
                                }}
                                className="w-full h-14 bg-white text-emerald-600 rounded-2xl font-black text-sm flex items-center justify-center gap-3 transition-all hover:scale-[1.03] active:scale-95 shadow-xl hover:shadow-white/20"
                            >
                                <CheckCircle className="w-5 h-5" />
                                Terminate Session
                            </button>
                        </div>
                    </BentoCard>
                </div>

                {/* Document Canvas */}
                <div className="lg:col-span-8 relative">
                    <div className="sticky top-24">
                        <div className="flex items-center gap-3 mb-4 px-4">
                            <Layout className="w-4 h-4 text-blue-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Master Optimized Document</span>
                        </div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] dark:shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] overflow-hidden"
                        >
                            <div className="p-1">
                                <ATSCanonicalRenderer resume={canonicalData} preset={preset} />
                            </div>
                        </motion.div>
                    </div>
                </div>

            </main>
        </div>
    );
}

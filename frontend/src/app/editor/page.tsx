"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle, RefreshCw, TrendingUp, Award, Zap, Sparkles, ArrowRight, Layout } from 'lucide-react';
import { type SemanticAnalysis, api } from '@/lib/api';
import type { Suggestion } from '@/lib/ai/constraints';
import { SuggestionCard } from '@/components/editor/SuggestionCard';
import { PresetSelector } from '@/components/editor/PresetSelector';
import { UndoRedoControls } from '@/components/editor/UndoRedoControls';
import { useOptimizerStore } from '@/lib/store';
import { RESUME_PRESETS, DEFAULT_PRESET, ATSCanonicalRenderer } from '@/lib/templates/registry';
import { parseToCanonical } from '@/lib/templates/parser';
import { StepProgress } from '@/components/shared/StepProgress';
import { cn } from '@/lib/utils';

import { BentoCard, ScanBeam } from '@/components/ui/Bento';
import { ScoreDistribution } from '@/components/editor/ScoreDistribution';

export default function EditorPage() {
    const router = useRouter();
    const {
        resumeText,
        jobDescription,
        analysis,
        suggestions,
        isAnalyzing,
        isGeneratingSuggestions,
        error,
        initializeStore,
        analyzeResume,
        generateSuggestions,
        acceptSuggestion,
        setSuggestions,
        undo,
        redo,
        reset
    } = useOptimizerStore();

    const [loading, setLoading] = useState(true);
    const [selectedPresetId, setSelectedPresetId] = useState<string>(DEFAULT_PRESET.id);
    const [showMachineView, setShowMachineView] = useState(false);
    const [showRecruiterEye, setShowRecruiterEye] = useState(false);

    const handlePresetSelect = (id: string) => {
        setSelectedPresetId(id);
        localStorage.setItem('selectedPresetId', id);
    };

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                undo();
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
                e.preventDefault();
                redo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo, redo]);

    useEffect(() => {
        const loadInitialData = async () => {
            const storedResume = localStorage.getItem('resumeText');
            const storedJD = localStorage.getItem('jobDescription');
            const storedPresetId = localStorage.getItem('selectedPresetId');

            if (!storedResume || !storedJD) {
                router.push('/start');
                return;
            }

            initializeStore(storedResume, storedJD);
            if (storedPresetId) setSelectedPresetId(storedPresetId);

            if (!analysis) {
                // Using the store's analyzeResume which now handles ApiResult internally
                await analyzeResume();
            }
            setLoading(false);
        };

        loadInitialData();
    }, [router, initializeStore, analyzeResume, analysis, resumeText, jobDescription]);

    const handleRejectSuggestion = (suggestion: Suggestion) => {
        setSuggestions(suggestions.filter((s: Suggestion) => s !== suggestion));
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-4"
                >
                    <RefreshCw className="w-12 h-12 animate-spin text-blue-600" />
                    <p className="text-gray-600 dark:text-gray-300 font-medium">Scanning Resume Deeply...</p>
                </motion.div>
            </div>
        );
    }

    const scoreColor = analysis && analysis.overallMatch >= 80 ? "text-green-500" :
        analysis && analysis.overallMatch >= 50 ? "text-yellow-500" :
            "text-red-500";

    return (
        <div className="min-h-screen flex flex-col xl:pl-32 pb-12">
            {/* Minimal Sticky Nav */}
            <motion.nav
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex items-center justify-between p-6 px-12 sticky top-0 z-40"
            >
                <div className="flex items-center gap-6">
                    <StepProgress currentStep="optimize" className="mb-0 !p-0 !max-w-none" />
                    <div className="h-6 w-px bg-gray-200 dark:bg-gray-800" />
                    <UndoRedoControls />
                </div>

                {analysis && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-6"
                    >
                        <Link
                            href="/export"
                            className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-3 rounded-2xl font-black text-sm transition-all hover:scale-105 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)] hover:shadow-blue-500/20 flex items-center gap-2"
                        >
                            Finalize Report
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </motion.div>
                )}
            </motion.nav>

            <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 px-12">

                {/* Dashboard Panel */}
                <div className="lg:col-span-5 xl:col-span-4 space-y-6">
                    {/* Primary Score Bento */}
                    <BentoCard
                        title="Analysis Score"
                        badge={analysis?.overallMatch ? (analysis.overallMatch >= 80 ? 'Optimal' : analysis.overallMatch >= 50 ? 'Competitive' : 'Action Required') : ''}
                        className="!p-8"
                    >
                        <div className="flex flex-col gap-8">
                            <div className="flex items-start justify-between">
                                <div className="flex flex-col">
                                    <span className={cn("text-7xl font-black tracking-tighter tabular-nums", scoreColor)}>
                                        {analysis?.overallMatch || 0}%
                                    </span>
                                    {analysis?.explanation && (
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-4 leading-relaxed max-w-[200px]">
                                            {analysis.explanation}
                                        </p>
                                    )}
                                </div>

                                {/* Detailed Score Breakdown */}
                                {analysis?.scoreBreakdown && (
                                    <ScoreDistribution breakdown={analysis.scoreBreakdown} className="w-[140px] flex-shrink-0" />
                                )}
                            </div>

                            <div className="space-y-2">
                                <div className="h-3 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden border border-gray-200 dark:border-white/5">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${analysis?.overallMatch || 0}%` }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                        className={cn("h-full rounded-full shadow-[0_0_15px_rgba(0,0,0,0.2)]",
                                            analysis && analysis.overallMatch >= 80 ? "bg-gradient-to-r from-green-400 to-emerald-500 shadow-green-500/20" :
                                                analysis && analysis.overallMatch >= 50 ? "bg-gradient-to-r from-yellow-400 to-orange-500 shadow-yellow-500/20" :
                                                    "bg-gradient-to-r from-red-400 to-rose-500 shadow-red-500/20"
                                        )}
                                    />
                                </div>
                            </div>
                        </div>
                    </BentoCard>

                    <div className="grid grid-cols-1 gap-6">
                        <div className="grid grid-cols-2 gap-4">
                            <BentoCard title="Strengths" delay={0.1} className="!p-6 h-fit min-h-[160px]">
                                <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-hidden">
                                    {analysis?.matchedConcepts.slice(0, 10).map((c: string, i: number) => (
                                        <span key={i} className="text-[9px] font-bold px-2 py-1 bg-green-500/5 text-green-600 dark:text-green-400 rounded-lg border border-green-500/10 whitespace-nowrap">
                                            {c}
                                        </span>
                                    ))}
                                    {analysis && analysis.matchedConcepts.length > 10 && (
                                        <span className="text-[8px] font-black text-gray-400 mt-1 uppercase">+{analysis.matchedConcepts.length - 10} more</span>
                                    )}
                                </div>
                            </BentoCard>

                            <BentoCard title="Gaps" delay={0.2} className="!p-6 h-fit min-h-[160px]">
                                <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-hidden">
                                    {analysis?.missingConcepts.technical.slice(0, 8).map((c: string, i: number) => (
                                        <span key={i} className="text-[9px] font-bold px-2 py-1 bg-red-500/5 text-red-600 dark:text-red-400 rounded-lg border border-red-500/10 whitespace-nowrap">
                                            {c}
                                        </span>
                                    ))}
                                    {analysis && analysis.missingConcepts.technical.length > 8 && (
                                        <span className="text-[8px] font-black text-gray-400 mt-1 uppercase">+{analysis.missingConcepts.technical.length - 8} more</span>
                                    )}
                                </div>
                            </BentoCard>
                        </div>

                        {/* Layer 2: Search Visibility (Deterministic Insights) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <BentoCard title="JD Intelligence" delay={0.3} className="!p-6 h-full">
                                {analysis?.jdDNA ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Tone Profile</span>
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-lg text-[9px] font-black uppercase",
                                                analysis.jdDNA.tone === 'technical' ? "bg-blue-500/10 text-blue-600" :
                                                    analysis.jdDNA.tone === 'leadership' ? "bg-purple-500/10 text-purple-600" :
                                                        "bg-amber-500/10 text-amber-600"
                                            )}>
                                                {analysis.jdDNA.tone}
                                            </span>
                                        </div>
                                        <div className="space-y-2">
                                            {analysis.jdDNA.focusPoints.map((point, i) => (
                                                <div key={i} className="flex gap-2 text-[10px] font-bold text-gray-600 dark:text-gray-400">
                                                    <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                                                    {point}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3 text-gray-400 py-4 opacity-50">
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        <span className="text-[9px] font-bold uppercase tracking-widest">Decoding DNA...</span>
                                    </div>
                                )}
                            </BentoCard>

                            <BentoCard title="Skill Pivots" delay={0.3} className="!p-6 h-full border-blue-100 dark:border-blue-900/30">
                                <div className="space-y-3">
                                    {analysis?.skillPivots && analysis.skillPivots.length > 0 ? (
                                        analysis.skillPivots.slice(0, 2).map((pivot, i) => (
                                            <div key={i} className="p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100/50 dark:border-blue-800/30 space-y-1">
                                                <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">
                                                    <span>Missing: {pivot.missing}</span>
                                                    <ArrowRight className="w-2.5 h-2.5" />
                                                    <span>Use: {pivot.substitute}</span>
                                                </div>
                                                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-tight font-medium italic">"{pivot.bridgingPhrase}"</p>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-[10px] text-gray-400 font-bold uppercase italic opacity-50 text-center py-6">No bridge needed for this match.</div>
                                    )}
                                </div>
                            </BentoCard>
                        </div>

                        <BentoCard title="Search Visibility" delay={0.3}>
                            <div className="space-y-4">
                                {analysis?.visibilityInsights && analysis.visibilityInsights.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {analysis.visibilityInsights.map((insight, i) => (
                                            <div key={i} className="flex gap-3 text-blue-600 dark:text-blue-400 bg-blue-500/5 p-3 rounded-xl border border-blue-500/10 h-full">
                                                <Zap className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                                <span className="text-[10px] font-bold leading-snug">{insight}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : analysis ? (
                                    <div className="flex items-center gap-3 text-gray-400">
                                        <div className="w-4 h-4 rounded-full border border-dashed border-gray-300" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest italic opacity-60">No specific search insights for this role.</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3 text-gray-400">
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Gleaning Recruiter Insights...</span>
                                    </div>
                                )}
                            </div>
                        </BentoCard>

                        {/* AI Optimization Bento */}
                        <BentoCard title="AI Content Tuner" delay={0.3} className="!bg-blue-600 dark:!bg-blue-600 !text-white !p-8 shadow-blue-500/20">
                            <div className="flex flex-col gap-6">
                                <div className="space-y-2">
                                    <h3 className="text-xl font-bold leading-tight">Apply Semantic Enhancements</h3>
                                    <p className="text-xs text-blue-100 font-medium">Inject high-impact keywords into your experience naturally.</p>
                                </div>

                                <button
                                    onClick={generateSuggestions}
                                    disabled={isGeneratingSuggestions || isAnalyzing}
                                    className="w-full h-14 bg-white text-blue-600 rounded-2xl font-black text-sm flex items-center justify-center gap-3 transition-all hover:scale-[1.03] active:scale-95 shadow-xl hover:shadow-white/20 disabled:opacity-50"
                                >
                                    {isGeneratingSuggestions ? (
                                        <RefreshCw className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            <Sparkles className="w-5 h-5" />
                                            Generate Suggestions
                                        </>
                                    )}
                                </button>
                            </div>
                        </BentoCard>

                        {/* Suggestions Scroll Area */}
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            <AnimatePresence mode="popLayout" initial={false}>
                                {suggestions.map((suggestion, idx) => (
                                    <SuggestionCard
                                        key={suggestion.id}
                                        suggestion={suggestion}
                                        index={idx}
                                        onAccept={() => acceptSuggestion(suggestion)}
                                        onReject={() => handleRejectSuggestion(suggestion)}
                                        disabled={isAnalyzing}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>

                        {/* Style Bento */}
                        <BentoCard title="Resume Style" delay={0.4}>
                            <PresetSelector
                                selectedPresetId={selectedPresetId}
                                onSelect={handlePresetSelect}
                            />
                        </BentoCard>

                        {/* Layer 1: Parse Safety (Structural Health) */}
                        {(() => {
                            const canonicalData = parseToCanonical(resumeText);
                            if (canonicalData.structuralRisks && canonicalData.structuralRisks.length > 0) {
                                return (
                                    <BentoCard title="Structural Health" className="!bg-orange-50/50 dark:!bg-orange-500/5 border-orange-200 dark:border-orange-500/20" delay={0.5}>
                                        <div className="space-y-3">
                                            {canonicalData.structuralRisks.map((risk, i) => (
                                                <div key={i} className="flex gap-3 text-orange-600 dark:text-orange-400">
                                                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                                    <span className="text-[10px] font-bold leading-tight">{risk}</span>
                                                </div>
                                            ))}
                                            <p className="text-[9px] text-gray-500 font-medium italic mt-2">These issues may prevent recruiters from finding your resume in their systems.</p>
                                        </div>
                                    </BentoCard>
                                );
                            }
                            return (
                                <BentoCard title="Structural Health" className="!bg-green-50/50 dark:!bg-green-500/5 border-green-200 dark:border-green-500/20" delay={0.5}>
                                    <div className="flex items-center gap-3 text-green-600 dark:text-green-400">
                                        <CheckCircle className="w-4 h-4" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">ATS-Safe Structure Confirmed</span>
                                    </div>
                                </BentoCard>
                            );
                        })()}
                    </div>
                </div>

                {/* Preview Panel (The Canvas) */}
                <div className="lg:col-span-7 xl:col-span-8 relative">
                    <div className="sticky top-24">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] dark:shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] overflow-hidden relative"
                        >
                            {/* Scanning Animation */}
                            {isAnalyzing && <ScanBeam />}

                            <div className={cn("p-1 transition-opacity relative", isAnalyzing && "opacity-50")}>
                                {(() => {
                                    if (showMachineView) {
                                        return (
                                            <div className="p-12 font-mono text-[11px] leading-relaxed text-gray-500 bg-[#f8f9fa] min-h-[1056px] whitespace-pre-wrap selection:bg-blue-100 selection:text-blue-900">
                                                <div className="mb-8 p-4 bg-blue-50 border border-blue-100 text-blue-700 rounded-lg flex items-center gap-3">
                                                    <Layout className="w-4 h-4" />
                                                    <span className="font-bold uppercase tracking-wider text-[9px]">Machine Transparency Active: Showing raw text as seen by ATS algorithms.</span>
                                                </div>
                                                {resumeText}
                                            </div>
                                        );
                                    }
                                    const preset = RESUME_PRESETS.find(p => p.id === selectedPresetId)?.preset || DEFAULT_PRESET.preset;
                                    const canonicalData = parseToCanonical(resumeText);
                                    return (
                                        <div className="relative">
                                            {/* Recruiter Heatmap Overlay */}
                                            <AnimatePresence>
                                                {showRecruiterEye && (
                                                    <motion.div
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        exit={{ opacity: 0 }}
                                                        className="absolute inset-0 z-10 pointer-events-none overflow-hidden"
                                                    >
                                                        {/* Top Heat (Contact/Title) */}
                                                        <div className="absolute top-0 left-0 w-full h-32 bg-red-400/10 blur-[60px]" />
                                                        {/* Experience Headings (F-Pattern) */}
                                                        <div className="absolute top-48 left-12 w-48 h-12 bg-orange-400/15 blur-[40px]" />
                                                        <div className="absolute top-[400px] left-12 w-48 h-12 bg-orange-400/10 blur-[40px]" />
                                                        {/* Skills Section (Visual Anchor) */}
                                                        <div className="absolute bottom-48 right-12 w-64 h-32 bg-blue-400/10 blur-[50px]" />

                                                        {/* Focal Point Indicator */}
                                                        <motion.div
                                                            animate={{
                                                                top: [100, 200, 450, 800, 100],
                                                                left: [100, 150, 120, 300, 100]
                                                            }}
                                                            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                                            className="absolute w-24 h-24 rounded-full border border-red-500/20 bg-red-500/5 blur-xl"
                                                        />

                                                        <div className="absolute top-8 right-8 bg-red-600 text-white px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2">
                                                            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                                            Simulating First 6 Seconds
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                            <ATSCanonicalRenderer resume={canonicalData} preset={preset} />
                                        </div>
                                    );
                                })()}
                            </div>

                            {/* Status Indicator & View Toggle */}
                            <div className="absolute bottom-6 left-6 flex items-center gap-2 z-20">
                                <div className="flex items-center gap-3 px-4 py-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-full shadow-2xl">
                                    <div className={isAnalyzing ? "w-3 h-3 bg-blue-500 rounded-full animate-pulse" : "w-3 h-3 bg-green-500 rounded-full"} />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                                        {isAnalyzing ? "Scanning System Data..." : "Ready Primary Document"}
                                    </span>
                                </div>
                                <button
                                    onClick={() => setShowMachineView(!showMachineView)}
                                    className={cn(
                                        "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border shadow-2xl backdrop-blur-xl",
                                        showMachineView
                                            ? "bg-blue-600 text-white border-blue-500 shadow-blue-500/20"
                                            : "bg-white/90 dark:bg-gray-900/90 text-gray-500 border-gray-200 dark:border-gray-800 hover:bg-gray-50"
                                    )}
                                >
                                    <Layout className="w-3 h-3" />
                                    {showMachineView ? "Exit Machine View" : "Machine View"}
                                </button>
                                <button
                                    onClick={() => setShowRecruiterEye(!showRecruiterEye)}
                                    className={cn(
                                        "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border shadow-2xl backdrop-blur-xl",
                                        showRecruiterEye
                                            ? "bg-red-600 text-white border-red-500 shadow-red-500/20"
                                            : "bg-white/90 dark:bg-gray-900/90 text-gray-500 border-gray-200 dark:border-gray-800 hover:bg-gray-50"
                                    )}
                                >
                                    <TrendingUp className="w-3 h-3" />
                                    {showRecruiterEye ? "Exit Recruiter's Eye" : "Recruiter's Eye"}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main >
        </div >
    );
}

"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Lightbulb, ArrowRight, RefreshCw, Copy, TrendingUp } from 'lucide-react';
import type { Suggestion } from '@/lib/ai/constraints';
import { cn } from '@/lib/utils';

interface SuggestionCardProps {
    suggestion: Suggestion;
    index: number;
    onAccept: () => void;
    onReject: () => void;
    disabled?: boolean;
}

export function SuggestionCard({ suggestion, index, onAccept, onReject, disabled }: SuggestionCardProps) {
    const [copied, setCopied] = useState(false);
    const isHighConfidence = suggestion.confidence === 'high';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
                "p-5 bg-white dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700/50 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group",
                disabled && "opacity-75"
            )}
        >
            {/* Confidence Bar at Top */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gray-100 dark:bg-gray-700">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: isHighConfidence ? '100%' : '60%' }}
                    className={cn(
                        "h-full rounded-r-full shadow-[0_0_8px_rgba(34,197,94,0.4)]",
                        isHighConfidence ? "bg-green-500" : "bg-yellow-500"
                    )}
                />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-800/50 shadow-inner">
                        <Lightbulb className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                        <span className="text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest block mb-0.5">
                            Semantic Optimization
                        </span>
                        <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            Enhance "{suggestion.keyword}"
                        </h4>
                    </div>
                </div>
                <div className={cn(
                    "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-tighter border",
                    isHighConfidence
                        ? "bg-green-50 text-green-700 border-green-100 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800"
                        : "bg-yellow-50 text-yellow-700 border-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800"
                )}>
                    {suggestion.confidence} match
                </div>
            </div>

            {/* Diff View */}
            <div className="space-y-3 mb-5 px-1">
                {/* Content Difference Section */}
                <div className="bg-gray-50/50 dark:bg-gray-900/30 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 space-y-4 mb-6">
                    <div>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Original Context</span>
                        <p className="text-[13px] text-gray-500 line-through decoration-red-500/30 leading-relaxed font-medium">
                            {suggestion.original}
                        </p>
                    </div>

                    <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest block mb-2">Optimized Suggestion</span>
                        <p className="text-[14px] text-gray-900 dark:text-gray-100 leading-relaxed font-bold">
                            {(() => {
                                // Simple word-level diff highlighting for the keyword
                                const words = suggestion.suggested.split(' ');
                                return words.map((word, i) => {
                                    const isKeyword = word.toLowerCase().includes(suggestion.keyword.toLowerCase());
                                    return (
                                        <span key={i} className={cn(isKeyword && "bg-blue-500/10 text-blue-600 px-1 rounded dark:bg-blue-400/10 dark:text-blue-400")}>
                                            {word}{' '}
                                        </span>
                                    );
                                });
                            })()}
                        </p>
                    </div>
                </div>

                {/* Context */}
                <div className="space-y-2 mb-6">
                    {suggestion.metricQuestion && (
                        <div className="flex items-start gap-2 p-3 bg-amber-50/50 dark:bg-amber-900/10 rounded-xl border border-amber-200/50 dark:border-amber-800/30">
                            <TrendingUp className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 mt-1 flex-shrink-0" />
                            <div className="space-y-1">
                                <span className="text-[9px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest block">Metric Hunter: Probing for numbers</span>
                                <p className="text-[11px] text-gray-700 dark:text-gray-300 leading-relaxed font-bold">
                                    {suggestion.metricQuestion}
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="flex items-start gap-2 p-3 bg-blue-50/30 dark:bg-blue-900/10 rounded-xl border border-blue-100/50 dark:border-blue-800/30">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                        <p className="text-[11px] text-gray-700 dark:text-gray-300 leading-relaxed font-semibold">
                            <span className="text-blue-600 dark:text-blue-400">Recruiter Context:</span> {suggestion.whyItHelps || 'This rephrasing emphasizes your direct impact.'}
                        </p>
                    </div>

                    <div className="flex items-start gap-2 p-2 bg-gray-50/50 dark:bg-gray-900/20 rounded-xl border border-gray-100 dark:border-gray-700/50">
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 mt-1 flex-shrink-0" />
                        <p className="text-[9px] text-gray-500 dark:text-gray-400 leading-relaxed font-bold">
                            {suggestion.explanation}
                        </p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 relative z-10">
                    <button
                        onClick={onAccept}
                        disabled={disabled}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 dark:bg-zinc-100 text-white dark:text-gray-900 rounded-xl font-bold text-xs hover:shadow-xl hover:shadow-blue-500/10 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 shadow-lg"
                    >
                        {disabled ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                            <Check className="w-3.5 h-3.5" />
                        )}
                        {disabled ? 'Syncing...' : 'Apply AI'}
                    </button>

                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(suggestion.suggested);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                        }}
                        disabled={disabled}
                        className={cn(
                            "px-4 py-3 rounded-xl font-bold text-xs border transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2",
                            copied
                                ? "bg-green-50 text-green-600 border-green-200"
                                : "bg-white dark:bg-gray-800/80 text-gray-500 hover:text-gray-900 border-gray-200 dark:border-gray-700"
                        )}
                        title="Copy to clipboard (for manual Word/Canva paste)"
                    >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span className="sr-only">Copy</span>
                    </button>

                    <button
                        onClick={onReject}
                        disabled={disabled}
                        className="px-4 py-3 bg-white dark:bg-gray-800/80 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 rounded-xl font-bold text-xs border border-gray-200 dark:border-gray-700 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Dismiss"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

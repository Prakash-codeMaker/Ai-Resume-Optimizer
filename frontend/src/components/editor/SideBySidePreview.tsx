"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DiffChange {
    type: 'added' | 'removed' | 'unchanged';
    text: string;
}

interface SideBySidePreviewProps {
    originalText: string;
    optimizedText: string;
    className?: string;
}

export function SideBySidePreview({ originalText, optimizedText, className }: SideBySidePreviewProps) {
    const changes = calculateDiff(originalText, optimizedText);
    const hasChanges = changes.some(c => c.type !== 'unchanged');

    return (
        <div className={cn("grid grid-cols-2 gap-6", className)}>
            {/* Original Column */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                    <div className="w-3 h-3 rounded-full bg-red-500/20 border-2 border-red-500" />
                    <span className="text-xs font-black uppercase tracking-widest text-gray-500">
                        Original
                    </span>
                </div>
                <div className="p-4 bg-red-50/30 dark:bg-red-900/5 rounded-xl border border-red-100 dark:border-red-900/30 min-h-[100px]">
                    <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                        {originalText}
                    </p>
                </div>
            </div>

            {/* Arrow Indicator */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center shadow-xl"
                >
                    <ArrowRight className="w-6 h-6 text-white" />
                </motion.div>
            </div>

            {/* Optimized Column */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                    <div className="w-3 h-3 rounded-full bg-green-500/20 border-2 border-green-500" />
                    <span className="text-xs font-black uppercase tracking-widest text-gray-500">
                        Optimized
                    </span>
                    {hasChanges && (
                        <span className="ml-auto text-[9px] font-black uppercase tracking-widest text-green-600 dark:text-green-400 flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Improved
                        </span>
                    )}
                </div>
                <div className="p-4 bg-green-50/30 dark:bg-green-900/5 rounded-xl border border-green-100 dark:border-green-900/30 min-h-[100px]">
                    <DiffHighlight changes={changes} />
                </div>
            </div>
        </div>
    );
}

function DiffHighlight({ changes }: { changes: DiffChange[] }) {
    return (
        <p className="text-sm leading-relaxed">
            {changes.map((change, i) => {
                if (change.type === 'added') {
                    return (
                        <motion.span
                            key={i}
                            initial={{ backgroundColor: 'rgba(34, 197, 94, 0.3)' }}
                            animate={{ backgroundColor: 'rgba(34, 197, 94, 0.15)' }}
                            transition={{ duration: 1, delay: 0.5 }}
                            className="bg-green-500/15 text-green-900 dark:text-green-100 px-1 rounded font-semibold"
                        >
                            {change.text}
                        </motion.span>
                    );
                } else if (change.type === 'removed') {
                    return null; // Don't show removed text in optimized view
                } else {
                    return (
                        <span key={i} className="text-gray-700 dark:text-gray-300">
                            {change.text}
                        </span>
                    );
                }
            })}
        </p>
    );
}

/**
 * Simple word-level diff algorithm
 * Highlights additions in the optimized text
 */
function calculateDiff(original: string, optimized: string): DiffChange[] {
    const originalWords = original.split(/\s+/);
    const optimizedWords = optimized.split(/\s+/);

    const changes: DiffChange[] = [];
    const originalSet = new Set(originalWords.map(w => w.toLowerCase()));

    optimizedWords.forEach((word, i) => {
        const isNew = !originalSet.has(word.toLowerCase());

        changes.push({
            type: isNew ? 'added' : 'unchanged',
            text: word + (i < optimizedWords.length - 1 ? ' ' : '')
        });
    });

    return changes;
}

/**
 * Visual comparison badge showing improvement metrics
 */
export function ComparisonBadge({
    metric,
    before,
    after
}: {
    metric: string;
    before: number;
    after: number;
}) {
    const isImproved = after > before;
    const change = after - before;
    const changePercent = before > 0 ? ((change / before) * 100).toFixed(0) : 0;

    return (
        <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/30 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                    {metric}
                </span>
                <div className="flex items-baseline gap-2">
                    <span className="text-xs text-gray-500 line-through">{before}</span>
                    <ArrowRight className="w-3 h-3 text-gray-400" />
                    <span className="text-sm font-bold text-gray-900 dark:text-white">{after}</span>
                </div>
            </div>
            {isImproved && (
                <div className="px-2 py-1 bg-green-500/10 text-green-600 dark:text-green-400 rounded-md text-[9px] font-black">
                    +{changePercent}%
                </div>
            )}
        </div>
    );
}

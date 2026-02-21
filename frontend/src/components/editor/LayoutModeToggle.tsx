"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Unlock, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LayoutModeToggleProps {
    value: 'preserve' | 'template';
    onChange: (mode: 'preserve' | 'template') => void;
    className?: string;
}

export function LayoutModeToggle({ value, onChange, className }: LayoutModeToggleProps) {
    const [showWarning, setShowWarning] = useState(false);

    const handleToggle = (newMode: 'preserve' | 'template') => {
        if (newMode === 'template' && value === 'preserve') {
            // Show warning when switching from preserve to template
            setShowWarning(true);
            setTimeout(() => setShowWarning(false), 5000);
        }
        onChange(newMode);
    };

    const isPreserveMode = value === 'preserve';

    return (
        <div className={cn("space-y-3", className)}>
            <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-blue-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                    Layout Control
                </span>
            </div>

            {/* Toggle Switch */}
            <div className="bg-gray-100 dark:bg-gray-900 p-1.5 rounded-xl flex gap-1 border border-gray-200 dark:border-gray-700">
                <button
                    onClick={() => handleToggle('preserve')}
                    className={cn(
                        "flex-1 px-4 py-3 rounded-lg font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2",
                        isPreserveMode
                            ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-lg border border-gray-200 dark:border-gray-700"
                            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                    )}
                >
                    <Lock className="w-4 h-4" />
                    Keep Layout
                    {isPreserveMode && (
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-2 h-2 rounded-full bg-green-500"
                        />
                    )}
                </button>

                <button
                    onClick={() => handleToggle('template')}
                    className={cn(
                        "flex-1 px-4 py-3 rounded-lg font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2",
                        !isPreserveMode
                            ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-lg border border-gray-200 dark:border-gray-700"
                            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                    )}
                >
                    <Unlock className="w-4 h-4" />
                    Template Mode
                    {!isPreserveMode && (
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-2 h-2 rounded-full bg-blue-500"
                        />
                    )}
                </button>
            </div>

            {/* Description */}
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-800">
                {isPreserveMode ? (
                    <div className="space-y-2">
                        <div className="flex items-start gap-2">
                            <Lock className="w-4 h-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-green-900 dark:text-green-100">
                                    Layout Preserved (Recommended)
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                    Only text content will be modified. Original formatting, spacing, and structure stay unchanged.
                                </p>
                            </div>
                        </div>
                        <ul className="text-[10px] text-gray-500 dark:text-gray-500 ml-6 space-y-0.5 list-disc">
                            <li>Sections stay in original order</li>
                            <li>Font, size, margins preserved</li>
                            <li>Bullet points unchanged</li>
                        </ul>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <div className="flex items-start gap-2">
                            <Unlock className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-blue-900 dark:text-blue-100">
                                    Template Mode (Advanced)
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                    Apply ATS-optimized templates. Original layout will be replaced.
                                </p>
                            </div>
                        </div>
                        <ul className="text-[10px] text-gray-500 dark:text-gray-500 ml-6 space-y-0.5 list-disc">
                            <li>Choose from professional templates</li>
                            <li>Optimized for ATS parsing</li>
                            <li>Clean, modern layouts</li>
                        </ul>
                    </div>
                )}
            </div>

            {/* Warning Message */}
            {showWarning && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3 flex items-start gap-2"
                >
                    <AlertCircle className="w-4 h-4 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-orange-800 dark:text-orange-200">
                        <strong>Warning:</strong> Original layout will be replaced when you export. Switch back to "Keep Layout" to preserve formatting.
                    </p>
                </motion.div>
            )}
        </div>
    );
}

/**
 * Compact version for toolbar
 */
export function LayoutModeToggleCompact({ value, onChange }: LayoutModeToggleProps) {
    const isPreserveMode = value === 'preserve';

    return (
        <button
            onClick={() => onChange(isPreserveMode ? 'template' : 'preserve')}
            className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-all border",
                isPreserveMode
                    ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
                    : "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800"
            )}
        >
            {isPreserveMode ? (
                <>
                    <Lock className="w-3.5 h-3.5" />
                    Layout Locked
                </>
            ) : (
                <>
                    <Unlock className="w-3.5 h-3.5" />
                    Template Mode
                </>
            )}
        </button>
    );
}

"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertTriangle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AcceptRejectControlsProps {
    onAccept: () => void;
    onReject: () => void;
    disabled?: boolean;
    suggestion: {
        confidence: 'high' | 'medium' | 'low';
        keyword: string;
    };
}

export function AcceptRejectControls({
    onAccept,
    onReject,
    disabled,
    suggestion
}: AcceptRejectControlsProps) {
    const [isAccepting, setIsAccepting] = useState(false);

    const handleAccept = async () => {
        setIsAccepting(true);
        await onAccept();
        // Reset handled by parent removing suggestion
    };

    const confidenceConfig = {
        high: {
            color: 'green',
            icon: Check,
            label: 'High Confidence',
            bgClass: 'bg-green-50 dark:bg-green-900/10',
            borderClass: 'border-green-200 dark:border-green-800',
            textClass: 'text-green-700 dark:text-green-400'
        },
        medium: {
            color: 'yellow',
            icon: Clock,
            label: 'Medium Confidence',
            bgClass: 'bg-yellow-50 dark:bg-yellow-900/10',
            borderClass: 'border-yellow-200 dark:border-yellow-800',
            textClass: 'text-yellow-700 dark:text-yellow-400'
        },
        low: {
            color: 'orange',
            icon: AlertTriangle,
            label: 'Review Carefully',
            bgClass: 'bg-orange-50 dark:bg-orange-900/10',
            borderClass: 'border-orange-200 dark:border-orange-800',
            textClass: 'text-orange-700 dark:text-orange-400'
        }
    };

    const config = confidenceConfig[suggestion.confidence];
    const Icon = config.icon;

    return (
        <div className="space-y-4">
            {/* Confidence Indicator */}
            <div className={cn(
                "flex items-center gap-2 p-3 rounded-lg border",
                config.bgClass,
                config.borderClass
            )}>
                <Icon className={cn("w-4 h-4", config.textClass)} />
                <span className={cn("text-xs font-bold", config.textClass)}>
                    {config.label}
                </span>
                <span className="ml-auto text-[10px] font-black uppercase tracking-widest text-gray-400">
                    Keyword: {suggestion.keyword}
                </span>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
                <motion.button
                    onClick={handleAccept}
                    disabled={disabled || isAccepting}
                    whileHover={{ scale: disabled ? 1 : 1.02 }}
                    whileTap={{ scale: disabled ? 1 : 0.98 }}
                    className={cn(
                        "flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-sm transition-all",
                        "bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl",
                        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    )}
                >
                    <AnimatePresence mode="wait">
                        {isAccepting ? (
                            <motion.div
                                key="accepting"
                                initial={{ opacity: 0, rotate: -180 }}
                                animate={{ opacity: 1, rotate: 0 }}
                                exit={{ opacity: 0, rotate: 180 }}
                                className="flex items-center gap-2"
                            >
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Applying...
                            </motion.div>
                        ) : (
                            <motion.div
                                key="accept"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2"
                            >
                                <Check className="w-4 h-4" />
                                Accept & Apply
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.button>

                <motion.button
                    onClick={onReject}
                    disabled={disabled}
                    whileHover={{ scale: disabled ? 1 : 1.02 }}
                    whileTap={{ scale: disabled ? 1 : 0.98 }}
                    className={cn(
                        "px-6 py-4 rounded-xl font-bold text-sm transition-all",
                        "bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700",
                        "text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700",
                        "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                >
                    <X className="w-4 h-4" />
                </motion.button>
            </div>

            {/* Helper Text */}
            {suggestion.confidence === 'low' && (
                <p className="text-[10px] text-gray-500 dark:text-gray-400 italic text-center">
                    💡 Review this suggestion carefully before accepting
                </p>
            )}
        </div>
    );
}

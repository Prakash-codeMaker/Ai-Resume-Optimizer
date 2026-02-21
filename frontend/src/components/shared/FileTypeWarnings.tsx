"use client";

import { AlertTriangle, FileWarning, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface PDFWarningBannerProps {
    onDismiss?: () => void;
    className?: string;
}

export function PDFWarningBanner({ onDismiss, className }: PDFWarningBannerProps) {
    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -20, height: 0 }}
                className={cn(
                    "w-full bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-l-4 border-orange-500 rounded-xl overflow-hidden",
                    className
                )}
            >
                <div className="p-6 flex items-start gap-4">
                    {/* Icon */}
                    <div className="flex-shrink-0 p-3 bg-orange-500/10 rounded-xl border border-orange-200 dark:border-orange-800">
                        <FileWarning className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 space-y-3">
                        <div>
                            <h3 className="text-sm font-black uppercase tracking-widest text-orange-900 dark:text-orange-100 flex items-center gap-2 mb-1">
                                <AlertTriangle className="w-4 h-4" />
                                PDF Detected: Analysis-Only Mode
                            </h3>
                            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                We can analyze your PDF resume, but <strong>layout-preserving edits are not available</strong> for PDF files.
                            </p>
                        </div>

                        <div className="bg-white/50 dark:bg-gray-900/30 rounded-lg p-4 border border-orange-100 dark:border-orange-800/50">
                            <p className="text-xs font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                <Download className="w-3 h-3" />
                                For full optimization with layout preservation:
                            </p>
                            <ol className="text-xs text-gray-600 dark:text-gray-400 space-y-1.5 ml-4 list-decimal">
                                <li>Export your resume as <strong className="text-gray-900 dark:text-white">.DOCX</strong> from Word/Google Docs</li>
                                <li>Upload the DOCX file instead</li>
                                <li>Accept AI suggestions with preserved formatting</li>
                                <li>Export final DOCX with original layout intact</li>
                            </ol>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400">
                                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                                Current Mode: Analysis + Manual Copy
                            </div>
                            {onDismiss && (
                                <button
                                    onClick={onDismiss}
                                    className="ml-auto text-[10px] font-bold text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 underline"
                                >
                                    Dismiss
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Visual indicator bar */}
                <div className="h-1 bg-gradient-to-r from-orange-500 via-yellow-500 to-orange-500 animate-gradient-x" />
            </motion.div>
        </AnimatePresence>
    );
}

interface LayoutPreservationBadgeProps {
    fileType: 'pdf' | 'docx' | 'txt';
    className?: string;
}

export function LayoutPreservationBadge({ fileType, className }: LayoutPreservationBadgeProps) {
    const config = {
        docx: {
            icon: '✅',
            label: 'Layout Preserved',
            bgClass: 'bg-green-50 dark:bg-green-900/20',
            borderClass: 'border-green-200 dark:border-green-800',
            textClass: 'text-green-700 dark:text-green-400'
        },
        pdf: {
            icon: '⚠️',
            label: 'Analysis Only',
            bgClass: 'bg-orange-50 dark:bg-orange-900/20',
            borderClass: 'border-orange-200 dark:border-orange-800',
            textClass: 'text-orange-700 dark:text-orange-400'
        },
        txt: {
            icon: '📝',
            label: 'Text Mode',
            bgClass: 'bg-blue-50 dark:bg-blue-900/20',
            borderClass: 'border-blue-200 dark:border-blue-800',
            textClass: 'text-blue-700 dark:text-blue-400'
        }
    };

    const { icon, label, bgClass, borderClass, textClass } = config[fileType];

    return (
        <div className={cn(
            "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold",
            bgClass,
            borderClass,
            textClass,
            className
        )}>
            <span>{icon}</span>
            <span>{label}</span>
        </div>
    );
}

/**
 * AI Status Indicator - shows when AI is unavailable
 */
export function AIStatusIndicator({ isAvailable }: { isAvailable: boolean }) {
    if (isAvailable) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 flex items-center gap-3"
        >
            <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
            <div className="flex-1">
                <p className="text-sm font-bold text-yellow-900 dark:text-yellow-100">
                    AI Optimization Unavailable
                </p>
                <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-0.5">
                    Manual editing is still available. AI features will resume automatically when service reconnects.
                </p>
            </div>
        </motion.div>
    );
}

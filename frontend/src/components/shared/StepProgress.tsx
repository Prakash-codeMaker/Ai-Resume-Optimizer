"use client";

import { motion } from 'framer-motion';
import { Check, Upload, Sparkles, Download, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StepId = 'upload' | 'optimize' | 'export';

interface Step {
    id: StepId;
    label: string;
    icon: LucideIcon;
}

const STEPS: Step[] = [
    { id: 'upload', label: 'Upload & Analyze', icon: Upload },
    { id: 'optimize', label: 'Optimize Content', icon: Sparkles },
    { id: 'export', label: 'Export Resume', icon: Download },
];

interface StepProgressProps {
    currentStep: StepId;
    className?: string;
}

export function StepProgress({ currentStep, className }: StepProgressProps) {
    const currentIndex = STEPS.findIndex(s => s.id === currentStep);

    return (
        <div className={cn("flex items-center justify-between max-w-2xl mx-auto w-full px-4 mb-8", className)}>
            {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = idx < currentIndex;
                const isActive = idx === currentIndex;

                return (
                    <div key={step.id} className="flex items-center flex-1 last:flex-none">
                        <div className="flex flex-col items-center gap-2 relative">
                            <motion.div
                                initial={false}
                                animate={{
                                    scale: isActive ? 1.1 : 1
                                }}
                                className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-500",
                                    isActive || isCompleted
                                        ? "bg-blue-600 border-blue-100 dark:border-blue-900 text-white shadow-lg"
                                        : "bg-gray-100 dark:bg-gray-800 border-gray-50 dark:border-gray-800 text-gray-400 dark:text-gray-600"
                                )}
                            >
                                {isCompleted ? (
                                    <Check className="w-5 h-5" />
                                ) : (
                                    <Icon className="w-5 h-5" />
                                )}
                            </motion.div>
                            <span className={cn(
                                "text-xs font-bold uppercase tracking-wider absolute -bottom-6 w-max",
                                isActive || isCompleted ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-gray-600"
                            )}>
                                {step.label}
                            </span>
                        </div>

                        {idx < STEPS.length - 1 && (
                            <div className="flex-1 h-0.5 mx-4 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: isCompleted ? '100%' : '0%' }}
                                    className="h-full bg-blue-600"
                                />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

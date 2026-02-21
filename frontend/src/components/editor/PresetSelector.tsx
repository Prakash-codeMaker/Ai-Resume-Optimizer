"use client";

import { motion } from 'framer-motion';
import { RESUME_PRESETS, type ResumePreset } from '@/lib/templates/registry';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface PresetSelectorProps {
    selectedPresetId: string;
    onSelect: (id: string) => void;
}

export function PresetSelector({ selectedPresetId, onSelect }: PresetSelectorProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Visual Style (ATS-Safe)
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {RESUME_PRESETS.map((preset) => (
                    <button
                        key={preset.id}
                        onClick={() => onSelect(preset.id)}
                        className={cn(
                            "p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden group",
                            selectedPresetId === preset.id
                                ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/20"
                                : "border-gray-100 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-800 bg-white dark:bg-gray-800"
                        )}
                    >
                        <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-gray-900 dark:text-gray-100">{preset.name}</span>
                            {selectedPresetId === preset.id && (
                                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                    <Check className="w-3 h-3 text-white" />
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                            {preset.description}
                        </p>

                        {/* Visual indicator of active preset */}
                        {selectedPresetId === preset.id && (
                            <motion.div
                                layoutId="active-preset-glow"
                                className="absolute inset-0 bg-blue-500/5 pointer-events-none"
                            />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}

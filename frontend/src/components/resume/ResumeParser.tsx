"use client";

import { useState } from 'react';
import { api } from '@/lib/api';
import { Upload, RefreshCw, FileText, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ResumeParserProps {
    onParseComplete: (text: string) => void;
    onError: (error: string) => void;
}

export function ResumeParser({ onParseComplete, onError }: ResumeParserProps) {
    const [isParsing, setIsParsing] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    const processFile = async (file: File) => {
        if (file.type !== 'application/pdf') {
            onError('Please upload a valid PDF file.');
            return;
        }

        setIsParsing(true);
        try {
            const result = await api.parseResume(file);
            if (result.success) {
                onParseComplete(result.data.text);
            } else {
                console.error('PDF Parse Error:', result.error);
                onError(result.error);
            }
        } finally {
            setIsParsing(false);
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) processFile(file);
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center w-full h-full min-h-[220px]">
            <AnimatePresence mode="wait">
                {isParsing ? (
                    <motion.div
                        key="parsing"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        className="flex flex-col items-center gap-6"
                    >
                        <div className="relative">
                            <div className="absolute inset-0 bg-blue-500/20 blur-3xl animate-pulse rounded-full" />
                            <div className="relative p-6 bg-white dark:bg-white/5 border border-blue-500/30 rounded-3xl shadow-2xl">
                                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                            </div>
                        </div>
                        <div className="text-center">
                            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-gray-900 dark:text-white">Analyzing Geometry</h3>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Extracting semantic layers...</p>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="upload"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="w-full"
                    >
                        <label
                            htmlFor="resume-upload"
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            className={`
                                relative flex flex-col items-center justify-center w-full h-48 
                                border-2 border-dashed rounded-[2rem] cursor-pointer 
                                transition-all duration-300 group
                                ${dragActive
                                    ? 'border-blue-500 bg-blue-500/5 scale-[0.98]'
                                    : 'border-gray-200 dark:border-white/10 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-white/5'
                                }
                            `}
                        >
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <div className="p-4 bg-gray-100 dark:bg-white/5 rounded-2xl mb-4 group-hover:scale-110 group-hover:bg-blue-500/10 transition-all">
                                    <Upload className="w-6 h-6 text-gray-400 group-hover:text-blue-500 transition-colors" />
                                </div>
                                <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">
                                    <span className="text-blue-500">Click to deploy</span> or drag resume
                                </p>
                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                                    PDF Format (MAX 10MB)
                                </p>
                            </div>
                            <input
                                id="resume-upload"
                                type="file"
                                className="hidden"
                                accept=".pdf"
                                onChange={handleFileChange}
                                disabled={isParsing}
                            />
                        </label>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

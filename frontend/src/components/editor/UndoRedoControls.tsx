import React from 'react';
import { motion } from 'framer-motion';
import { Undo2, Redo2 } from 'lucide-react';
import { useOptimizerStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export const UndoRedoControls = () => {
    const { undo, redo, historyIndex, history } = useOptimizerStore();

    const canUndo = historyIndex > 0;
    const canRedo = historyIndex < history.length - 1;

    return (
        <div className="flex items-center gap-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm p-1.5 rounded-xl border border-gray-200/50 dark:border-gray-700/50 shadow-sm">
            <button
                onClick={undo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                className={cn(
                    "p-2 rounded-lg transition-all",
                    canUndo
                        ? "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 active:scale-95"
                        : "text-gray-300 dark:text-gray-600 cursor-not-allowed"
                )}
            >
                <Undo2 className="w-5 h-5" />
            </button>
            <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
            <button
                onClick={redo}
                disabled={!canRedo}
                title="Redo (Ctrl+Y)"
                className={cn(
                    "p-2 rounded-lg transition-all",
                    canRedo
                        ? "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 active:scale-95"
                        : "text-gray-300 dark:text-gray-600 cursor-not-allowed"
                )}
            >
                <Redo2 className="w-5 h-5" />
            </button>
        </div>
    );
};

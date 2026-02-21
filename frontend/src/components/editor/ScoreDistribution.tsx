import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Layers, Zap, Code2, LayoutTemplate } from 'lucide-react';

interface ScoreBreakdown {
    structure: number;
    skills: number;
    impact: number;
    formatting: number;
}

interface ScoreDistributionProps {
    breakdown: ScoreBreakdown;
    className?: string;
}

export function ScoreDistribution({ breakdown, className }: ScoreDistributionProps) {
    const metrics = [
        {
            label: 'Structure',
            score: breakdown.structure,
            icon: Layers,
            color: 'text-blue-500',
            bg: 'bg-blue-500',
            desc: 'Essential sections present'
        },
        {
            label: 'Skills',
            score: breakdown.skills,
            icon: Code2,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500',
            desc: 'Semantic keyword match'
        },
        {
            label: 'Impact',
            score: breakdown.impact,
            icon: Zap,
            color: 'text-amber-500',
            bg: 'bg-amber-500',
            desc: 'Quantifiable metrics'
        },
        {
            label: 'Format',
            score: breakdown.formatting,
            icon: LayoutTemplate,
            color: 'text-purple-500',
            bg: 'bg-purple-500',
            desc: 'ATS readability'
        },
    ];

    return (
        <div className={cn("grid grid-cols-1 gap-3", className)}>
            {metrics.map((metric, i) => (
                <div key={metric.label} className="group flex flex-col gap-1.5 p-2 bg-gray-50/50 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5 transition-all hover:border-blue-500/30">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <metric.icon className={cn("w-3.5 h-3.5 flex-shrink-0", metric.color)} />
                            <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest truncate">{metric.label}</span>
                        </div>
                        <span className="text-[10px] font-black tabular-nums">{metric.score}%</span>
                    </div>

                    <div className="h-1 w-full bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${metric.score}%` }}
                            transition={{ duration: 1, delay: i * 0.1 }}
                            className={cn("h-full rounded-full", metric.bg)}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

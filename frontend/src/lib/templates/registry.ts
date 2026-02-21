import { ATSCanonicalRenderer } from './components/ATSCanonicalRenderer';
import { VISUAL_PRESETS, VisualPreset } from './types';

export interface ResumePreset {
    id: string;
    name: string;
    description: string;
    preset: VisualPreset;
}

export const RESUME_PRESETS: ResumePreset[] = [
    {
        id: "professional",
        name: "Professional (Recommended)",
        description: "Modern Jobbie-style template with Arial and balanced spacing.",
        preset: VISUAL_PRESETS.professional,
    },
    {
        id: "classic",
        name: "Classic Reader",
        description: "Standard Times New Roman for maximum compatibility.",
        preset: VISUAL_PRESETS.classic,
    },
    {
        id: "modern",
        name: "Modern Clean",
        description: "Compact Arial font with tight spacing.",
        preset: VISUAL_PRESETS.modern,
    },
    {
        id: "comfortable",
        name: "Comfortable View",
        description: "Larger Calibri font for better readability.",
        preset: VISUAL_PRESETS.comfortable,
    }
];

export const DEFAULT_PRESET = RESUME_PRESETS[0]; // Professional is now default


export { ATSCanonicalRenderer };

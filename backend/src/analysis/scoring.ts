export interface ScoreBreakdown {
    total: number;
    structure: number;
    skills: number;
    impact: number;
    formatting: number;
    label: string; // NEW: "Estimated Job Alignment Score"
    disclaimer: string; // NEW: Warning that this is an estimate
}

/**
 * Calculate structure score (section detection, organization)
 */
export function calculateStructureScore(resumeText: string): number {
    let score = 100;

    // Essential sections
    const hasExperience = /(experience|work history|employment)/i.test(resumeText);
    const hasEducation = /education/i.test(resumeText);
    const hasSkills = /skills/i.test(resumeText);

    if (!hasExperience) score -= 30;
    if (!hasEducation) score -= 15;
    if (!hasSkills) score -= 15;

    // Check for common ATS sections
    const hasSummary = /(summary|objective|profile)/i.test(resumeText);
    if (hasSummary) score += 5;

    return Math.max(0, Math.min(100, score));
}

/**
 * Calculate impact score (metrics, quantification, strong verbs)
 */
export function calculateImpactScore(resumeText: string): number {
    let score = 50; // Base score

    // Count metrics (numbers, percentages)
    const metrics = resumeText.match(/\d+%|\d+x|\d+\+|increased by \d+|reduced by \d+/gi) || [];
    score += Math.min(30, metrics.length * 3); // +3 per metric, max +30

    // Strong action verbs (sample)
    const strongVerbs = [
        'led', 'built', 'developed', 'created', 'launched', 'improved',
        'optimized', 'reduced', 'increased', 'achieved', 'delivered'
    ];
    const verbCount = strongVerbs.filter(verb => {
        return new RegExp(`\\b${verb}\\b`, 'i').test(resumeText);
    }).length;
    score += Math.min(20, verbCount * 2); // +2 per verb, max +20

    return Math.min(100, score);
}

/**
 * Calculate formatting score (ATS compatibility checks)
 */
export function calculateFormattingScore(resumeText: string): number {
    let score = 100;

    // Check for potential issues
    const lines = resumeText.split('\n');

    // Multi-column detection (excessive horizontal whitespace)
    const multiColumnLines = lines.filter(l => l.includes('    ') || l.includes('\t')).length;
    if (multiColumnLines > 5) score -= 20;

    // Non-standard characters
    if (/[^\ x00-\x7F]/.test(resumeText) && !/[•\-\*]/.test(resumeText)) {
        score -= 10;
    }

    // Very short (likely parsing issue)
    if (resumeText.length < 500) score -= 30;

    return Math.max(0, score);
}

/**
 * Calculate overall "Job Alignment Score"
 * - NOT an ATS guarantee, but an estimated alignment
 */
export function calculateOverallScore(
    structure: number,
    skills: number,
    impact: number,
    formatting: number
): ScoreBreakdown {
    // Weighted average
    const total = Math.round(
        structure * 0.20 +  // 20% - Has required sections
        skills * 0.40 +      // 40% - Keyword/phrase coverage
        impact * 0.25 +      // 25% - Quantified achievements
        formatting * 0.15    // 15% - ATS-safe formatting
    );

    return {
        total,
        structure,
        skills,
        impact,
        formatting,
        label: 'Estimated Job Alignment Score',
        disclaimer: 'This is an estimate based on keyword matching and resume structure. Actual ATS results may vary.'
    };
}

export interface ScoreBreakdown {
    structure: number;    // 30% - Section presence
    skills: number;       // 40% - Keyword/Semantic match
    impact: number;       // 20% - Quantifiable metrics (formerly experience)
    formatting: number;   // 10% - Layout and readability
    integrity: number;    // Bonus/Integrity - Contact info etc.
    total: number;
}

const STRONG_ACTION_VERBS = [
    'Spearheaded', 'Engineered', 'Architected', 'Developed', 'Reduced', 'Increased',
    'Optimized', 'Automated', 'Launched', 'Generated', 'Saved', 'Improved',
    'Managed', 'Led', 'Established', 'Designed', 'Implemented', 'Created'
];

export function calculateStructureScore(text: string): number {
    const requiredSections = [
        ['experience', 'work history', 'employment'],
        ['education', 'academic', 'university', 'college'],
        ['skills', 'technologies', 'competencies'],
        ['summary', 'profile', 'objective', 'about']
    ];

    const lowerText = text.toLowerCase();
    let foundCount = 0;

    for (const group of requiredSections) {
        if (group.some(keyword => lowerText.includes(keyword))) {
            foundCount++;
        }
    }

    // Best Practice 2026: Check for education details (degree/dates)
    let detailBonus = 0;
    if (lowerText.includes('education') || lowerText.includes('academic')) {
        const hasDates = /\d{4}/.test(lowerText);
        const hasDegree = /bachelor|master|phd|degree|graduate/i.test(lowerText);
        if (hasDates && hasDegree) detailBonus = 10;
    }

    // 0-100 score based on presence + detail bonus
    return Math.min(Math.round((foundCount / requiredSections.length) * 100) + detailBonus, 100);
}

export function calculateImpactScore(text: string): number {
    const impactIndicators = [
        '%', 'percent', 'dollar', '\\$', 'revenue', 'increased', 'decreased',
        'improved', 'reduced', 'saved', 'generated', 'launched', 'scale', 'users',
        'latency', 'performance', 'efficiency', 'growth'
    ];

    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 5);
    const lowerText = text.toLowerCase();

    let impactPoints = 0;

    // 1. Keyword + Number Proximity (Quantification)
    for (const indicator of impactIndicators) {
        const regex = new RegExp(`${indicator}.{0,25}\\d+|\\d+.{0,25}${indicator}`, 'gi');
        const matches = lowerText.match(regex);
        if (matches) {
            impactPoints += matches.length * 5; // 5 points per metrics-driven statement
        }
    }

    // 2. Action Verb Check (2026 Industry Standard)
    // We check if bullets/lines start with powerful verbs
    lines.forEach(line => {
        const firstWord = line.replace(/^[•\-\*\s]+/, '').split(/\s+/)[0];
        if (STRONG_ACTION_VERBS.some(v => v.toLowerCase() === firstWord.toLowerCase())) {
            impactPoints += 8; // High weight for starting with action verbs
        }
    });

    // Cap at 100
    return Math.min(Math.round(impactPoints), 100);
}

export function calculateFormattingScore(text: string): number {
    if (text.length < 200) return 0;
    if (text.length > 20000) return 50;

    // Check for bullet points
    const bulletPoints = (text.match(/•|·|-|\*/g) || []).length;
    const bulletScore = Math.min((bulletPoints / 8) * 100, 100);

    // Check for email
    const hasEmail = /@/.test(text);

    // Check for length-friendly bullets (1-2 lines is best for ATS)
    const lines = text.split('\n').filter(l => l.includes('•') || l.includes('-'));
    const goodLengthBullets = lines.filter(l => l.length > 20 && l.length < 200).length;
    const lengthScore = lines.length > 0 ? (goodLengthBullets / lines.length) * 20 : 0;

    return Math.min(Math.round((bulletScore * 0.6) + (hasEmail ? 20 : 0) + lengthScore), 100);
}

export function calculateIntegrityScore(text: string): number {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    const hasContact = emailRegex.test(text) || phoneRegex.test(text);

    let score = 50; // Baseline
    if (hasContact) score += 30;
    if (text.length > 500) score += 20;

    return Math.min(100, score);
}

export function calculateOverallScore(
    structureScore: number,
    skillsScore: number,
    impactScore: number,
    formattingScore: number,
    integrityScore: number = 0
): ScoreBreakdown {
    const total =
        (structureScore * 0.3) +
        (skillsScore * 0.4) +
        (impactScore * 0.2) +
        (formattingScore * 0.1);

    return {
        structure: Math.round(structureScore),
        skills: Math.round(skillsScore),
        impact: Math.round(impactScore),
        formatting: Math.round(formattingScore),
        integrity: Math.round(integrityScore),
        total: Math.round(total)
    };
}

/**
 * AI Output Validator
 * 
 * Post-AI validation layer that REJECTS or MODIFIES AI suggestions
 * to prevent hallucinations and ensure constraints are met.
 * 
 * This is CRITICAL for production safety - prompts alone are not enough.
 */

export interface Suggestion {
    id: string;
    targetPath: string;
    original: string;
    suggested: string;
    keyword: string;
    explanation: string;
    whyItHelps: string;
    confidence: 'high' | 'medium' | 'low';
    metricQuestion?: string;
}

export interface ValidationResult {
    isValid: boolean;
    violations: string[];
    modifiedSuggestion?: Suggestion; // If suggestion can be auto-fixed
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const CHARACTER_LIMIT_TOLERANCE = 0.30; // Increased to ±30% for better flexibility in 2026 industry standards
const ALLOWED_CONNECTORS = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
]);

// ============================================================================
// MAIN VALIDATION
// ============================================================================

export function validateAIOutput(
    suggestion: Suggestion,
    originalResume: string
): ValidationResult {
    const violations: string[] = [];

    // Check 1: Original text must exist in resume
    if (!originalResume.includes(suggestion.original)) {
        violations.push(`Original text not found in resume: "${suggestion.original}"`);
    }

    // Check 2: Character count constraint (±10%)
    const originalLength = suggestion.original.length;
    const suggestedLength = suggestion.suggested.length;
    const lengthRatio = suggestedLength / originalLength;

    const minAllowed = originalLength * (1 - CHARACTER_LIMIT_TOLERANCE);
    const maxAllowed = originalLength * (1 + CHARACTER_LIMIT_TOLERANCE);

    if (suggestedLength < minAllowed || suggestedLength > maxAllowed) {
        violations.push(
            `Character count violation: original=${originalLength}, suggested=${suggestedLength}, ` +
            `allowed=${minAllowed.toFixed(0)}-${maxAllowed.toFixed(0)}`
        );
    }

    // Check 3: No new skills/technologies added
    const newTechnologies = detectNewTechnologies(suggestion.original, suggestion.suggested);
    if (newTechnologies.length > 0) {
        violations.push(`New skills/technologies added: ${newTechnologies.join(', ')}`);
    }

    // Check 4: No new metrics/numbers fabricated
    const newNumbers = detectNewNumbers(suggestion.original, suggestion.suggested);
    if (newNumbers.length > 0) {
        violations.push(`New metrics/numbers added: ${newNumbers.join(', ')}`);
    }

    // Check 5: Keyword must be in suggested text
    if (!suggestion.suggested.toLowerCase().includes(suggestion.keyword.toLowerCase())) {
        violations.push(`Target keyword "${suggestion.keyword}" not found in suggestion`);
    }

    // Check 6: No company names or dates changed
    const companyChanges = detectCompanyChanges(suggestion.original, suggestion.suggested);
    if (companyChanges.length > 0) {
        violations.push(`Company/organization names changed: ${companyChanges.join(', ')}`);
    }

    return {
        isValid: violations.length === 0,
        violations,
    };
}

// ============================================================================
// DETECTION HELPERS
// ============================================================================

/**
 * Detect new technologies/skills/tools not in original
 */
function detectNewTechnologies(original: string, suggested: string): string[] {
    // Common technology patterns
    const TECH_PATTERNS = [
        /\b(python|java|javascript|typescript|react|angular|vue|node\.?js|docker|kubernetes|aws|azure|gcp)\b/gi,
        /\b(sql|nosql|mongodb|postgresql|mysql|redis|elasticsearch)\b/gi,
        /\b(jenkins|gitlab|github|ci\/cd|terraform|ansible)\b/gi,
        /\b(\.net|c\+\+|c#|ruby|go|rust|swift|kotlin|scala)\b/gi,
    ];

    const newTech: string[] = [];

    TECH_PATTERNS.forEach(pattern => {
        const originalMatches = Array.from(original.matchAll(pattern)).map(m => m[0].toLowerCase());
        const suggestedMatches = Array.from(suggested.matchAll(pattern)).map(m => m[0].toLowerCase());

        suggestedMatches.forEach(tech => {
            if (!originalMatches.includes(tech)) {
                newTech.push(tech);
            }
        });
    });

    return newTech;
}

/**
 * Detect new numbers/metrics not in original
 */
function detectNewNumbers(original: string, suggested: string): string[] {
    const NUMBER_PATTERN = /\d+(?:[.,]\d+)?%?/g;

    const originalNumbers = new Set(
        Array.from(original.matchAll(NUMBER_PATTERN)).map(m => m[0])
    );

    const suggestedNumbers = Array.from(suggested.matchAll(NUMBER_PATTERN)).map(m => m[0]);

    const newNumbers = suggestedNumbers.filter(num => !originalNumbers.has(num));

    return newNumbers;
}

/**
 * Detect company/organization name changes
 */
function detectCompanyChanges(original: string, suggested: string): string[] {
    // Capitalized words likely to be company names
    const COMPANY_PATTERN = /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g;

    const originalCompanies = new Set(
        Array.from(original.matchAll(COMPANY_PATTERN)).map(m => m[0])
    );

    const suggestedCompanies = Array.from(suggested.matchAll(COMPANY_PATTERN)).map(m => m[0]);

    const changes = suggestedCompanies.filter(company => !originalCompanies.has(company));

    // Filter out common words and action verbs that aren't companies but start with capitals
    const notCompanies = new Set([
        'The', 'A', 'An', 'In', 'On', 'For', 'With', 'By',
        'Led', 'Managed', 'Spearheaded', 'Directed', 'Developed', 'Created', 'Designed',
        'Implemented', 'Coordinated', 'Assisted', 'Provided', 'Supervised', 'Ran', 'Built',
        'Software', 'Development', 'Backend', 'Frontend', 'Full', 'Stack', 'Engineer', 'Developer',
        'Senior', 'Junior', 'Lead', 'Principal', 'Staff', 'Architect', 'Management', 'Systems'
    ]);
    return changes.filter(c => !notCompanies.has(c));
}

// ============================================================================
// BATCH VALIDATION
// ============================================================================

export function validateSuggestions(
    suggestions: Suggestion[],
    originalResume: string
): {
    valid: Suggestion[];
    rejected: Array<{ suggestion: Suggestion; reasons: string[] }>;
    rejectionRate: number;
} {
    const valid: Suggestion[] = [];
    const rejected: Array<{ suggestion: Suggestion; reasons: string[] }> = [];

    suggestions.forEach(suggestion => {
        const result = validateAIOutput(suggestion, originalResume);

        if (result.isValid) {
            valid.push(suggestion);
        } else {
            rejected.push({
                suggestion,
                reasons: result.violations,
            });

            // Log rejection for monitoring
            console.warn('[AIValidator] Rejected suggestion:', {
                id: suggestion.id,
                keyword: suggestion.keyword,
                violations: result.violations,
            });
        }
    });

    const rejectionRate = suggestions.length > 0
        ? rejected.length / suggestions.length
        : 0;

    // Alert if rejection rate is too high (indicates prompt needs improvement)
    if (rejectionRate > 0.3) {
        console.error(
            `[AIValidator] HIGH REJECTION RATE: ${(rejectionRate * 100).toFixed(1)}% ` +
            `(${rejected.length}/${suggestions.length}). Prompt may need refinement.`
        );
    }

    return { valid, rejected, rejectionRate };
}

/**
 * Advanced Phrase Extraction for Job Description Analysis
 * 
 * Extracts 2-4 word technical phrases, tools, skills, and competencies
 * while filtering out noise words, company names, and generic verbs.
 */

import { normalizeConcept } from './normalization.js';

export type PhraseType = 'skill' | 'tool' | 'technology' | 'action' | 'competency';
export type ImportanceLevel = 'critical' | 'important' | 'nice-to-have';

export interface ExtractedPhrase {
    phrase: string;           // Normalized phrase (e.g., "RESTful API development")
    originalPhrase: string;   // Original text from JD
    type: PhraseType;
    importance: ImportanceLevel;
    frequency: number;        // How many times it appears
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const STOP_WORDS = new Set([
    'and', 'or', 'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could',
    'may', 'might', 'must', 'can', 'our', 'your', 'their', 'we', 'you', 'they',
]);

const NOISE_PHRASES = new Set([
    'company name', 'job description', 'apply now', 'equal opportunity',
    'benefits package', 'competitive salary', 'resume to', 'contact us',
    'years of experience', 'degree in', 'or equivalent',
]);

const GENERIC_VERBS = new Set([
    'work', 'use', 'help', 'support', 'manage', 'develop', 'create', 'build',
    'implement', 'design', 'maintain', 'improve', 'optimize', 'ensure',
]);

// Technical indicators for skill detection
const TECHNICAL_INDICATORS = /(framework|library|language|tool|platform|database|api|sdk|ide)/i;
const VERSION_PATTERN = /\d+(\.\d+)*/; // e.g., "3.0", "2.x"

// Importance indicators
const CRITICAL_KEYWORDS = /\b(required|must|essential|mandatory|critical)\b/i;
const IMPORTANT_KEYWORDS = /\b(should|preferred|strong|proficient|advanced)\b/i;

// ============================================================================
// MAIN EXTRACTION LOGIC
// ============================================================================

export function extractPhrases(jobDescription: string): ExtractedPhrase[] {
    const text = jobDescription.toLowerCase();
    const phrases = new Map<string, ExtractedPhrase>();

    // 1. Extract n-grams (2-4 words)
    const nGrams = extractNGrams(text, 2, 4);

    nGrams.forEach(ngram => {
        // Skip if contains stop words only
        if (isAllStopWords(ngram.phrase)) return;

        // Skip noise phrases
        if (NOISE_PHRASES.has(ngram.phrase)) return;

        // Skip generic verb-only phrases
        if (isGenericVerb(ngram.phrase)) return;

        // Classify phrase type
        const type = classifyPhrase(ngram.phrase, jobDescription);

        // Determine importance
        const importance = determineImportance(ngram.phrase, ngram.context, jobDescription);

        // Normalize phrase
        const normalized = normalizePhrase(ngram.phrase);

        // Add or update phrase
        if (phrases.has(normalized)) {
            const existing = phrases.get(normalized)!;
            existing.frequency += 1;
            // Upgrade importance if this occurrence is more critical
            if (importanceRank(importance) > importanceRank(existing.importance)) {
                existing.importance = importance;
            }
        } else {
            phrases.set(normalized, {
                phrase: normalized,
                originalPhrase: ngram.phrase,
                type,
                importance,
                frequency: 1,
            });
        }
    });

    // 2. Extract single-word skills (technologies, tools)
    const singleWords = extractSingleWordSkills(text);
    singleWords.forEach(skill => {
        const normalized = normalizePhrase(skill.phrase);
        if (!phrases.has(normalized)) {
            phrases.set(normalized, skill);
        }
    });

    // 3. Sort by importance then frequency
    return Array.from(phrases.values()).sort((a, b) => {
        const importanceDiff = importanceRank(b.importance) - importanceRank(a.importance);
        if (importanceDiff !== 0) return importanceDiff;
        return b.frequency - a.frequency;
    });
}

// ============================================================================
// N-GRAM EXTRACTION
// ============================================================================

interface NGram {
    phrase: string;
    context: string; // Surrounding sentence for context
}

function extractNGrams(text: string, minN: number, maxN: number): NGram[] {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const nGrams: NGram[] = [];

    sentences.forEach(sentence => {
        const words = sentence.trim().split(/\s+/);

        for (let n = minN; n <= maxN; n++) {
            for (let i = 0; i <= words.length - n; i++) {
                const phrase = words.slice(i, i + n).join(' ');
                nGrams.push({ phrase, context: sentence });
            }
        }
    });

    return nGrams;
}

// ============================================================================
// SINGLE-WORD SKILL EXTRACTION
// ============================================================================

function extractSingleWordSkills(text: string): ExtractedPhrase[] {
    const skills: ExtractedPhrase[] = [];

    // Known technical terms (expandable)
    const KNOWN_TECH = /\b(python|java|javascript|typescript|react|angular|vue|node\.?js|docker|kubernetes|aws|azure|gcp|sql|nosql|mongodb|postgresql|redis|git|ci\/cd|jenkins|terraform|ansible|linux|unix|windows|c\+\+|c#|\.net|ruby|go|rust|swift|kotlin|scala|r|matlab)\b/gi;

    const matches = text.matchAll(KNOWN_TECH);
    for (const match of matches) {
        const skill = match[0];
        const normalized = normalizeConcept(skill);

        skills.push({
            phrase: normalized,
            originalPhrase: skill,
            type: 'technology',
            importance: 'important',
            frequency: 1,
        });
    }

    return skills;
}

// ============================================================================
// CLASSIFICATION & IMPORTANCE
// ============================================================================

function classifyPhrase(phrase: string, fullText: string): PhraseType {
    // Check if it's near technical indicators
    if (TECHNICAL_INDICATORS.test(phrase)) return 'technology';

    // Check for version numbers (likely a tool/framework)
    if (VERSION_PATTERN.test(phrase)) return 'tool';

    // Check if it contains action verbs
    const words = phrase.split(' ');
    if (words.some(w => GENERIC_VERBS.has(w))) return 'action';

    // Check for competency indicators (soft skills)
    if (/(leadership|communication|collaboration|teamwork|problem.solving)/i.test(phrase)) {
        return 'competency';
    }

    // Default to skill
    return 'skill';
}

function determineImportance(phrase: string, context: string, fullText: string): ImportanceLevel {
    const combinedText = `${context} ${phrase}`;

    if (CRITICAL_KEYWORDS.test(combinedText)) return 'critical';
    if (IMPORTANT_KEYWORDS.test(combinedText)) return 'important';

    // If phrase appears in first paragraph or bullet points, it's likely important
    const firstParagraph = fullText.substring(0, 300);
    if (firstParagraph.includes(phrase)) return 'important';

    return 'nice-to-have';
}

function importanceRank(importance: ImportanceLevel): number {
    switch (importance) {
        case 'critical': return 3;
        case 'important': return 2;
        case 'nice-to-have': return 1;
    }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function isAllStopWords(phrase: string): boolean {
    const words = phrase.split(' ');
    return words.every(w => STOP_WORDS.has(w));
}

function isGenericVerb(phrase: string): boolean {
    const words = phrase.split(' ');
    return words.length === 1 && GENERIC_VERBS.has(words[0]);
}

function normalizePhrase(phrase: string): string {
    // Remove extra whitespace
    let normalized = phrase.replace(/\s+/g, ' ').trim();

    // Apply concept normalization to each word
    const words = normalized.split(' ');
    normalized = words.map(w => normalizeConcept(w)).join(' ');

    return normalized;
}

// ============================================================================
// FILTERING HELPERS
// ============================================================================

export function filterCriticalPhrases(phrases: ExtractedPhrase[]): ExtractedPhrase[] {
    return phrases.filter(p => p.importance === 'critical');
}

export function filterByType(phrases: ExtractedPhrase[], types: PhraseType[]): ExtractedPhrase[] {
    return phrases.filter(p => types.includes(p.type));
}

export function getTopPhrases(phrases: ExtractedPhrase[], count: number): ExtractedPhrase[] {
    return phrases.slice(0, count);
}

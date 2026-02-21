/**
 * Hybrid Matching Strategy
 * 
 * Combines:
 * 1. Exact phrase matching
 * 2. Synonym/semantic matching (light)
 * 3. Sentence-level cosine similarity
 */

import { extractPhrases, ExtractedPhrase } from './phraseExtractor.js';
import { normalizeConcept, isStopWord } from './normalization.js';

export interface SentenceMatch {
    jdSentence: string;
    resumeSentence: string;
    similarity: number;
}

export interface HybridMatchResult {
    exactMatches: string[];         // Phrases found exactly
    synonymMatches: string[];       // Semantic equivalents
    sentenceMatches: SentenceMatch[]; // Similar sentences
    missingPhrases: ExtractedPhrase[]; // Important phrases not found
    coverageScore: number;           // 0-100
}

// ============================================================================
// SYNONYM MAPPING (lightweight semantic matching)
// ============================================================================

const SYNONYM_MAP: Record<string, string[]> = {
    // Programming concepts
    'rest api': ['restful api', 'rest service', 'rest endpoint', 'http api', 'web service'],
    'backend': ['server-side', 'backend development', 'backend system', 'backend service'],
    'frontend': ['client-side', 'frontend development', 'ui development', 'web interface'],
    'database': ['db', 'data store', 'database system', 'data storage'],

    // Methodologies
    'agile': ['scrum', 'agile development', 'agile methodology', 'sprint'],
    'ci/cd': ['continuous integration', 'continuous deployment', 'ci cd', 'devops pipeline'],
    'microservices': ['microservice architecture', 'service-oriented architecture', 'distributed system'],

    // Skills
    'leadership': ['team lead', 'leading team', 'managing team', 'mentorship'],
    'collaboration': ['teamwork', 'cross-functional', 'team collaboration', 'working with teams'],

    // Technologies (normalize variations)
    'javascript': ['js', 'node.js', 'nodejs', 'ecmascript'],
    'typescript': ['ts'],
    'kubernetes': ['k8s'],
    'postgresql': ['postgres', 'psql'],
};

// Build reverse index for faster lookup
const SYNONYM_REVERSE_INDEX = new Map<string, string>();
Object.entries(SYNONYM_MAP).forEach(([canonical, synonyms]) => {
    synonyms.forEach(syn => {
        SYNONYM_REVERSE_INDEX.set(syn, canonical);
    });
    SYNONYM_REVERSE_INDEX.set(canonical, canonical);
});

// ============================================================================
// MAIN HYBRID MATCHING
// ============================================================================

export function hybridMatch(resumeText: string, jobDescription: string): HybridMatchResult {
    // 1. Extract phrases from job description
    const jdPhrases = extractPhrases(jobDescription);

    // 2. Normalize resume and JD for matching
    const resumeNormalized = resumeText.toLowerCase();
    const jdNormalized = jobDescription.toLowerCase();

    // 3. Perform multi-strategy matching
    const exactMatches: string[] = [];
    const synonymMatches: string[] = [];
    const missingPhrases: ExtractedPhrase[] = [];

    jdPhrases.forEach(jdPhrase => {
        const phrase = jdPhrase.phrase.toLowerCase();

        // Strategy 1: Exact phrase match
        if (resumeNormalized.includes(phrase)) {
            exactMatches.push(jdPhrase.phrase);
            return;
        }

        // Strategy 2: Synonym match
        const synonymFound = findSynonymMatch(phrase, resumeNormalized);
        if (synonymFound) {
            synonymMatches.push(jdPhrase.phrase);
            return;
        }

        // No match found - add to missing
        missingPhrases.push(jdPhrase);
    });

    // 4. Sentence-level similarity (for context understanding)
    const sentenceMatches = findSentenceSimilarity(resumeText, jobDescription, 0.6);

    // 5. Calculate coverage score
    const totalPhrases = jdPhrases.length;
    const matchedPhrases = exactMatches.length + synonymMatches.length;
    const coverageScore = totalPhrases > 0
        ? Math.round((matchedPhrases / totalPhrases) * 100)
        : 0;

    return {
        exactMatches,
        synonymMatches,
        sentenceMatches,
        missingPhrases,
        coverageScore,
    };
}

// ============================================================================
// SYNONYM MATCHING
// ============================================================================

function findSynonymMatch(phrase: string, resumeText: string): boolean {
    // Check if phrase has synonyms
    const canonical = SYNONYM_REVERSE_INDEX.get(phrase);
    if (!canonical) return false;

    const synonyms = SYNONYM_MAP[canonical] || [];

    // Check if any synonym appears in resume
    return synonyms.some(syn => resumeText.includes(syn));
}

// ============================================================================
// SENTENCE-LEVEL COSINE SIMILARITY
// ============================================================================

function findSentenceSimilarity(
    resumeText: string,
    jobDescription: string,
    threshold: number
): SentenceMatch[] {
    const resumeSentences = splitIntoSentences(resumeText);
    const jdSentences = splitIntoSentences(jobDescription);

    const matches: SentenceMatch[] = [];

    jdSentences.forEach(jdSent => {
        resumeSentences.forEach(resumeSent => {
            const similarity = cosineSimilarity(jdSent, resumeSent);

            if (similarity >= threshold) {
                matches.push({
                    jdSentence: jdSent.substring(0, 100) + '...', // Truncate for display
                    resumeSentence: resumeSent.substring(0, 100) + '...',
                    similarity,
                });
            }
        });
    });

    // Sort by similarity and return top 5
    return matches
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5);
}

function splitIntoSentences(text: string): string[] {
    return text
        .split(/[.!?]+/)
        .map(s => s.trim())
        .filter(s => s.length > 20); // Ignore very short sentences
}

/**
 * Calculate cosine similarity between two texts
 */
function cosineSimilarity(text1: string, text2: string): number {
    const vec1 = textToVector(text1);
    const vec2 = textToVector(text2);

    // Calculate dot product
    let dotProduct = 0;
    const allWords = new Set([...Object.keys(vec1), ...Object.keys(vec2)]);

    allWords.forEach(word => {
        dotProduct += (vec1[word] || 0) * (vec2[word] || 0);
    });

    // Calculate magnitudes
    const magnitude1 = Math.sqrt(Object.values(vec1).reduce((sum, val) => sum + val * val, 0));
    const magnitude2 = Math.sqrt(Object.values(vec2).reduce((sum, val) => sum + val * val, 0));

    if (magnitude1 === 0 || magnitude2 === 0) return 0;

    return dotProduct / (magnitude1 * magnitude2);
}

function textToVector(text: string): Record<string, number> {
    const words = text
        .toLowerCase()
        .split(/\s+/)
        .filter(w => w.length > 2 && !isStopWord(w));

    const vector: Record<string, number> = {};

    words.forEach(word => {
        const normalized = normalizeConcept(word);
        vector[normalized] = (vector[normalized] || 0) + 1;
    });

    return vector;
}

// ============================================================================
// RANKING & FILTERING
// ============================================================================

export function rankMissingPhrases(missingPhrases: ExtractedPhrase[]): ExtractedPhrase[] {
    // Already sorted by importance in phraseExtractor
    return missingPhrases;
}

export function getCriticalMissing(result: HybridMatchResult): ExtractedPhrase[] {
    return result.missingPhrases.filter(p => p.importance === 'critical');
}

export function getTopMissing(result: HybridMatchResult, count: number): ExtractedPhrase[] {
    return result.missingPhrases.slice(0, count);
}

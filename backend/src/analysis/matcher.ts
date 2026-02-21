
import { normalizeConcept, isStopWord } from './normalization.js';
import {
    ScoreBreakdown,
    calculateStructureScore,
    calculateImpactScore,
    calculateFormattingScore,
    calculateOverallScore
} from './scoring.js';
import { extractPhrases, ExtractedPhrase } from './phraseExtractor.js';
import { hybridMatch, HybridMatchResult } from './hybridMatcher.js';

export interface MatchResult {
    scoreBreakdown: ScoreBreakdown;
    matchedKeywords: string[];
    missingKeywords: string[];
    allKeywords: string[];
    // NEW: Enhanced phrase-based results
    phraseMatching?: {
        exactMatches: string[];
        synonymMatches: string[];
        missingPhrases: ExtractedPhrase[];
        coverageScore: number;
    };
}

/**
 * LEGACY: Robust keyword extractor (kept for backward compatibility)
 */
export function extractKeywords(text: string): string[] {
    if (!text) return [];

    const lowerText = text.toLowerCase();
    const regex = /[a-z0-9]+(?:[\.\+\#\-][a-z0-9]+)*|[\.\+\#][a-z0-9]+|\w+/g;
    const matches = lowerText.match(regex) || [];

    const keywords = matches
        .map(word => word.replace(/^[\.\-]+|[\.\-]+$/g, ''))
        .filter(word => word.length > 1 && !isStopWord(word) && isNaN(Number(word)))
        .map(word => normalizeConcept(word))
        .filter(word => word.length > 1);

    return Array.from(new Set(keywords));
}

/**
 * ENHANCED: Phrase-based matching with hybrid strategy
 */
export function calculateScore(resumeText: string, jdText: string): MatchResult {
    // 1. Use hybrid phrase-based matching (NEW)
    let hybridResult: HybridMatchResult | null = null;
    try {
        hybridResult = hybridMatch(resumeText, jdText);
    } catch (e) {
        console.warn('[Matcher] Phrase-based matching failed, falling back to legacy:', e);
    }

    // 2. Calculate component scores
    const structureScore = calculateStructureScore(resumeText);
    const impactScore = calculateImpactScore(resumeText);
    const formattingScore = calculateFormattingScore(resumeText);

    // 3. Calculate skills score from hybrid matching
    let skillsScore = 0;
    let matchedKeywords: string[] = [];
    let missingKeywords: string[] = [];
    let allKeywords: string[] = [];

    if (hybridResult) {
        // Use phrase-based coverage score
        skillsScore = hybridResult.coverageScore;
        matchedKeywords = [...hybridResult.exactMatches, ...hybridResult.synonymMatches];
        missingKeywords = hybridResult.missingPhrases.map(p => p.phrase);
        allKeywords = [
            ...hybridResult.exactMatches,
            ...hybridResult.synonymMatches,
            ...hybridResult.missingPhrases.map(p => p.phrase)
        ];
    } else {
        // Fallback to legacy keyword matching
        const jdKeywords = extractKeywords(jdText);
        const resumeConcepts = new Set(extractKeywords(resumeText));

        if (jdKeywords.length === 0) {
            const emptyScore = calculateOverallScore(structureScore, 0, impactScore, formattingScore);
            return {
                scoreBreakdown: emptyScore,
                matchedKeywords: [],
                missingKeywords: [],
                allKeywords: []
            };
        }

        const matched = new Set<string>();
        const missing = new Set<string>();

        for (const keyword of jdKeywords) {
            if (resumeConcepts.has(keyword)) {
                matched.add(keyword);
            } else {
                missing.add(keyword);
            }
        }

        matchedKeywords = Array.from(matched);
        missingKeywords = Array.from(missing);
        allKeywords = jdKeywords;

        skillsScore = Math.round((matchedKeywords.length / (matchedKeywords.length + missingKeywords.length)) * 100);
    }

    // 4. Calculate overall score
    const matchScore = calculateOverallScore(
        structureScore,
        skillsScore || 0,
        impactScore,
        formattingScore
    );

    return {
        scoreBreakdown: matchScore,
        matchedKeywords,
        missingKeywords,
        allKeywords,
        // Include hybrid results for advanced features
        phraseMatching: hybridResult ? {
            exactMatches: hybridResult.exactMatches,
            synonymMatches: hybridResult.synonymMatches,
            missingPhrases: hybridResult.missingPhrases,
            coverageScore: hybridResult.coverageScore,
        } : undefined
    };
}

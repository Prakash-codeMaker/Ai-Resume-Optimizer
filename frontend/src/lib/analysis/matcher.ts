
import { normalizeConcept, isStopWord } from './normalization';
import {
    ScoreBreakdown,
    calculateStructureScore,
    calculateImpactScore,
    calculateFormattingScore,
    calculateIntegrityScore,
    calculateOverallScore
} from './scoring';
import { SemanticAnalysis } from '../api';

export interface MatchResult {
    scoreBreakdown: ScoreBreakdown;
    matchedKeywords: string[];
    missingKeywords: string[];
    allKeywords: string[];
}

/**
 * Creates a baseline SemanticAnalysis object from rule-based results.
 * Used as an immediate result before AI enhancement or as a final fallback.
 */
export function toSemanticAnalysis(result: MatchResult): SemanticAnalysis {
    return {
        overallMatch: result.scoreBreakdown.total,
        scoreBreakdown: result.scoreBreakdown,
        matchedConcepts: result.matchedKeywords,
        missingConcepts: {
            technical: result.missingKeywords,
            experience: [],
            collaboration: []
        },
        explanation: "Analysis complete. Optimization opportunities identified in skills and impact.",
        visibilityInsights: [],
        jdDNA: {
            tone: 'technical',
            priorityLevel: 'Medium',
            focusPoints: []
        },
        skillPivots: []
    };
}

/**
 * Robust keyword extractor that preserves technical terms and normalizes concepts.
 * Now supports phrase-level extraction (2-4 words) for semantic matching.
 */
export function extractKeywords(text: string): string[] {
    if (!text) return [];

    const lowerText = text.toLowerCase();

    // 1. Single Word Extraction (preserving technical symbols)
    const singleRegex = /[a-z0-9]+(?:[\.\+\#\-][a-z0-9]+)*|[\.\+\#][a-z0-9]+|\w+/g;
    const singleMatches = lowerText.match(singleRegex) || [];

    const singleKeywords = singleMatches
        .map(word => word.replace(/^[\.\-]+|[\.\-]+$/g, ''))
        .filter(word => word.length > 1 && !isStopWord(word) && isNaN(Number(word)))
        .map(word => normalizeConcept(word));

    // 2. Phrase-Level Extraction (2-4 words)
    // We look for common technical phrases or action-oriented phrases
    const phrases: string[] = [];
    const sentences = lowerText.split(/[.!?\n]/);

    sentences.forEach(sentence => {
        const words = sentence.trim().split(/\s+/).filter(w => w.length > 1);
        for (let i = 0; i < words.length - 1; i++) {
            // 2-word phrases
            const p2 = `${words[i]} ${words[i + 1]}`;
            if (!isStopWord(words[i]) && !isStopWord(words[i + 1])) phrases.push(p2);

            // 3-word phrases
            if (i < words.length - 2) {
                const p3 = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
                phrases.push(p3);
            }
        }
    });

    // 3. Combine and filter
    const allKeywords = [...singleKeywords, ...phrases];

    // Filter out very generic verbs or company-specific noise if needed
    const forbidden = ['developed', 'managed', 'worked', 'using', 'from', 'level', 'microsoft', 'google', 'amazon', 'meta', 'apple', 'the', 'and'];

    return allKeywords
        .filter(kw => !forbidden.includes(kw.toLowerCase()));
}

export function calculateScore(resumeText: string, jdText: string): MatchResult {
    const rawJdKeywords = extractKeywords(jdText);
    const jdKeywords = Array.from(new Set(rawJdKeywords));
    const resumeConcepts = new Set(extractKeywords(resumeText));

    // Calculate component scores
    const structureScore = calculateStructureScore(resumeText);
    const impactScore = calculateImpactScore(resumeText);
    const formattingScore = calculateFormattingScore(resumeText);
    const integrityScore = calculateIntegrityScore(resumeText);

    if (jdKeywords.length === 0) {
        const emptyScore = calculateOverallScore(structureScore, 0, impactScore, formattingScore, integrityScore);
        return {
            scoreBreakdown: emptyScore,
            matchedKeywords: [],
            missingKeywords: [],
            allKeywords: []
        };
    }

    // Keyword Frequency Map for prioritizing "Hot" keywords (2026 industry best practice)
    const frequencyMap: Record<string, number> = {};
    rawJdKeywords.forEach(kw => {
        frequencyMap[kw] = (frequencyMap[kw] || 0) + 1;
    });

    const matched = new Set<string>();
    const missing = new Set<string>();

    for (const keyword of jdKeywords) {
        if (resumeConcepts.has(keyword)) {
            matched.add(keyword);
        } else {
            missing.add(keyword);
        }
    }

    const matcheArray = Array.from(matched);
    const missingArray = Array.from(missing)
        .sort((a, b) => {
            // Priority 1: Frequency in JD (Higher is better)
            const freqDiff = frequencyMap[b] - frequencyMap[a];
            if (freqDiff !== 0) return freqDiff;
            // Priority 2: Length (Longer phrases usually better)
            return b.length - a.length;
        })
        .slice(0, 15); // Limit to top 15 suggestions

    // Skills Score (40% of total)
    const skillsScore = Math.round((matcheArray.length / (matcheArray.length + missingArray.length)) * 100);

    const matchScore = calculateOverallScore(
        structureScore,
        skillsScore || 0,
        impactScore,
        formattingScore,
        integrityScore
    );

    return {
        scoreBreakdown: matchScore,
        matchedKeywords: matcheArray,
        missingKeywords: missingArray,
        allKeywords: jdKeywords
    };
}

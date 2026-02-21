import { extractKeywords, calculateScore, type MatchResult } from './matcher';

export interface ATSReport extends MatchResult {
    wordCount: number;
    readingTime: number;
    bulletPointCount: number;
    hasContactInfo: boolean;
}

export function generateFullReport(resumeText: string, jdText: string): ATSReport {
    const matchResult = calculateScore(resumeText, jdText);

    const words = resumeText.split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;

    // Average reading speed is ~200-250 wpm
    const readingTime = Math.ceil(wordCount / 225);

    const bulletPointCount = (resumeText.match(/[\n•·*]/g) || []).length;

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    const hasContactInfo = emailRegex.test(resumeText) || phoneRegex.test(resumeText);

    return {
        ...matchResult,
        wordCount,
        readingTime,
        bulletPointCount,
        hasContactInfo
    };
}

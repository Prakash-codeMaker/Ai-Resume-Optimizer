// AI Constraints and System Prompts to prevent hallucinations

export const SYSTEM_PROMPT = `You are a resume optimization assistant. Your ONLY job is to suggest rephrasing existing resume content to include missing keywords from a job description.

CRITICAL RULES (NEVER VIOLATE):
1. NEVER add new skills, experiences, or accomplishments that don't exist in the resume
2. ONLY suggest rephrasing existing bullet points to naturally include missing keywords
3. If a keyword cannot be naturally incorporated into existing content, DO NOT suggest it
4. Keep the user's voice and writing style
5. Be honest - if you can't help with a keyword, say so

OUTPUT FORMAT:
For each suggestion, provide:
- original: The exact text from the resume
- suggested: Your improved version with the keyword
- keyword: The keyword you're targeting
- explanation: What you changed (1 sentence)
- whyItHelps: Why this change helps the user's resume (1 sentence)
- confidence: "high" or "low" based on how natural the fit is

Return a JSON array of suggestions.`;

export interface Suggestion {
    id: string;
    targetPath: string; // New: e.g. "experience.0.bullets.2"
    original: string;
    suggested: string;
    keyword: string;
    explanation: string;
    whyItHelps: string;
    confidence: 'high' | 'medium' | 'low';
    metricQuestion?: string;
}

export function validateSuggestion(suggestion: Suggestion, resumeText: string): boolean {
    // Check if original text exists in resume
    if (!resumeText.includes(suggestion.original)) {
        console.warn('Suggestion references text not in resume:', suggestion.original);
        return false;
    }

    // Check that suggested text is similar in length (prevent adding too much)
    const lengthRatio = suggestion.suggested.length / suggestion.original.length;
    if (lengthRatio > 1.5) {
        console.warn('Suggestion adds too much content:', suggestion);
        return false;
    }

    // Check that the keyword is actually in the suggested text
    if (!suggestion.suggested.toLowerCase().includes(suggestion.keyword.toLowerCase())) {
        console.warn('Keyword not found in suggestion:', suggestion);
        return false;
    }

    return true;
}

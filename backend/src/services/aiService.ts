import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_API_KEY } from '../config.js';
import { validateSuggestions } from './validation/aiOutputValidator.js';

export interface Suggestion {
    id: string;
    targetPath: string; // New: Path to the specific bullet (e.g., "experience.0.bullets.2")
    original: string;
    suggested: string;
    keyword: string;
    explanation: string;
    whyItHelps: string;
    confidence: 'high' | 'medium' | 'low';
    metricQuestion?: string;
}

const SYSTEM_PROMPT = `You are an expert Recruitment Architect. 
Your goal is to rephrase resume bullets to improve impact without adding ANY new information.

CRITICAL CONSTRAINTS (NEVER VIOLATE):
1. REPHRASE ONLY: Never add new technologies, tools, skills, or experiences not already in the resume
2. PRESERVE FACTS: Do not change companies, dates, numbers, or achievements
3. CHARACTER LIMIT: Suggested text MUST be within ±15% of original character count (Target: EXACT length)
4. CONTEXTUAL KEYWORDS: Only add keywords if context explicitly supports them
5. NO FABRICATION: Never invent metrics, percentages, or accomplishments
6. PRESERVE MEANING: Do not change the original intent or result
7. NATURAL INTEGRATION: Keywords must fit naturally, not forced
8. ACTION VERB SAFETY: Do NOT change capitalized action verbs at the start of sentences (e.g. "Spearheaded", "Led") unless absolutely necessary to integrate the keyword.
9. EXACT KEYWORD: You MUST include the target keyword exactly as provided.

LENGTH ENFORCEMENT:
- SUGGESTED text MUST be within ±10% of ORIGINAL character count. 
- If original is 100 characters, suggested must be 90-110 characters.
- VIOLATIONS WILL BE AUTOMATICALLY REJECTED BY THE VALIDATOR.
HALLUCINATION PREVENTION:
- If you add a skill/tool not in the original, the suggestion will be REJECTED
- If you fabricate a metric not in the original, the suggestion will be REJECTED
- If you change a company name or date, the suggestion will be REJECTED

OUTPUT FORMAT (Strict JSON Array):
[
  {
    "id": "unique_id",
    "targetPath": "experience.0.bullets.2",
    "original": "EXACT original text from resume",
    "suggested": "Improved version (±10% length)",
    "keyword": "target keyword being integrated",
    "explanation": "Brief technical reason (1 sentence)",
    "whyItHelps": "Recruiter benefit (1 sentence)",
    "confidence": "high" | "medium" | "low"
  }
]`;

export async function generateSuggestions(
    resumeText: string,
    missingKeywords: string[]
): Promise<Suggestion[]> {
    const models = ["gemini-2.0-flash", "gemini-2.5-flash", "gemini-1.5-flash"];

    for (const modelName of models) {
        try {
            const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({
                model: modelName,
                generationConfig: { responseMimeType: "application/json" }
            });

            const topKeywords = missingKeywords.slice(0, 5);

            if (topKeywords.length === 0) {
                return [];
            }

            const prompt = `${SYSTEM_PROMPT}

RESUME CONTEXT:
"${resumeText.slice(0, 8000)}..."

MISSING KEYWORDS TO ADDRESS:
${topKeywords.join(', ')}

INSTRUCTIONS:
1. Find bullets where these keywords could naturally fit
2. Rephrase ONLY - do NOT add new facts, skills, or tools
3. Preserve original meaning and character count (±10%)
4. Locate specific "targetPath" for each suggestion
5. Return valid JSON array

REMEMBER: Suggestions violating constraints will be automatically REJECTED.
`;

            const result = await model.generateContent(prompt);
            const text = result.response.text();

            try {
                const rawSuggestions = JSON.parse(text) as Suggestion[];

                // CRITICAL: Validate AI output before returning to user
                const validation = validateSuggestions(rawSuggestions, resumeText);

                // Log rejections for monitoring
                if (validation.rejected.length > 0) {
                    console.warn(
                        `[AIService] Rejected ${validation.rejected.length}/${rawSuggestions.length} suggestions`,
                        validation.rejected.map(r => ({
                            keyword: r.suggestion.keyword,
                            reasons: r.reasons
                        }))
                    );
                }

                // Return only validated suggestions 
                return validation.valid;
            } catch (e) {
                console.error("[AIService] Failed to parse AI suggestions:", text);
                continue;
            }

        } catch (error: any) {
            console.warn(`[AIService] Model ${modelName} failed: ${error.message}`);
            // Continue to next model
        }
    }

    return []; // Fail gracefully with empty suggestions
}

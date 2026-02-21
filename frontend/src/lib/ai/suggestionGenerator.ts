import { GoogleGenerativeAI } from '@google/generative-ai';
import { SYSTEM_PROMPT, type Suggestion, validateSuggestion } from './constraints';

// Note: In production, this should be in an environment variable
const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

export async function generateSuggestions(
    resumeText: string,
    missingKeywords: string[]
): Promise<Suggestion[]> {
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({
            model: "gemini-2.0-flash",
        });

        const topKeywords = missingKeywords.slice(0, 5);

        const prompt = `${SYSTEM_PROMPT}

RESUME TEXT:
${resumeText}

MISSING KEYWORDS TO INCORPORATE:
${topKeywords.join(', ')}

TASK: Suggest how to rephrase existing resume content to naturally include these keywords. Focus on the most impactful changes. Provide 3-5 suggestions maximum.

Return ONLY a valid JSON array of suggestions, no other text.`;

        const result = await model.generateContent({
            contents: [
                {
                    role: "user",
                    parts: [{ text: prompt }],
                },
            ],
        });

        const response = result.response;
        const text = response.text();

        // Parse JSON response
        let suggestions: Suggestion[];
        try {
            // Extract JSON from markdown code blocks if present
            const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\[[\s\S]*\]/);
            const jsonText = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : text;
            suggestions = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('Failed to parse AI response:', text);
            // Fallback to mock on parse error
            return generateMockSuggestions(resumeText, topKeywords);
        }

        // 2. Post-process: Add IDs and attempt to find target paths
        const processedSuggestions = suggestions.map((s, idx) => {
            const id = `ai-${Date.now()}-${idx}`;

            // Try to find a path for this suggestion
            // (In a real app, the AI might return the path directly, but here we heuristic match)
            return {
                ...s,
                id,
                targetPath: s.targetPath || '', // Fallback for surgical replacement
                whyItHelps: s.whyItHelps || s.explanation || 'No reason provided.'
            };
        });

        // Validate all suggestions
        const validSuggestions = processedSuggestions.filter(s => validateSuggestion(s, resumeText));

        if (validSuggestions.length === 0) {
            return generateMockSuggestions(resumeText, topKeywords);
        }

        return validSuggestions;
    } catch (error: any) {
        console.error('Gemini generation failed:', error);
        // Graceful failure: fallback to rule-based mock suggestions
        return generateMockSuggestions(resumeText, missingKeywords.slice(0, 5));
    }
}

function generateMockSuggestions(resumeText: string, keywords: string[]): Suggestion[] {
    // Simple rule-based "AI" mock for demonstration when API is restricted or fails
    const mockSuggestions: Suggestion[] = [];
    const bulletPoints = resumeText.split(/[\n•·]/).map(p => p.trim()).filter(p => p.length > 20);

    for (let i = 0; i < Math.min(keywords.length, 3); i++) {
        const keyword = keywords[i];
        const targetPoint = bulletPoints[i % bulletPoints.length];

        if (targetPoint) {
            mockSuggestions.push({
                id: `mock-${Date.now()}-${i}`,
                targetPath: '', // Will fallback to global replacement
                original: targetPoint,
                suggested: `${targetPoint} ensuring high performance and scalability using ${keyword}.`,
                keyword: keyword,
                explanation: `Incorporated the missing keyword '${keyword}' into an existing bullet point.`,
                whyItHelps: `Using industry-standard terms like '${keyword}' increases your visibility in applicant tracking systems for technical roles.`,
                confidence: 'high'
            });
        }
    }

    return mockSuggestions;
}

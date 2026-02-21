import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_API_KEY } from '../config.js';
import { calculateScore, MatchResult } from '../analysis/matcher.js';

export interface SemanticAnalysis {
    overallMatch: number;
    scoreBreakdown: {
        structure: number;
        skills: number;
        impact: number;
        formatting: number;
        integrity: number;
    };
    matchedConcepts: string[];
    missingConcepts: {
        technical: string[];
        experience: string[];
        collaboration: string[];
    };
    explanation: string;
    visibilityInsights: string[];
    jdDNA: {
        tone: 'technical' | 'leadership' | 'creative' | 'operational';
        priorityLevel: 'High' | 'Medium' | 'Low';
        focusPoints: string[];
    };
    skillPivots: {
        missing: string;
        substitute: string;
        bridgingPhrase: string;
    }[];
}

const ANALYSIS_PROMPT = `You are an expert ATS (Applicant Tracking System) and Senior Technical Recruiter specializing in 2026 industry standards (Rezi, Teal, Jobscan).
Your task is to provide search visibility insights, identify subtle gaps, and suggest natural ways to incorporate keywords.

CONTEXT:
We have already calculated a match score based on technical keywords. 
Your job is to provide the "Expert Context" (The Why, The Where, and The How).

INPUTS:
RESUME: {resumeText}
JOB DESCRIPTION: {jdText}

GUIDELINES (2026 BEST PRACTICES):
1. NATURAL INSERTION: Suggest exactly WHERE in the resume (which role or project) a missing keyword like "SQL" should be added to sound natural.
2. QUANTIFICATION: Identify vague bullet points and suggest how to add metrics (%, $, time).
3. ATS TRAPS: Mention if the formatting or section titles might confuse parsers.

OUTPUT FORMAT:
Return ONLY a valid JSON object:
{
  "missingConcepts": {
    "technical": ["subtle_semantic_gap1", "missing_concept2"], 
    "experience": ["missing_experience_type"],
    "collaboration": ["missing_soft_skill"]
  },
  "explanation": "A professional summary explaining match quality and top 1-2 priority improvements.",
  "visibilityInsights": [
    "Recruiter-focused insight about searchability (e.g., 'Recruiters filter by X, consider adding it').",
    "NATURAL INSERTION TIP: 'Think about adding [Keyword] to your [Role] experience to reflect [Specific Achievement].'",
    "QUANTIFIER TIP: 'Your bullet about [Task] is vague; quantify it by mentioning [Metric Type].'"
  ],
  "jdDNA": {
    "tone": "technical" | "leadership" | "creative" | "operational",
    "priorityLevel": "High" | "Medium" | "Low",
    "focusPoints": ["critical_requirement1", "priority2"]
  },
  "skillPivots": [
    {
      "missing": "skill_not_on_resume_but_in_JD",
      "substitute": "relevant_skill_FOUND_on_resume",
      "bridgingPhrase": "How to frame your experience to cover the gap (e.g., 'Pivoting from X to Y')"
    }
  ]
}`;

const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function analyzeSemanticMatch(
    resumeText: string,
    jdText: string
): Promise<SemanticAnalysis> {

    // 1. Deterministic Local Calculation (The Source of Truth for Score)
    const localResult = calculateScore(resumeText, jdText);

    // AI Best Practice 2026: Robust Model Switching & Key Fallback
    const keys = [GEMINI_API_KEY];
    const models = ["gemini-2.0-flash", "gemini-2.5-flash", "gemini-1.5-flash"]; // Prioritize 2.0/2.5 for 2026

    for (const key of keys) {
        if (!key) continue;
        for (let i = 0; i < models.length; i++) {
            const modelName = models[i];
            try {
                const genAI = new GoogleGenerativeAI(key);
                const model = genAI.getGenerativeModel({
                    model: modelName,
                    generationConfig: { responseMimeType: "application/json" }
                });

                console.log(`Attempting analysis with ${modelName}...`);
                const prompt = ANALYSIS_PROMPT
                    .replace('{resumeText}', resumeText.slice(0, 15000))
                    .replace('{jdText}', jdText.slice(0, 5000));

                const result = await model.generateContent(prompt);
                const aiData = JSON.parse(result.response.text());

                // Success! Merge and return.
                return {
                    overallMatch: localResult.scoreBreakdown.total,
                    scoreBreakdown: {
                        structure: localResult.scoreBreakdown.structure,
                        skills: localResult.scoreBreakdown.skills,
                        impact: localResult.scoreBreakdown.impact,
                        formatting: localResult.scoreBreakdown.formatting,
                        integrity: (localResult.scoreBreakdown as any).integrity || 0
                    },
                    matchedConcepts: localResult.matchedKeywords,
                    missingConcepts: {
                        technical: Array.from(new Set([
                            ...localResult.missingKeywords,
                            ...(aiData.missingConcepts?.technical || [])
                        ])).slice(0, 10),
                        experience: aiData.missingConcepts?.experience || [],
                        collaboration: aiData.missingConcepts?.collaboration || []
                    },
                    explanation: aiData.explanation || "Analysis complete.",
                    visibilityInsights: aiData.visibilityInsights || [],
                    jdDNA: aiData.jdDNA || { tone: 'technical', priorityLevel: 'Medium', focusPoints: [] },
                    skillPivots: aiData.skillPivots || []
                };
            } catch (err: any) {
                console.warn(`Model ${modelName} failed: ${err.message}`);

                // Exponential Backoff if Quota Exceeded (429)
                if (err.message.includes('429') || err.message.includes('Quota exceeded')) {
                    const delay = Math.pow(2, i + 1) * 1000;
                    console.log(`Quota exceeded, backing off for ${delay}ms...`);
                    await sleep(delay);
                }

                // Continue to next model or key
            }
        }
    }

    // If all AI attempts fail, fallback to deterministic result
    console.error('All AI analysis attempts failed. Falling back to deterministic results.');
    return {
        overallMatch: localResult.scoreBreakdown.total,
        scoreBreakdown: {
            structure: localResult.scoreBreakdown.structure,
            skills: localResult.scoreBreakdown.skills,
            impact: localResult.scoreBreakdown.impact,
            formatting: localResult.scoreBreakdown.formatting,
            integrity: (localResult.scoreBreakdown as any).integrity || 0
        },
        matchedConcepts: localResult.matchedKeywords,
        missingConcepts: {
            technical: localResult.missingKeywords.slice(0, 10),
            experience: [],
            collaboration: []
        },
        explanation: "AI analysis unavailable. Showing deterministic match results based on technical skills and resume structure.",
        visibilityInsights: [],
        jdDNA: { tone: 'technical', priorityLevel: 'Medium', focusPoints: [] },
        skillPivots: []
    };
}

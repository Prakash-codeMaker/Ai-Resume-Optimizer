const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export type ApiResult<T> =
    | { success: true; data: T }
    | { success: false; error: string };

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

/**
 * Generic safe request wrapper
 * GUARANTEE: This function NEVER throws. It ALWAYS returns ApiResult.
 */
async function safeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    timeoutMs: number = 4000 // Strict 4s timeout
): Promise<ApiResult<T>> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);

    try {
        // Fallback: Get token from localStorage (where Zustand persists it)
        let token = '';
        try {
            const stored = localStorage.getItem('optimizer-storage');
            if (stored) {
                const parsed = JSON.parse(stored);
                token = parsed.state?.token || '';
            }
        } catch (e) {
            // Silently fail if localStorage is unavailable
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                ...options.headers,
                ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            },
            credentials: 'include',
            signal: controller.signal,
        });

        clearTimeout(id);

        if (!response.ok) {
            // Try to parse error message, but fail gracefully if JSON is invalid
            const errorData = await response.json().catch(() => ({}));
            return {
                success: false,
                error: errorData.error || `Server unavailable (${response.status})`
            };
        }

        const data = await response.json();
        return { success: true, data };
    } catch (error: any) {
        clearTimeout(id);

        // Silent logging for debugging, but never crash
        if (process.env.NODE_ENV === 'development') {
            console.warn(`API Warning (${endpoint}):`, error.message);
        }

        if (error.name === 'AbortError') {
            return { success: false, error: 'Request timed out' };
        }

        return {
            success: false,
            error: 'Service temporarily unavailable' // User-safe message
        };
    }
}

export const api = {
    /**
     * Parse resume with automatic client-side fallback
     */
    parseResume: async (file: File): Promise<ApiResult<{ text: string }>> => {
        // 1. Try API first (Relaxed 10s timeout for larger files)
        const formData = new FormData();
        formData.append('resume', file);

        const result = await safeRequest<{ text: string }>('/parse', {
            method: 'POST',
            body: formData,
        }, 10000);

        if (result.success) {
            return result;
        }

        const serverError = (result as any).error;
        console.warn("[API] Server-side parsing failed, attempting client-side fallback...", serverError);

        // 2. Client-side fallback if API fails
        try {
            const pdfjs = await import('pdfjs-dist');

            // Use a specific, stable version for the worker from a reliable CDN
            // Use unpkg for better version matching with npm
            pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjs.getDocument({
                data: arrayBuffer,
                useWorkerFetch: true,
                isEvalSupported: false,
            });

            const pdf = await loadingTask.promise;
            let text = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                const pageText = content.items
                    .map((item: any) => item.str)
                    .join(' ');
                text += pageText + '\n';
            }

            if (!text.trim()) {
                throw new Error('Fallback extracted empty text');
            }

            return { success: true, data: { text: text.trim() } };
        } catch (fallbackError: any) {
            console.error("[API] Fallback parsing failed:", fallbackError);
            return {
                success: false,
                error: `Parsing failed: ${serverError === 'Request timed out' ? 'File too complex' : 'Unsupported format'}. Please try a simpler PDF.`
            };
        }
    },

    /**
     * Optional health check - NEVER blocks UI
     */
    checkHealth: async (): Promise<ApiResult<{ status: string }>> => {
        return safeRequest<{ status: string }>('/health', { method: 'GET' }, 2000); // Fast timeout
    },

    /**
     * Semantic Analysis - Progressive Enhancement
     */
    analyzeResume: async (resumeText: string, jobDescription: string): Promise<ApiResult<SemanticAnalysis>> => {
        return safeRequest<SemanticAnalysis>('/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resumeText, jobDescription }),
        });
    },

    /**
     * AI Suggestions - Progressive Enhancement
     */
    getSuggestions: async (resumeText: string, missingKeywords: string[]): Promise<ApiResult<any>> => {
        return safeRequest<any>('/suggestions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resumeText, missingKeywords }),
        });
    },

    // Auth Methods
    register: async (data: any): Promise<ApiResult<{ user: any, token: string }>> => {
        return safeRequest<{ user: any, token: string }>('/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    login: async (data: any): Promise<ApiResult<{ user: any, token: string }>> => {
        return safeRequest<{ user: any, token: string }>('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
    },

    logout: async (): Promise<ApiResult<{ success: boolean }>> => {
        return safeRequest<{ success: boolean }>('/auth/logout', {
            method: 'POST',
        });
    },

    getMe: async (): Promise<ApiResult<{ user: any }>> => {
        return safeRequest<{ user: any }>('/auth/me', {
            method: 'GET',
        });
    },

    createCheckoutSession: async (): Promise<ApiResult<{ url: string }>> => {
        return safeRequest<{ url: string }>('/payments/create-checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        });
    },
};

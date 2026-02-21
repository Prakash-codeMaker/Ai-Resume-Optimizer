import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SemanticAnalysis, api } from './api';
import { Suggestion } from './ai/constraints';
import { calculateScore, toSemanticAnalysis } from './analysis/matcher';

interface HistoryState {
    resumeText: string;
}

export interface User {
    id: number;
    email: string;
    name: string;
    subscription_tier: 'free' | 'pro';
}

interface OptimizerState {
    // Auth State
    user: User | null;
    token: string | null;
    isAuthModalOpen: boolean;
    setAuthModalOpen: (isOpen: boolean) => void;
    setUser: (user: User | null, token?: string | null) => void;
    logout: () => Promise<void>;

    // Current Data
    resumeText: string;
    resumeStructure: any | null; // Structured JSON
    jobDescription: string;
    analysis: SemanticAnalysis | null;
    suggestions: Suggestion[];

    // UI State
    isParsing: boolean;
    isAnalyzing: boolean;
    isGeneratingSuggestions: boolean;
    error: string | null;

    // History (Undo/Redo)
    history: HistoryState[];
    historyIndex: number;

    // Actions
    initializeStore: (resume: string, jd: string) => void;
    setResumeText: (text: string, saveToHistory?: boolean) => void;
    setJobDescription: (text: string) => void;
    setAnalysis: (analysis: SemanticAnalysis | null) => void;
    setSuggestions: (suggestions: Suggestion[]) => void;
    setError: (error: string | null) => void;

    // Async Actions - FAILURE RESILIENT
    analyzeResume: () => Promise<void>;
    generateSuggestions: () => Promise<void>;
    acceptSuggestion: (suggestion: Suggestion) => Promise<void>;

    // History Actions
    undo: () => void;
    redo: () => void;
    reset: () => void;
}

const MAX_HISTORY = 30;

export const useOptimizerStore = create<OptimizerState>()(
    persist(
        (set, get) => ({
            // Auth State
            user: null,
            token: null,
            isAuthModalOpen: false,

            // Current Data
            resumeText: '',
            resumeStructure: null,
            jobDescription: '',
            analysis: null,
            suggestions: [],
            isParsing: false,
            isAnalyzing: false, // Must reset on all paths
            isGeneratingSuggestions: false, // Must reset on all paths
            error: null,
            history: [],
            historyIndex: -1,

            // Actions
            initializeStore: (resume, jd) => {
                const { history } = get();
                // Avoid re-initialization if same data
                if (resume === get().resumeText && jd === get().jobDescription) return;

                let structure = null;
                try {
                    const { parseToCanonical } = require('./templates/parser');
                    structure = parseToCanonical(resume).structure;
                } catch (e) {
                    console.warn("Failed to parse structure during initialization", e);
                }

                set({
                    resumeText: resume,
                    resumeStructure: structure,
                    jobDescription: jd,
                    history: [{ resumeText: resume }],
                    historyIndex: 0,
                    // Preserve analysis/suggestions if already present, don't wipe blindly
                    error: null
                });
            },

            // Auth Actions
            setUser: (user: User | null, token: string | null = null) => {
                if (token) set({ user, token });
                else set({ user });
            },
            setAuthModalOpen: (isOpen: boolean) => set({ isAuthModalOpen: isOpen }),
            logout: async () => {
                await api.logout();
                set({ user: null, resumeText: '', analysis: null });
                localStorage.removeItem('resumeText');
                localStorage.removeItem('jobDescription');
            },

            setResumeText: (text, addToHistory = true) => {
                const { resumeText, history, historyIndex } = get();
                if (text === resumeText) return;

                // Sync structure whenever text changes (fallback or manual edit)
                let structure = get().resumeStructure;
                try {
                    const { parseToCanonical } = require('./templates/parser');
                    structure = parseToCanonical(text).structure;
                } catch (e) {
                    console.warn("Failed to update structure on text change", e);
                }

                if (!addToHistory) {
                    set({ resumeText: text, resumeStructure: structure });
                    return;
                }

                const newHistory = history.slice(0, historyIndex + 1);
                newHistory.push({ resumeText: text });

                if (newHistory.length > MAX_HISTORY) {
                    newHistory.shift();
                }

                set({
                    resumeText: text,
                    resumeStructure: structure,
                    history: newHistory,
                    historyIndex: newHistory.length - 1
                });
            },

            setJobDescription: (text) => set({ jobDescription: text }),
            setAnalysis: (analysis) => set({ analysis }),
            setSuggestions: (suggestions) => set({ suggestions }),
            setError: (error) => set({ error }),

            analyzeResume: async () => {
                const { resumeText, jobDescription } = get();
                // Basic validation
                if (!resumeText || !jobDescription) return;

                // 1. Calculate Rule-Based Results Immediately (Deterministic)
                const ruleResult = calculateScore(resumeText, jobDescription);
                const initialAnalysis = toSemanticAnalysis(ruleResult);

                // Update state immediately so UI feels snappy
                set({
                    analysis: initialAnalysis,
                    isAnalyzing: true,
                    error: null
                });

                try {
                    // 2. Fetch AI Insights (Progressive Enhancement)
                    const result = await api.analyzeResume(resumeText, jobDescription);

                    if (result.success) {
                        // Merge AI results with rule-based score
                        // We prioritize the backend results as they include hybrid matching & AI context
                        set({
                            analysis: {
                                ...result.data,
                                // Use the backend's calculated overall score and breakdown
                                // which is more sophisticated (hybrid phrase matching)
                            }
                        });
                    } else {
                        // AI failed? Just update the explanation to indicate fallback
                        if (get().analysis?.explanation === initialAnalysis.explanation) {
                            set({
                                analysis: {
                                    ...initialAnalysis,
                                    explanation: "AI analysis unavailable. Showing keyword matches only."
                                }
                            });
                        }
                        console.warn("AI Analysis Enhancement skipped:", (result as any).error);
                    }
                } catch (err) {
                    console.error("Critical Store Error during AI enhancement:", err);
                } finally {
                    set({ isAnalyzing: false });
                }
            },

            generateSuggestions: async () => {
                const { resumeText, analysis } = get();
                console.log("[Store] Generating suggestions...", { hasAnalysis: !!analysis });
                if (!analysis) {
                    console.warn("[Store] No analysis found, skipping generation.");
                    return;
                }

                const allMissing = [
                    ...analysis.missingConcepts.technical,
                    ...analysis.missingConcepts.experience,
                    ...analysis.missingConcepts.collaboration
                ];

                console.log("[Store] Missing concepts to optimize:", allMissing);

                if (allMissing.length === 0) {
                    console.warn("[Store] No missing concepts, skipping generation.");
                    return;
                }

                set({ isGeneratingSuggestions: true, error: null });

                try {
                    const result = await api.getSuggestions(resumeText, allMissing);
                    console.log("[Store] API Result:", result);

                    if (result.success) {
                        set({ suggestions: result.data });
                    } else {
                        // Don't show error, just empty list
                        console.warn("Suggestion generation skipped:", (result as any).error);
                    }
                } finally {
                    set({ isGeneratingSuggestions: false });
                }
            },

            acceptSuggestion: async (suggestion: Suggestion) => {
                const { resumeText, jobDescription } = get();
                const { replaceByPath } = await import('./templates/parser');

                // 1. Apply Surgical Path Replacement (Primary)
                let updatedResume = resumeText;
                if (suggestion.targetPath) {
                    try {
                        updatedResume = replaceByPath(resumeText, suggestion.targetPath, suggestion.suggested);
                    } catch (e) {
                        console.warn("Surgical replacement failed, falling back to global regex", e);
                    }
                }

                // 2. Fallback to Robust Global Replacement if path failed or was missing
                if (updatedResume === resumeText) {
                    const robustReplace = (text: string, original: string, suggested: string) => {
                        if (text.includes(original)) {
                            return text.replace(original, suggested);
                        }
                        const escaped = original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        const pattern = escaped.replace(/\s+/g, '\\s+');
                        const regex = new RegExp(pattern, 'i');
                        if (regex.test(text)) {
                            return text.replace(regex, suggested);
                        }
                        return text;
                    };
                    updatedResume = robustReplace(resumeText, suggestion.original, suggestion.suggested);
                }

                if (updatedResume === resumeText) {
                    set({ error: 'Could not apply: structural location lost.' });
                    return;
                }

                // Update text immediately
                get().setResumeText(updatedResume, true);

                // Remove suggestion immediately
                set({
                    suggestions: get().suggestions.filter(s => s !== suggestion)
                });

                // 2. Trigger Re-analysis Progressive (Deterministic update first)
                const ruleResult = calculateScore(updatedResume, jobDescription);
                const initialAnalysis = toSemanticAnalysis(ruleResult);

                set({
                    analysis: initialAnalysis,
                    isAnalyzing: true,
                    error: null
                });

                try {
                    const result = await api.analyzeResume(updatedResume, jobDescription);
                    if (result.success) {
                        set({
                            analysis: {
                                ...result.data
                            }
                        });
                    }
                } catch (err) {
                    console.warn("AI re-analysis skipped after suggestion accept.");
                } finally {
                    set({ isAnalyzing: false });
                }
            },

            undo: () => {
                const { history, historyIndex } = get();
                if (historyIndex <= 0) return;

                const prevIndex = historyIndex - 1;
                const prevState = history[prevIndex];

                let structure = null;
                try {
                    const { parseToCanonical } = require('./templates/parser');
                    structure = parseToCanonical(prevState.resumeText).structure;
                } catch (e) { }

                set({
                    resumeText: prevState.resumeText,
                    resumeStructure: structure,
                    historyIndex: prevIndex
                });
            },

            redo: () => {
                const { history, historyIndex } = get();
                if (historyIndex >= history.length - 1) return;

                const nextIndex = historyIndex + 1;
                const nextState = history[nextIndex];

                let structure = null;
                try {
                    const { parseToCanonical } = require('./templates/parser');
                    structure = parseToCanonical(nextState.resumeText).structure;
                } catch (e) { }

                set({
                    resumeText: nextState.resumeText,
                    resumeStructure: structure,
                    historyIndex: nextIndex
                });
            },

            reset: () => set({
                resumeText: '',
                resumeStructure: null,
                jobDescription: '',
                analysis: null,
                suggestions: [],
                history: [],
                historyIndex: -1,
                error: null,
                isAnalyzing: false,
                isGeneratingSuggestions: false
            })
        }),
        {
            name: 'optimizer-storage',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                resumeText: state.resumeText,
                resumeStructure: state.resumeStructure,
                jobDescription: state.jobDescription,
                analysis: state.analysis,
                history: state.history,
                historyIndex: state.historyIndex
            }),
        }
    )
);

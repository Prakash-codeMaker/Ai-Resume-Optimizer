import express from 'express';
import { analyzeSemanticMatch } from '../services/analysisService.js';
import { generateSuggestions } from '../services/aiService.js';

const router = express.Router();

router.post('/analyze', async (req, res) => {
    try {
        const { resumeText, jobDescription } = req.body;

        if (!resumeText || !jobDescription) {
            return res.status(400).json({ error: 'Missing resume text or job description' });
        }

        const analysis = await analyzeSemanticMatch(resumeText, jobDescription);
        res.json(analysis);
    } catch (error) {
        console.error('Analysis error:', error);
        res.status(500).json({ error: 'Failed to analyze resume' });
    }
});

router.post('/suggestions', async (req, res) => {
    try {
        const { resumeText, missingKeywords } = req.body; // missingKeywords will now likely be missingConcepts in practice

        if (!resumeText || !missingKeywords) {
            return res.status(400).json({ error: 'Missing resume text or keywords' });
        }

        const suggestions = await generateSuggestions(resumeText, missingKeywords);
        res.json(suggestions);
    } catch (error) {
        console.error('Suggestions error:', error);
        res.status(500).json({ error: 'Failed to generate suggestions' });
    }
});

export default router;

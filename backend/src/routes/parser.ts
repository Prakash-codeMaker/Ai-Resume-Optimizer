import express from 'express';
import multer from 'multer';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParseModule = require('pdf-parse');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/parse', upload.single('resume'), async (req, res) => {
    const startTime = Date.now();
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const file = req.file; // Satisfy TS null check
        console.log(`[Parser] Processing file: ${file.originalname} (${file.size} bytes)`);

        let text = '';

        // Add a promise-based timeout to prevent long hangs
        const parsePromise = (async () => {
            // Handle pdf-parse version 2.4.5+ (Object-Oriented) vs legacy (Function-based)
            if (typeof pdfParseModule === 'function') {
                const data = await pdfParseModule(file.buffer);
                return data.text;
            } else if (pdfParseModule.PDFParse) {
                const parser = new pdfParseModule.PDFParse({
                    data: file.buffer
                });
                const result = await parser.getText();
                return result.text;
            } else {
                const pdfFunc = pdfParseModule.default || pdfParseModule;
                if (typeof pdfFunc === 'function') {
                    const data = await pdfFunc(file.buffer);
                    return data.text;
                } else {
                    throw new Error('PDF parsing library not correctly initialized');
                }
            }
        })();

        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Parsing timeout')), 15000)
        );

        text = await Promise.race([parsePromise, timeoutPromise]) as string;

        const duration = Date.now() - startTime;
        console.log(`[Parser] Successfully parsed in ${duration}ms`);

        res.json({ text });
    } catch (error: any) {
        const duration = Date.now() - startTime;
        console.error(`[Parser] Failure after ${duration}ms:`, error.message);
        res.status(500).json({ error: error.message === 'Parsing timeout' ? 'File too complex' : 'Failed to parse PDF' });
    }
});

export default router;

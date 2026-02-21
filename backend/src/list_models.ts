
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from backend root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.error("❌ No GEMINI_API_KEY found.");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);

async function listModels() {
    console.log("🔍 Querying available Gemini models...");
    try {
        // There isn't a direct "listModels" on the robust SDK client easily exposed in older versions,
        // but let's try a standard fetch to the REST API using the key,
        // as the SDK sometimes hides the raw list method or it varies by version.

        // Actually, the SDK *does* have it via the ModelService if accessible, 
        // but a raw fetch is often more reliable for debugging exact string matches.

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        const models = (data.models || [])
            .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
            .map((m: any) => m.name.replace('models/', ''));

        console.log("MODEL_LIST_START:[" + models.join(',') + "]:MODEL_LIST_END");

    } catch (error: any) {
        console.error("❌ Failed to list models:", error.message);
    }
}

listModels();

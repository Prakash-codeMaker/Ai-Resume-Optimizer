import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
    fs.writeFileSync('available_models.txt', 'No API KEY');
    process.exit(1);
}

async function listModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        const models = (data.models || []).map((m: any) => m.name);
        fs.writeFileSync('available_models.txt', JSON.stringify(models, null, 2));
    } catch (e: any) {
        fs.writeFileSync('available_models.txt', 'Error: ' + e.message);
    }
}
listModels();

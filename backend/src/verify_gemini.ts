
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Load .env
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = "gemini-2.0-flash";

import fs from 'fs';

async function verifyGen() {
    console.log(`🔍 Testing generation with model: ${MODEL_NAME}...`);
    try {
        const genAI = new GoogleGenerativeAI(API_KEY!);
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });

        const result = await model.generateContent("Say 'Hello, World!' if you can hear me.");
        const response = await result.response;
        const text = response.text();

        const output = `✅ SUCCESS! Gemini responded:\n---------------------------------------------------\n${text}\n---------------------------------------------------`;
        console.log(output);
        fs.writeFileSync('verification_result.txt', output);

    } catch (error: any) {
        let errorMsg = `\n❌ FAILED to generate content.\nError Name: ${error.name}\nError Message: ${error.message}`;
        if (error.response) {
            errorMsg += `\nStatus: ${error.response.status}\nStatus Text: ${error.response.statusText}`;
        }
        console.error(errorMsg);
        fs.writeFileSync('verification_result.txt', errorMsg);
    }
}

verifyGen();

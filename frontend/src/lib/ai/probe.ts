import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(API_KEY);
        // There isn't a direct listModels in the SDK easily accessible without setup
        // But we can try a few more common names or just probe one
        console.log("Probing models...");
    } catch (error) {
        console.error(error);
    }
}

listModels();

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const JWT_SECRET = process.env.JWT_SECRET || 'career-align-super-secret-2026';
export const PORT = process.env.PORT || 5000;
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || '';
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';
export const STRIPE_PRO_PRICE_ID = process.env.STRIPE_PRO_PRICE_ID || '';
export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
export const GEMINI_API_KEYS = (process.env.GEMINI_API_KEYS || GEMINI_API_KEY)
    .split(',')
    .map(k => k.trim())
    .filter(k => k.length > 0);

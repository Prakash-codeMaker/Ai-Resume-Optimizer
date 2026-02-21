import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import cookieParser from 'cookie-parser';
import { initDb } from './db/index.js';
import parserRoutes from './routes/parser.js';
import analysisRoutes from './routes/analysis.js';
import authRoutes from './routes/auth.js';
import paymentRoutes from './routes/payments.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Initialize Database
initDb();

// Routes
app.use('/api', parserRoutes);
app.use('/api', analysisRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is running' });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

import express from 'express';
import jwt from 'jsonwebtoken';
import { createCheckoutSession, handleWebhook } from '../services/stripeService.js';
import { JWT_SECRET } from '../config.js';

const router = express.Router();

// Middleware to verify auth
const authenticate = (req: any, res: any, next: any) => {
    const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Create Checkout Session
router.post('/create-checkout', authenticate, async (req: any, res) => {
    try {
        const session = await createCheckoutSession(req.user.id, req.user.email);
        res.json({ url: session.url });
    } catch (error: any) {
        console.error('Stripe Checkout Error:', error);
        res.status(500).json({ error: error.message || 'Failed to create checkout session' });
    }
});

// Webhook Handler - MUST USE RAW BODY
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'] as string;

    try {
        await handleWebhook(req.body, sig);
        res.json({ received: true });
    } catch (err: any) {
        console.error('Webhook Error:', err.message);
        res.status(400).send(`Webhook Error: ${err.message}`);
    }
});

export default router;

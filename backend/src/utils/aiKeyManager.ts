import { GEMINI_API_KEYS } from '../config.js';

interface KeyState {
    key: string;
    isAvailable: boolean;
    lastUsed: number;
    cooldownUntil: number;
    failureCount: number;
}

class AIKeyManager {
    private keys: KeyState[];
    private currentIndex: number = 0;

    constructor() {
        this.keys = GEMINI_API_KEYS.map(key => ({
            key,
            isAvailable: true,
            lastUsed: 0,
            cooldownUntil: 0,
            failureCount: 0
        }));
    }

    public getNextKey(): string | null {
        const now = Date.now();
        
        // Find the first available key, starting from currentIndex
        for (let i = 0; i < this.keys.length; i++) {
            const index = (this.currentIndex + i) % this.keys.length;
            const state = this.keys[index];

            if (state.isAvailable && now > state.cooldownUntil) {
                this.currentIndex = (index + 1) % this.keys.length;
                state.lastUsed = now;
                return state.key;
            }
        }

        return null; // All keys are in cooldown
    }

    public markFailure(key: string, isQuotaError: boolean) {
        const state = this.keys.find(s => s.key === key);
        if (!state) return;

        state.failureCount++;
        
        if (isQuotaError) {
            // Quota errors get a 1-minute cooldown initially, doubling each time
            const baseCooldown = 60 * 1000;
            const multiplier = Math.min(state.failureCount, 10);
            state.cooldownUntil = Date.now() + (baseCooldown * multiplier);
            console.warn(`[KeyManager] Key ${key.slice(0, 8)}... hit quota. Cooldown until ${new Date(state.cooldownUntil).toLocaleTimeString()}`);
        }
    }

    public markSuccess(key: string) {
        const state = this.keys.find(s => s.key === key);
        if (state) {
            state.failureCount = 0;
            state.cooldownUntil = 0;
        }
    }

    public getStatus() {
        return this.keys.map(k => ({
            key: `${k.key.slice(0, 8)}...`,
            isAvailable: k.isAvailable && Date.now() > k.cooldownUntil,
            cooldownSeconds: Math.max(0, Math.round((k.cooldownUntil - Date.now()) / 1000))
        }));
    }
}

export const aiKeyManager = new AIKeyManager();

"use client";

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useOptimizerStore } from '@/lib/store';
import { Loader2 } from 'lucide-react';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { setUser } = useOptimizerStore();
    const [isRestoring, setIsRestoring] = useState(true);

    useEffect(() => {
        async function restoreSession() {
            try {
                const result = await api.getMe();
                if (result.success) {
                    setUser(result.data.user);
                }
            } catch (err) {
                console.error('Session restoration failed:', err);
            } finally {
                setIsRestoring(false);
            }
        }
        restoreSession();
    }, [setUser]);

    if (isRestoring) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-gray-50 dark:bg-[#0A0A0A] z-[200]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
                    <p className="text-xs font-black uppercase tracking-[0.3em] text-gray-400">Synchronizing Evolution</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}

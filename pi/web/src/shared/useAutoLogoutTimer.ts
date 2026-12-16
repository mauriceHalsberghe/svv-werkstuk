import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearCurrentTeam } from './team';

export function useAutoLogoutTimer(timeoutMs: number) {
    const [deadline, setDeadline] = useState<number | null>(null);
    const [remainingMs, setRemainingMs] = useState(timeoutMs);
    const loggedOut = useRef(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (deadline === null) return;

        const updateCountdown = () => {
            const remaining = Math.max(0, deadline - Date.now());
            setRemainingMs(remaining);

            if (remaining === 0 && !loggedOut.current) {
                loggedOut.current = true;
                clearCurrentTeam();
                navigate('/');
            }
        };

        updateCountdown();
        const intervalId = window.setInterval(updateCountdown, 100);
        return () => window.clearInterval(intervalId);
    }, [deadline, navigate]);

    const startTimer = () => {
        setDeadline((current) => current ?? Date.now() + timeoutMs);
    };

    return {
        hasStarted: deadline !== null,
        progress: remainingMs / timeoutMs,
        startTimer,
    };
}

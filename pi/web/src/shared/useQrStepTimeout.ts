import { useRef, useState } from 'react';
import { buildAppUrl, type AppStep } from './appUrl';
import { loadCurrentTeam } from './team';
import { saveCurrentTeamStep } from './teamProgress';
import { useAutoLogoutTimer } from './useAutoLogoutTimer';

function readQrValue(nextStep: AppStep): string | null {
    try {
        const team = loadCurrentTeam();
        return team ? buildAppUrl(nextStep, team.avatar) : null;
    } catch (error) {
        console.error('Could not build the QR code URL.', error);
        return null;
    }
}

export function useQrStepTimeout(nextStep: AppStep, timeoutMs: number) {
    const [qrValue] = useState(() => readQrValue(nextStep));
    const stepUpdateStarted = useRef(false);
    const { hasStarted, progress, startTimer } = useAutoLogoutTimer(timeoutMs);

    const startTimeoutAndSaveStep = () => {
        startTimer();

        if (!stepUpdateStarted.current) {
            stepUpdateStarted.current = true;
            void saveCurrentTeamStep(nextStep).catch((error: unknown) => {
                console.error(`Could not save the team step "${nextStep}".`, error);
                stepUpdateStarted.current = false;
            });
        }
    };

    return {
        qrValue,
        hasStarted,
        progress,
        startTimeoutAndSaveStep,
    };
}

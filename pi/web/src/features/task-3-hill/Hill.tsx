import { useRef } from 'react';
import { IdleTimer } from '../../shared/idle-timer/IdleTimer';
import { KevinDialogue } from '../../shared/kevin-dialogue/KevinDialogue';
import { Screen } from '../../shared/screen/Screen';
import { useAutoLogoutTimer } from '../../shared/useAutoLogoutTimer';
import { saveCurrentTeamStep } from '../../shared/teamProgress';
import { kevinLines } from '../../content/kevin.nl';
import { FINALE_TIMEOUT_MS } from '../../consts/consts';

const finaleLines = [
    kevinLines.finale1,
    kevinLines.finale2,
    kevinLines.finale3,
    kevinLines.finale4,
];

export interface HillProps {
    onComplete?: () => void;
}

export function Hill({ onComplete }: HillProps) {
    const stepUpdateStarted = useRef(false);
    const { hasStarted, progress, startTimer } = useAutoLogoutTimer(FINALE_TIMEOUT_MS);

    const handleStepChange = (step: number) => {
        if (step === finaleLines.length - 1) {
            startTimer();

            if (!stepUpdateStarted.current) {
                stepUpdateStarted.current = true;
                void saveCurrentTeamStep('done').catch((error: unknown) => {
                    console.error('Could not save the team step after the finale.', error);
                    stepUpdateStarted.current = false;
                });
            }
        }
    };

    return (
        <Screen className="hill">
            <KevinDialogue
                hasTeamBadge
                lines={finaleLines}
                onStepChange={handleStepChange}
                onComplete={onComplete}
            />
            {hasStarted && (
                <IdleTimer
                    className="idle-timer--top"
                    progress={progress}
                    label="Tijd tot uitloggen"
                />
            )}
        </Screen>
    );
}

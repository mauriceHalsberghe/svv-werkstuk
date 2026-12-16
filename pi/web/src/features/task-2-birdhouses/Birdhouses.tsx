import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ButtonHints } from '../../shared/button-hints/ButtonHints';
import { IdleTimer } from '../../shared/idle-timer/IdleTimer';
import { KevinDialogue } from '../../shared/kevin-dialogue/KevinDialogue';
import { KevinSpeech } from '../../shared/kevin-speech/KevinSpeech';
import { Screen } from '../../shared/screen/Screen';
import { useInput } from '../../shared/useInput';
import { useQrStepTimeout } from '../../shared/useQrStepTimeout';
import { kevinLines } from '../../content/kevin.nl';
import { QR_TIMEOUT_MS } from '../../consts/consts';

const BIRDHOUSES_NEXT_STEP = 'hill';
const birdhousesSuccessLines = [
    kevinLines.birdhousesCorrect,
    kevinLines.birdhouses1,
    kevinLines.birdhouses2,
];

export interface Task2BirdhousesProps {
    value?: number;
    status?: 'idle' | 'counting' | 'wrong' | 'correct';
    onComplete?: () => void;
}

export function Birdhouses({ status = 'counting', onComplete }: Task2BirdhousesProps) {
    const [phase, setPhase] = useState<'intro' | 'counting' | 'success'>('intro');
    const { qrValue, hasStarted, progress, startTimeoutAndSaveStep } = useQrStepTimeout(
        BIRDHOUSES_NEXT_STEP,
        QR_TIMEOUT_MS,
    );

    const effectivePhase = status === 'correct' ? 'success' : phase;

    useInput((action) => {
        if (action !== 'ok' || effectivePhase === 'success') return;
        if (effectivePhase === 'intro') {
            setPhase('counting');
        } else {
            // TODO: Trigger completion from firmware encoder validation instead of the green button.
            setPhase('success');
        }
    });

    const handleStepChange = (step: number) => {
        if (step === birdhousesSuccessLines.length - 1) {
            startTimeoutAndSaveStep();
        }
    };

    const countingText = status === 'wrong'
        ? kevinLines.birdhousesWrong
        : kevinLines.birdhousesTurn;

    return (
        <Screen className="task2-birdhouses">
            {effectivePhase === 'success' ? (
                <>
                    <KevinDialogue
                        hasTeamBadge
                        lines={birdhousesSuccessLines}
                        lastLineContent={qrValue ? <QRCodeSVG value={qrValue} /> : null}
                        onStepChange={handleStepChange}
                        onComplete={onComplete}
                    />
                    {hasStarted && (
                        <IdleTimer
                            className="idle-timer--top"
                            progress={progress}
                            label="Tijd om de QR-code te scannen"
                        />
                    )}
                </>
            ) : (
                <>
                    <div className="screen__speech">
                        <KevinSpeech text={effectivePhase === 'intro' ? kevinLines.birdhousesIntro : countingText} />
                    </div>
                    <ButtonHints labels={{ ok: 'Volgende' }} />
                </>
            )}
        </Screen>
    );
}

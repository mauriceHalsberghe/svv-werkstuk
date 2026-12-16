import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ButtonHints } from '../../shared/button-hints/ButtonHints';
import { IdleTimer } from '../../shared/idle-timer/IdleTimer';
import { KevinDialogue } from '../../shared/kevin-dialogue/KevinDialogue';
import { KevinSpeech } from '../../shared/kevin-speech/KevinSpeech';
import { Screen } from '../../shared/screen/Screen';
import { sendHardwareCommand, useHardware } from '../../shared/useHardware';
import { useQrStepTimeout } from '../../shared/useQrStepTimeout';
import { kevinLines } from '../../content/kevin.nl';
import { QR_TIMEOUT_MS } from '../../consts/consts';
import './Birdhouses.css';

const BIRDHOUSES_NEXT_STEP = 'hill';
const birdhousesSuccessLines = [
    kevinLines.birdhousesCorrect,
    kevinLines.birdhouses1,
    kevinLines.birdhouses2,
];

// Number of birdhouses in the area
const CORRECT_COUNT = 11;

export interface Task2BirdhousesProps {
    value?: number;
    status?: 'idle' | 'counting' | 'wrong' | 'correct';
    onComplete?: () => void;
}

export function Birdhouses({ status = 'counting', onComplete }: Task2BirdhousesProps) {
    const [phase, setPhase] = useState<'intro' | 'counting' | 'success'>('intro');
    const [wrong, setWrong] = useState(false);
    const { qrValue, hasStarted, progress, startTimeoutAndSaveStep } = useQrStepTimeout(
        BIRDHOUSES_NEXT_STEP,
        QR_TIMEOUT_MS,
    );

    const effectivePhase = status === 'correct' ? 'success' : phase;

    // Counting starts by itself once Kevin has asked the question
    const startCounting = () => {
        if (effectivePhase !== 'intro') return;
        // The count starts at 0 every time the task starts
        sendHardwareCommand({ type: 'knob', mode: 'reset' });
        setPhase('counting');
    };

    useHardware((event) => {
        // Pressing the knob locks in the answer
        if (event.type !== 'knobLock' || effectivePhase !== 'counting') return;

        if (event.value === CORRECT_COUNT) {
            sendHardwareCommand({ type: 'knob', mode: 'correct' });
            setWrong(false);
            setPhase('success');
        } else {
            sendHardwareCommand({ type: 'knob', mode: 'wrong' });
            setWrong(true);
        }
    });

    const handleStepChange = (step: number) => {
        if (step === birdhousesSuccessLines.length - 1) {
            startTimeoutAndSaveStep();
        }
    };

    const countingText = wrong || status === 'wrong'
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
            ) : effectivePhase === 'intro' ? (
                <>
                    <div className="screen__speech">
                        <KevinSpeech text={kevinLines.birdhousesIntro} onFinished={startCounting} />
                    </div>
                    <ButtonHints labels={{}} />
                </>
            ) : (
                <>
                    <div className="screen__speech">
                        <KevinSpeech text={countingText} />
                    </div>
                    {/* Only the knob counts here, so no button has a label */}
                    <ButtonHints labels={{}} />
                </>
            )}
        </Screen>
    );
}
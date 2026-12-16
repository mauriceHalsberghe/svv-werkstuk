import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useInput } from '../../shared/useInput';
import { useQrStepTimeout } from '../../shared/useQrStepTimeout';
import { ButtonHints } from '../../shared/button-hints/ButtonHints';
import { KevinDialogue } from '../../shared/kevin-dialogue/KevinDialogue';
import { KevinSpeech } from '../../shared/kevin-speech/KevinSpeech';
import { IdleTimer } from '../../shared/idle-timer/IdleTimer';
import { Screen } from '../../shared/screen/Screen';
import { kevinLines } from '../../content/kevin.nl';
import { QR_TIMEOUT_MS } from '../../consts/consts';

const CABLES_NEXT_STEP = 'birdhouses';
const cablesSuccessLines = [kevinLines.cablesCorrect, kevinLines.cables1, kevinLines.cables2];

export interface Task1CablesProps {
    status?: 'idle' | 'wrong' | 'correct';
    onComplete?: () => void;
}

export function Cables({ status = 'idle', onComplete }: Task1CablesProps) {
    const [solved, setSolved] = useState(false);
    const { qrValue, hasStarted, progress, startTimeoutAndSaveStep } = useQrStepTimeout(
        CABLES_NEXT_STEP,
        QR_TIMEOUT_MS,
    );

    const isSolved = solved || status === 'correct';

    useInput((action) => {
        // TODO: Trigger completion from firmware cable validation instead of the green button.
        if (!isSolved && action === 'ok') {
            setSolved(true);
        }
    });

    const handleStepChange = (step: number) => {
        if (step === cablesSuccessLines.length - 1) {
            startTimeoutAndSaveStep();
        }
    };

    return (
        <Screen className="task1-cables">
            {isSolved ? (
                <>
                    <KevinDialogue
                        hasTeamBadge
                        lines={cablesSuccessLines}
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
                        <KevinSpeech text={status === 'wrong' ? kevinLines.cablesWrong : kevinLines.cablesIntro} />
                    </div>
                    <ButtonHints labels={{ ok: 'Volgende' }} />
                </>
            )}
        </Screen>
    );
}

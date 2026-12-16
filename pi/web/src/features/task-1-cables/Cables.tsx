import { useEffect, useState } from 'react';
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
import './Cables.css';
import { useHardware } from '../../shared/useHardware';
import { loadCurrentTeam } from '../../shared/team';

const CABLES_NEXT_STEP = 'birdhouses';
const cablesSuccessLines = [kevinLines.cablesCorrect, kevinLines.cables1, kevinLines.cables2];

const HOLD_MS = 5000;

// Same order as the physical jacks
const CABLE_COLORS = ['red', 'yellow', 'green', 'blue'];

type CableColor = 'red' | 'yellow' | 'green' | 'blue';

// One line per variant: the month and its color, in jack order
const VARIANTS: [string, CableColor][][] = [
    [['Januari', 'red'], ['Maart', 'blue'], ['April', 'yellow'], ['Juli', 'green']],
    [['Juni', 'blue'], ['December', 'green'], ['Februari', 'red'], ['Mei', 'yellow']],
    [['April', 'yellow'], ['Januari', 'red'], ['Juli', 'green'], ['Augustus', 'blue']],
    [['December', 'green'], ['Mei', 'yellow'], ['September', 'blue'], ['Februari', 'red']],
];

const VARIANT_STORE_KEY = 'cables-variants';

// A new team gets the next variant, a returning team keeps its own
function pickVariant() {
    try {
        const teamId = JSON.stringify(loadCurrentTeam()?.avatar ?? null);
        const assigned: Record<string, number> = JSON.parse(
            localStorage.getItem(VARIANT_STORE_KEY) ?? '{}',
        );
        if (!(teamId in assigned)) {
            assigned[teamId] = Object.keys(assigned).length;
            localStorage.setItem(VARIANT_STORE_KEY, JSON.stringify(assigned));
        }
        return VARIANTS[assigned[teamId] % VARIANTS.length];
    } catch (error) {
        console.error('Could not pick a cable variant.', error);
        return VARIANTS[0];
    }
}

export interface Task1CablesProps {
    status?: 'idle' | 'wrong' | 'correct';
    onComplete?: () => void;
}

export function Cables({ status = 'idle', onComplete }: Task1CablesProps) {
    const [started, setStarted] = useState(false);
    const [solved, setSolved] = useState(false);
    const [plugs, setPlugs] = useState<number[]>([0, 0, 0, 0]);
    const { qrValue, hasStarted, progress, startTimeoutAndSaveStep } = useQrStepTimeout(
        CABLES_NEXT_STEP,
        QR_TIMEOUT_MS,
    );

    const isSolved = solved || status === 'correct';
    const [variant] = useState(pickVariant);
    const isCorrect = variant.every(([, color], i) => CABLE_COLORS[plugs[i] - 1] === color);

    useInput((action) => {
        if (action === 'ok') setStarted(true);
    });

    useHardware((event) => {
        if (event.type === 'plugs') setPlugs(event.plugs);
    });

    // Unplugging within 5 seconds cancels the timer
    useEffect(() => {
        if (!started || !isCorrect || isSolved) return;
        const timer = setTimeout(() => setSolved(true), HOLD_MS);
        return () => clearTimeout(timer);
    }, [started, isCorrect, isSolved]);

    const handleStepChange = (step: number) => {
        if (step === cablesSuccessLines.length - 1) {
            startTimeoutAndSaveStep();
        }
    };

    if (isSolved) {
        return (
            <Screen className="task1-cables">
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
            </Screen>
        );
    }

    return (
        <Screen className="task1-cables">
            {started ? (
                <>
                    {status === 'wrong' && (
                        <div className="screen__speech">
                            <KevinSpeech text={kevinLines.cablesWrong} />
                        </div>
                    )}
                    <ul className="cable-plugs">
                        {variant.map(([month], i) => {
                            const color = CABLE_COLORS[plugs[i] - 1];
                            return (
                                <li key={month} className="cable-plugs__row">
                                    <span>{month}</span>
                                    <span
                                        className={`cable-plugs__dot cable-plugs__dot--${color ?? 'empty'}`}
                                        role="img"
                                        aria-label={color ? `Kabel ${plugs[i]}` : 'Geen kabel'}
                                    />
                                </li>
                            );
                        })}
                    </ul>
                </>
            ) : (
                <>
                    <div className="screen__speech">
                        <KevinSpeech text={kevinLines.cablesIntro} />
                    </div>
                    <ButtonHints labels={{ ok: 'Volgende' }} />
                </>
            )}
        </Screen>
    );
}

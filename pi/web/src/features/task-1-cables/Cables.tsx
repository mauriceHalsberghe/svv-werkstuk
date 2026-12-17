import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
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
// Kevin says cablesCorrect next to the cables first, then these lines follow
const cablesNextLines = [kevinLines.cables1, kevinLines.cables2];

// How long the cables must stay the same before Kevin says right or wrong
const CHECK_DELAY_MS = 3000;

// Same order as the physical cables (cable 1 = red). The server sends, per
// jack, the number of the cable in it, so this is indexed by cable number - 1.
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
        if (!Number.isInteger(assigned[teamId])) {
            assigned[teamId] = Object.keys(assigned).length;
            localStorage.setItem(VARIANT_STORE_KEY, JSON.stringify(assigned));
        }
        return VARIANTS[Math.abs(assigned[teamId]) % VARIANTS.length];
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
    // True once Kevin has finished saying the "correct" line next to the cables
    const [correctSaid, setCorrectSaid] = useState(false);
    const [plugs, setPlugs] = useState<number[]>([0, 0, 0, 0]);
    // The first plugs state this screen gets may be cables the previous family
    // left in. Only a change after that counts as this family's answer.
    const [touched, setTouched] = useState(false);
    const baseline = useRef<string | null>(null);
    const { qrValue, hasStarted, progress, startTimeoutAndSaveStep } = useQrStepTimeout(
        CABLES_NEXT_STEP,
        QR_TIMEOUT_MS,
    );

    const isSolved = solved || status === 'correct';
    const [variant] = useState(pickVariant);
    const isCorrect =
        touched && variant.every(([, color], i) => CABLE_COLORS[plugs[i] - 1] === color);
    const allPlugged = plugs.length === variant.length && plugs.every((cable) => cable > 0);
    const plugsKey = plugs.join(',');
    const looksWrong = started && touched && allPlugged && !isCorrect;
    // The plug combination Kevin called wrong; moving a cable hides the message
    const [wrongKey, setWrongKey] = useState<string | null>(null);
    const isWrong = status === 'wrong' || (looksWrong && wrongKey === plugsKey);

    useHardware((event) => {
        if (event.type !== 'plugs') return;
        const key = event.plugs.join(',');
        if (baseline.current === null) baseline.current = key;
        else if (key !== baseline.current) setTouched(true);
        setPlugs(event.plugs);
    });

    // Changing a cable before the delay is over restarts the check
    useEffect(() => {
        if (!started || !isCorrect || isSolved) return;
        const timer = setTimeout(() => setSolved(true), CHECK_DELAY_MS);
        return () => clearTimeout(timer);
    }, [started, isCorrect, isSolved]);

    useEffect(() => {
        if (!looksWrong || isSolved) return;
        const timer = setTimeout(() => setWrongKey(plugsKey), CHECK_DELAY_MS);
        return () => clearTimeout(timer);
    }, [looksWrong, isSolved, plugsKey]);

    const speechText = isSolved
        ? kevinLines.cablesCorrect
        : isWrong
          ? kevinLines.cablesWrong
          : '';

    const handleStepChange = (step: number) => {
        if (step === cablesNextLines.length - 1) {
            startTimeoutAndSaveStep();
        }
    };

    if (isSolved && correctSaid) {
        return (
            <Screen className="task1-cables">
                <KevinDialogue
                    hasTeamBadge
                    lines={cablesNextLines}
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
                    <div className="task1-cables__layout">
                        {/* Kevin is always there; he only says something when the cables are right or wrong */}
                        <div className="task1-cables__speech">
                            <KevinSpeech
                                key={speechText}
                                text={speechText}
                                layout="column"
                                onFinished={isSolved ? () => setCorrectSaid(true) : undefined}
                            />
                        </div>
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
                    </div>
                    {/* Only the cables count here, so no button has a label */}
                    <ButtonHints labels={{}} />
                </>
            ) : (
                <>
                    <div className="screen__speech">
                        {/* The task starts by itself once Kevin has explained it */}
                        <KevinSpeech text={kevinLines.cablesIntro} onFinished={() => setStarted(true)} />
                    </div>
                    <ButtonHints labels={{}} />
                </>
            )}
        </Screen>
    );
}

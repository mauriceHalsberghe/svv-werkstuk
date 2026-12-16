import { useState, type ReactNode } from 'react';
import { ButtonHints } from '../button-hints/ButtonHints';
import { KevinSpeech } from '../kevin-speech/KevinSpeech';
import { useInput } from '../useInput';
import './KevinDialogue.css';

export interface KevinDialogueProps {
    lines: readonly string[];
    title?: string;
    hasTeamBadge?: boolean;
    lastLineContent?: ReactNode;
    onStepChange?: (step: number) => void;
    onComplete?: () => void;
}

export function KevinDialogue({ lines, title, lastLineContent, onStepChange, onComplete }: KevinDialogueProps) {
    const [step, setStep] = useState(0);
    const isLastLine = step >= lines.length - 1;

    const goToStep = (nextStep: number) => {
        setStep(nextStep);
        onStepChange?.(nextStep);
    };

    // Kevin moves to the next line by himself when he is done talking.
    // The last line stays on screen (it often has a QR code).
    const handleLineFinished = () => {
        if (!isLastLine) goToStep(step + 1);
    };

    useInput((action) => {
        // Red: hear the previous line again
        if (action === 'undo' && step > 0) {
            goToStep(step - 1);
        } else if (action === 'ok' && isLastLine) {
            onComplete?.();
        }
    });

    if (lines.length === 0) return null;

    // ok only does something on the last line, when the screen handles onComplete
    const canGoNext = isLastLine && onComplete !== undefined;

    return (
        <div className={[
            'kevin-dialogue',
            lastLineContent && step === lines.length - 1 ? 'kevin-dialogue--with-end-content' : '',
        ].filter(Boolean).join(' ')}>
            <div className="screen__speech">
                <KevinSpeech
                    key={step}
                    title={title}
                    text={lines[step]}
                    onFinished={handleLineFinished}
                />
            </div>
            {lastLineContent && step === lines.length - 1 && (
                <div className="kevin-dialogue__qr" aria-label="QR-code">
                    {lastLineContent}
                </div>
            )}
            <ButtonHints
                labels={{
                    ...(step > 0 ? { undo: 'Terug' } : {}),
                    ...(canGoNext ? { ok: 'Volgende' } : {}),
                }}
            />
        </div>
    );
}

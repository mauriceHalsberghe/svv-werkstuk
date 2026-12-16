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

    useInput((action) => {
        if (action === 'undo' && step > 0) {
            const previousStep = Math.max(0, step - 1);
            setStep(previousStep);
            onStepChange?.(previousStep);
        } else if (action === 'ok') {
            if (step < lines.length - 1) {
                const nextStep = Math.min(lines.length - 1, step + 1);
                setStep(nextStep);
                onStepChange?.(nextStep);
            } else {
                onComplete?.();
            }
        }
    });

    if (lines.length === 0) return null;

    return (
        <div className={[
            'kevin-dialogue',
            lastLineContent && step === lines.length - 1 ? 'kevin-dialogue--with-end-content' : '',
        ].filter(Boolean).join(' ')}>
            <div className="screen__speech">
                <KevinSpeech title={title} text={lines[step]} />
            </div>
            {lastLineContent && step === lines.length - 1 && (
                <div className="kevin-dialogue__qr" aria-label="QR-code">
                    {lastLineContent}
                </div>
            )}
            <ButtonHints
                labels={{
                    ...(step > 0 ? { undo: 'Terug' } : {}),
                    ok: 'Volgende',
                }}
            />
        </div>
    );
}

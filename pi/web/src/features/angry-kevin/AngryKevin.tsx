import { useEffect, useState } from 'react';
import { KevinSpeech } from '../../shared/kevin-speech/KevinSpeech';
import { ScreenOverlay } from '../../shared/screen-overlay/ScreenOverlay';
import { kevinLines } from '../../content/kevin.nl';
import './AngryKevin.css';

export interface AngryKevinProps {
    onDone?: () => void;
    timeout?: number;
}

const angryLines = [kevinLines.angry1, kevinLines.angry2, kevinLines.angry3];
let previousLineIndex: number | null = null;

function chooseAngryLine(): string {
    const availableIndexes = angryLines
        .map((_, index) => index)
        .filter((index) => index !== previousLineIndex);
    const index = availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
    previousLineIndex = index;
    return angryLines[index];
}

export function AngryKevin({ onDone, timeout = 3000 }: AngryKevinProps) {
    const [line] = useState(chooseAngryLine);

    useEffect(() => {
        const timer = window.setTimeout(() => onDone?.(), timeout);
        return () => window.clearTimeout(timer);
    }, [onDone, timeout]);

    return (
        <ScreenOverlay className="angry-kevin" role="alert">
            <KevinSpeech text={line} mood="angry" />
        </ScreenOverlay>
    );
}

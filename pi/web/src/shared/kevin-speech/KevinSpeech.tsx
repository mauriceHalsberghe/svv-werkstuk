import { useEffect, useRef, useState } from 'react';
import { getKevinAudioSrc } from '../../content/kevin.nl';
import './KevinSpeech.css';

// Pause after Kevin stops talking, before onFinished
const AFTER_SPEECH_MS = 800;

// Without audio (missing file, autoplay blocked) give people time to read
function readingTimeMs(text: string): number {
    const words = text.trim().split(/\s+/).length;
    return Math.max(2500, words * 400);
}

interface KevinSpeechProps {
    title?: string;
    text: string;
    audioSrc?: string;
    onSpeakingChange?: (speaking: boolean) => void;
    mood?: 'neutral' | 'angry';
    // row: text next to Kevin (default). column: text below Kevin, for narrow spaces
    layout?: 'row' | 'column';
    // Called once when Kevin is done with this line (audio ended, or reading time passed)
    onFinished?: () => void;
}

export function KevinSpeech({
    text,
    title,
    audioSrc,
    onSpeakingChange,
    mood = 'neutral',
    layout = 'row',
    onFinished,
}: KevinSpeechProps) {
    const resolvedAudioSrc = audioSrc ?? getKevinAudioSrc(text);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const onSpeakingChangeRef = useRef(onSpeakingChange);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState<{ src: string; value: number }>({ src: '', value: 0 });
    const onFinishedRef = useRef(onFinished);
    const textRef = useRef(text);
    const finishTimerRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        onSpeakingChangeRef.current = onSpeakingChange;
        onFinishedRef.current = onFinished;
        textRef.current = text;
    });

    // Plan onFinished; a newer plan replaces an older one
    const scheduleFinish = (delayMs: number) => {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = window.setTimeout(() => onFinishedRef.current?.(), delayMs);
    };

    // A new line cancels the plan of the previous one. A line without audio
    // finishes after its reading time.
    useEffect(() => {
        if (!resolvedAudioSrc) {
            window.clearTimeout(finishTimerRef.current);
            finishTimerRef.current = window.setTimeout(
                () => onFinishedRef.current?.(),
                readingTimeMs(text),
            );
        }
        return () => window.clearTimeout(finishTimerRef.current);
    }, [text, resolvedAudioSrc]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !resolvedAudioSrc) {
            onSpeakingChangeRef.current?.(false);
            return;
        }

        let cancelled = false;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch((error: unknown) => {
                if (cancelled) return;
                setIsPlaying(false);
                // Browsers may block autoplay before the first user interaction during dev.
                if (error instanceof DOMException && error.name === 'AbortError') {
                    // The line changed while starting; the new line takes over
                    onSpeakingChangeRef.current?.(false);
                    return;
                }
                onSpeakingChangeRef.current?.(false);
                window.clearTimeout(finishTimerRef.current);
                finishTimerRef.current = window.setTimeout(
                    () => onFinishedRef.current?.(),
                    readingTimeMs(textRef.current),
                );
                if (error instanceof DOMException && error.name === 'NotAllowedError') return;
                console.error('Could not play Kevin audio.', error);
            });
        }

        return () => {
            cancelled = true;
            audio.pause();
            setIsPlaying(false);
            onSpeakingChangeRef.current?.(false);
        };
    }, [resolvedAudioSrc]);

    useEffect(() => {
        if (!isPlaying || !resolvedAudioSrc) return;

        let frameId = 0;
        const updateProgress = () => {
            const audio = audioRef.current;
            if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
                setProgress({ src: resolvedAudioSrc, value: audio.currentTime / audio.duration });
            }
            frameId = window.requestAnimationFrame(updateProgress);
        };

        frameId = window.requestAnimationFrame(updateProgress);
        return () => window.cancelAnimationFrame(frameId);
    }, [isPlaying, resolvedAudioSrc]);

    const currentProgress = progress.src === resolvedAudioSrc ? progress.value : 0;
    const boundedProgress = Math.min(1, Math.max(0, currentProgress));

    return (
        <section
            className={[
                'kevin-speech',
                mood === 'angry' ? 'kevin-speech--angry' : '',
                layout === 'column' ? 'kevin-speech--column' : '',
            ].filter(Boolean).join(' ')}
            aria-label="Kevin vertelt"
            aria-live="polite"
        >
            <img className="kevin-speech__kevin" src="/assets/kevin/kevin_mouth-closed.svg" alt="" />
            <div className="kevin-speech__content">
                {title && <p className="kevin-speech__title">{title}</p>}
                <p className="kevin-speech__text">{text}</p>
                {resolvedAudioSrc && (
                    <>
                        <audio
                            key={resolvedAudioSrc}
                            ref={audioRef}
                            src={resolvedAudioSrc}
                            autoPlay
                            onLoadStart={() => setProgress({ src: resolvedAudioSrc, value: 0 })}
                            onPlay={() => {
                                setIsPlaying(true);
                                onSpeakingChange?.(true);
                            }}
                            onPause={() => {
                                setIsPlaying(false);
                                onSpeakingChange?.(false);
                            }}
                            onEnded={() => {
                                setIsPlaying(false);
                                setProgress({ src: resolvedAudioSrc, value: 1 });
                                onSpeakingChange?.(false);
                                scheduleFinish(AFTER_SPEECH_MS);
                            }}
                            // Missing or broken file: fall back to reading time
                            onError={() => scheduleFinish(readingTimeMs(text))}
                        />
                        <div
                            className="kevin-speech__audio"
                            role="progressbar"
                            aria-label="Audio voortgang"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(boundedProgress * 100)}
                        >
                            <div
                                className="kevin-speech__audio-fill"
                                style={{ transform: `scaleX(${boundedProgress})` }}
                            />
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}

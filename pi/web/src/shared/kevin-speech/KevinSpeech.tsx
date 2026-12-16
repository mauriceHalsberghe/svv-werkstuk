import { useEffect, useRef, useState } from 'react';
import { getKevinAudioSrc } from '../../content/kevin.nl';
import './KevinSpeech.css';

interface KevinSpeechProps {
    title?: string;
    text: string;
    audioSrc?: string;
    onSpeakingChange?: (speaking: boolean) => void;
    mood?: 'neutral' | 'angry';
}

export function KevinSpeech({ text, title, audioSrc, onSpeakingChange, mood = 'neutral' }: KevinSpeechProps) {
    const resolvedAudioSrc = audioSrc ?? getKevinAudioSrc(text);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const onSpeakingChangeRef = useRef(onSpeakingChange);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState<{ src: string; value: number }>({ src: '', value: 0 });

    useEffect(() => {
        onSpeakingChangeRef.current = onSpeakingChange;
    }, [onSpeakingChange]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !resolvedAudioSrc) {
            onSpeakingChangeRef.current?.(false);
            return;
        }

        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch((error: unknown) => {
                setIsPlaying(false);
                // Browsers may block autoplay before the first user interaction during dev.
                if (error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'AbortError')) {
                    onSpeakingChangeRef.current?.(false);
                    return;
                }
                console.error('Could not play Kevin audio.', error);
            });
        }

        return () => {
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
            className={`kevin-speech${mood === 'angry' ? ' kevin-speech--angry' : ''}`}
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
                            }}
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

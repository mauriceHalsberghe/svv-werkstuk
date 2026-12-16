import './IdleTimer.css';

export interface IdleTimerProps {
    progress: number;
    label: string;
    className?: string;
}

export function IdleTimer({ progress, label, className }: IdleTimerProps) {
    const boundedProgress = Math.min(1, Math.max(0, progress));
    const classes = ['idle-timer', className].filter(Boolean).join(' ');

    return (
        <div
            className={classes}
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(boundedProgress * 100)}
        >
            <div
                className="idle-timer__value"
                style={{ transform: `scaleX(${boundedProgress})` }}
            />
        </div>
    );
}

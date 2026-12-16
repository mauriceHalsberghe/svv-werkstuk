import type { HTMLAttributes } from 'react';
import './ScreenOverlay.css';

export interface ScreenOverlayProps extends Omit<HTMLAttributes<HTMLElement>, 'className'> {
    className: string;
}

export function ScreenOverlay({ className, ...props }: ScreenOverlayProps) {
    return <section className={`screen-overlay ${className}`} {...props} />;
}

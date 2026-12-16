import type { ReactNode } from 'react';
import './Screen.css';

export interface ScreenProps {
    className: string;
    children: ReactNode;
}

export function Screen({ className, children }: ScreenProps) {
    return <section className={`screen ${className}`}>{children}</section>;
}

import { useEffect, useRef } from 'react';

export type HardwareEvent =
    // One entry per jack, in screen order: 0 = empty, 1-4 = cable number
    | { type: 'plugs'; plugs: number[] }
    // Number of LEDs currently lit
    | { type: 'knob'; position: number }
    // The knob was pressed: this is the family's answer
    | { type: 'knobLock'; value: number };

// 'reset' = count back to 0 (start of the task)
// 'correct' / 'wrong' = show the verdict on the LEDs
export type HardwareCommand = { type: 'knob'; mode: 'reset' | 'correct' | 'wrong' };

type Listener = (event: HardwareEvent) => void;

const listeners = new Set<Listener>();
let lastPlugs: HardwareEvent | null = null;
let sender = (command: HardwareCommand) => console.log('to hardware:', command);

// input.ts connects this to the WebSocket
export function setHardwareSender(next: (command: HardwareCommand) => void) {
    sender = next;
}

export function emitHardwareEvent(event: HardwareEvent) {
    if (event.type === 'plugs') lastPlugs = event;
    listeners.forEach((listener) => listener(event));
}

export function sendHardwareCommand(command: HardwareCommand) {
    sender(command);
}

export function useHardware(listener: Listener) {
    const ref = useRef(listener);

    useEffect(() => {
        ref.current = listener;
    });

    useEffect(() => {
        const forward: Listener = (event) => ref.current(event);
        listeners.add(forward);
        // Cables may already be plugged in before the screen opens
        if (lastPlugs) forward(lastPlugs);
        return () => {
            listeners.delete(forward);
        };
    }, []);
}

// For testing without hardware, from the browser console
Object.assign(window, { kevinHardware: emitHardwareEvent });
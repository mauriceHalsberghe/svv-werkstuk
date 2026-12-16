import { emitHardwareEvent, setHardwareSender } from './useHardware';

export type InputAction = 'undo' | 'a1' | 'a2' | 'a3' | 'ok';
type Listener = (action: InputAction) => void;

const INPUT_ACTIONS: readonly string[] = ['undo', 'a1', 'a2', 'a3', 'ok'];

const listeners = new Set<Listener>();

export function onInput(fn: Listener): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

function emit(action: InputAction) {
    listeners.forEach((fn) => fn(action));
}

const keyMap: Record<string, InputAction> = {
    Backspace: 'undo',
    Digit1: 'a1',
    Digit2: 'a2',
    Digit3: 'a3',
    Numpad1: 'a1',
    Numpad2: 'a2',
    Numpad3: 'a3',
    Enter: 'ok',
    NumpadEnter: 'ok',
};

function isInputAction(value: unknown): value is InputAction {
    return typeof value === 'string' && INPUT_ACTIONS.includes(value);
}

// A server message is a button press ({type: 'ok'}) or hardware state/events
// ({type: 'plugs' | 'knob' | 'knobLock', ...}). Anything else is ignored.
function handleServerMessage(raw: string) {
    let data: unknown;
    try {
        data = JSON.parse(raw);
    } catch {
        return;
    }
    if (typeof data !== 'object' || data === null) return;

    const message = data as {
        type?: unknown;
        plugs?: unknown;
        position?: unknown;
        value?: unknown;
    };

    if (message.type === 'plugs') {
        if (Array.isArray(message.plugs)) {
            emitHardwareEvent({ type: 'plugs', plugs: message.plugs as number[] });
        }
        return;
    }

    if (message.type === 'knob') {
        if (typeof message.position === 'number') {
            emitHardwareEvent({ type: 'knob', position: message.position });
        }
        return;
    }

    if (message.type === 'knobLock') {
        if (typeof message.value === 'number') {
            emitHardwareEvent({ type: 'knobLock', value: message.value });
        }
        return;
    }

    if (isInputAction(message.type)) emit(message.type);
}

export function startInput(): () => void {
    let closed = false;
    let ws: WebSocket | null = null;
    let timer: number | undefined;

    const onKey = (e: KeyboardEvent) => {
        const action = keyMap[e.code];
        if (action) {
            e.preventDefault();
            emit(action);
        }
    };
    window.addEventListener('keydown', onKey);

    // Commands for the Arduino go through the same WebSocket
    setHardwareSender((command) => {
        if (ws?.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(command));
        } else {
            console.warn('Hardware command dropped, no server connection:', command);
        }
    });

    const connect = () => {
        const proto = location.protocol === 'https:' ? 'wss' : 'ws';
        ws = new WebSocket(`${proto}://${location.host}/ws`);
        ws.onmessage = (msg) => handleServerMessage(String(msg.data));
        ws.onclose = () => {
            if (!closed) timer = window.setTimeout(connect, 1000);
        };
    };
    connect();

    return () => {
        closed = true;
        window.clearTimeout(timer);
        window.removeEventListener('keydown', onKey);
        ws?.close();
    };
}
export type InputAction = 'undo' | 'a1' | 'a2' | 'a3' | 'ok';
type Listener = (action: InputAction) => void;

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

    const connect = () => {
        const proto = location.protocol === 'https:' ? 'wss' : 'ws';
        ws = new WebSocket(`${proto}://${location.host}/ws`);
        ws.onmessage = (msg) => emit((JSON.parse(msg.data) as { type: InputAction }).type);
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
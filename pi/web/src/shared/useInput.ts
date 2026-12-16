import { useEffect, useRef } from 'react';
import { onInput, type InputAction } from './input';

export function useInput(handler: (action: InputAction) => void) {
    const ref = useRef(handler);
    ref.current = handler;

    useEffect(() => onInput((action) => ref.current(action)), []);
}
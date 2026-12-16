import './ButtonHints.css'
import { Tooltips } from '../tooltips/Tooltips';
import type { InputAction } from '../input';

type ButtonHintLabels = Partial<Record<InputAction, string>>;

interface ButtonHintsProps {
    labels: ButtonHintLabels;
}

const buttons: InputAction[] = ['undo', 'a1', 'a2', 'a3', 'ok'];

export function ButtonHints({ labels }: ButtonHintsProps) {
    return (
        <nav className="button-hints" aria-label="Knophulp">
            {buttons.map((action) => (
                <div className={`button-hint button-hint--${action}`} key={action}>
                    <span className="button-hint__indicator" aria-hidden="true" />
                    <Tooltips label={labels[action] ?? ''} />
                </div>
            ))}
        </nav>
    )
}
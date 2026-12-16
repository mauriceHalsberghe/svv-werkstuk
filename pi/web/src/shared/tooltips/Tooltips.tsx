import './Tooltips.css';

interface TooltipsProps {
    label: string;
}

export function Tooltips({ label }: TooltipsProps) {
    return <span className="tooltip__text">{label || '\u00a0'}</span>;
}
import { useState } from 'react';
import './Login.css';
import { Avatar } from '../../shared/avatar/Avatar';
import { ButtonHints } from '../../shared/button-hints/ButtonHints';
import { KevinSpeech } from '../../shared/kevin-speech/KevinSpeech';
import { Screen } from '../../shared/screen/Screen';
import { animals, colors, objects } from '../../consts/avatar';
import { kevinLines } from '../../content/kevin.nl';
import { loadCurrentTeam, type TeamAvatar } from '../../shared/team';
import { useInput } from '../../shared/useInput';

type LoginPhase = 'welcome' | 'build' | 'done';
type AvatarSelection = { animal: number; color: number; object: number };

export interface LoginProps {
    onComplete?: () => void;
}

export function Login({ onComplete }: LoginProps) {
    const [teamState] = useState(() => {
        try {
            return { team: loadCurrentTeam(), error: null };
        } catch (error) {
            return {
                team: null,
                error: error instanceof Error ? error.message : 'Het team kon niet worden geladen.',
            };
        }
    });
    const [selection, setSelection] = useState<AvatarSelection>({ animal: 0, color: 0, object: 0 });
    const [phase, setPhase] = useState<LoginPhase>('welcome');
    const [loginError, setLoginError] = useState<string | null>(null);

    useInput((action) => {
        if (phase === 'welcome' && action === 'ok') {
            setPhase('build');
            return;
        }

        if (phase === 'done' && action === 'ok') {
            onComplete?.();
            return;
        }

        if (phase !== 'build') return;

        const category = action === 'a1' ? 'animal' : action === 'a2' ? 'color' : action === 'a3' ? 'object' : null;
        if (category) {
            const lengths = { animal: animals.length, color: colors.length, object: objects.length };
            setSelection((current) => ({
                ...current,
                [category]: (current[category] + 1) % lengths[category],
            }));
            setLoginError(null);
            return;
        }

        if (action === 'ok') {
            const matches = teamState.team && (
                teamState.team.avatar.animal === animals[selection.animal].value &&
                teamState.team.avatar.color === colors[selection.color].value &&
                teamState.team.avatar.object === objects[selection.object].value
            );
            if (matches) {
                setLoginError(null);
                setPhase('done');
            } else {
                setLoginError(teamState.team ? 'Dat is niet jullie team. Probeer het nog eens.' : 'Er is geen huidig team gevonden.');
            }
        }
    });

    const avatar: TeamAvatar = {
        animal: animals[selection.animal].value,
        color: colors[selection.color].value,
        object: objects[selection.object].value,
    };
    const text = phase === 'welcome'
        ? kevinLines.loginWelcome
        : phase === 'done' ? kevinLines.loginDone : kevinLines.loginPrompt;

    return (
        <Screen className="login">
            {(teamState.error || loginError) && (
                <p className="login__error" role="alert">{loginError ?? teamState.error}</p>
            )}
            <div className={[
                'login__speech',
                phase === 'build' ? 'login__speech--builder' : '',
                teamState.error || loginError ? 'login__speech--error' : '',
            ].filter(Boolean).join(' ')}>
                <KevinSpeech text={text} />
            </div>
            {phase === 'build' && (
                <div className="login__builder">
                    <Avatar color={avatar.color} animal={avatar.animal} object={avatar.object} />
                    <div className="login__parts" aria-label="Jullie avatar">
                        <span>{animals[selection.animal].name}</span>
                        <span>{colors[selection.color].name}</span>
                        <span>{objects[selection.object].name}</span>
                    </div>
                </div>
            )}
            <ButtonHints labels={phase === 'build'
                ? { a1: 'Dier', a2: 'Kleur', a3: 'Voorwerp', ok: 'Bevestig' }
                : { ok: 'Volgende' }}
            />
        </Screen>
    );
}

import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CreateTeam.css';
import './Login.css';
import { kevinLines } from '../../content/kevin.nl';
import { ui, teamApiErrorMessage } from '../../content/ui.nl';
import { Screen } from '../../shared/screen/Screen';
import { ButtonHints } from '../../shared/button-hints/ButtonHints';
import { KevinSpeech } from '../../shared/kevin-speech/KevinSpeech';
import { useInput } from '../../shared/useInput';
import { Avatar } from '../../shared/avatar/Avatar';
import { animals, colors, objects, type AvatarIds } from '../../shared/avatar/avatarOptions';
import {
    advanceAvatarSelection,
    appearanceForSelection,
    avatarIdsForSelection,
    randomAvatarSelection,
    selectionForAvatar,
    TeamAvatarPicker,
    type AvatarSelection,
} from '../../shared/avatar/TeamAvatarPicker';
import { ApiError, loginTeam, type Team } from '../../shared/teamsApi';
import { saveCurrentTeam } from '../../shared/team';
import { routeForStep } from '../../shared/teamSteps';

type LoginPhase = 'welcome' | 'build' | 'done';

export function Login() {
    const [phase, setPhase] = useState<LoginPhase>('welcome');
    const [selection, setSelection] = useState<AvatarSelection>(randomAvatarSelection);
    const [team, setTeam] = useState<Team | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const requestRef = useRef(false);
    const navigate = useNavigate();

    useInput((action) => {
        if (requestRef.current) return;

        if (phase === 'welcome') {
            if (action === 'undo') {
                navigate('/');
            } else if (action === 'ok') {
                setPhase('build');
            }
            return;
        }

        if (phase === 'done') {
            if (action === 'ok' && team) {
                navigate(routeForStep(team.step), { replace: true });
            }
            return;
        }

        if (action === 'undo') {
            setError(null);
            setPhase('welcome');
            return;
        }

        if (action === 'a1' || action === 'a2' || action === 'a3') {
            setSelection((current) => advanceAvatarSelection(current, action));
            setError(null);
            return;
        }

        if (action !== 'ok') return;

        requestRef.current = true;
        setIsLoggingIn(true);
        setError(null);
        void loginTeam(avatarIdsForSelection(selection)).then((result) => {
            const resultSelection = selectionForAvatar(result.avatar);
            const name = [
                colors[resultSelection.color].name,
                animals[resultSelection.animal].name,
                'met',
                objects[resultSelection.object].name,
            ].join(' ').toLowerCase();
            saveCurrentTeam(name, appearanceForSelection(resultSelection), result);
            setTeam(result);
            setPhase('done');
        }).catch((requestError: unknown) => {
            setError(teamApiErrorMessage(requestError instanceof ApiError ? requestError.code : ''));
        }).finally(() => {
            requestRef.current = false;
            setIsLoggingIn(false);
        });
    });

    const confirmedAvatar: AvatarIds | null = team?.avatar ?? null;
    const confirmedSelection = confirmedAvatar ? selectionForAvatar(confirmedAvatar) : null;
    const confirmedAppearance = confirmedSelection ? appearanceForSelection(confirmedSelection) : null;

    const screenClass = phase === 'build' ? 'team login login--build' : 'team login';
    const buttonLabels = phase === 'welcome'
        ? { undo: ui.loginBack, ok: 'Volgende' }
        : phase === 'done'
            ? { ok: 'Volgende' }
            : {
                undo: ui.loginBack,
                a1: ui.color,
                a2: ui.animal,
                a3: ui.object,
                ok: isLoggingIn ? ui.loggingIn : ui.loginConfirm,
            };

    return (
        <Screen className={screenClass}>
            {phase === 'welcome' && (
                <div className="screen__speech">
                    <KevinSpeech text={kevinLines.loginWelcome} />
                </div>
            )}

            {phase === 'build' && (
                <>
                    <div className="login__banner">
                        <KevinSpeech text={kevinLines.loginPrompt} />
                    </div>
                    <TeamAvatarPicker selection={selection} />
                    {error && <p className="team__error" role="alert">{error}</p>}
                    {isLoggingIn && <p className="team__subtitle" role="status">{ui.loggingIn}</p>}
                </>
            )}

            {phase === 'done' && (
                <>
                    <div className="login__banner">
                        <KevinSpeech text={kevinLines.loginDone} />
                    </div>
                    {confirmedAppearance && (
                        <div className="team__avatar-frame">
                            <Avatar
                                color={confirmedAppearance.color}
                                animal={confirmedAppearance.animal}
                                object={confirmedAppearance.object}
                            />
                        </div>
                    )}
                </>
            )}

            <ButtonHints labels={buttonLabels} />
        </Screen>
    );
}

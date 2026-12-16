import { useEffect, useRef, useState } from 'react';
import './CreateTeam.css';
import { useNavigate } from 'react-router-dom';
import { Screen } from '../../shared/screen/Screen';
import { useInput } from '../../shared/useInput';
import { ButtonHints } from '../../shared/button-hints/ButtonHints';
import { Avatar } from '../../shared/avatar/Avatar';
import {
    advanceAvatarSelection,
    allAvatarSelections,
    avatarIdsForSelection,
    randomAvatarSelection,
    TeamAvatarPicker,
    type AvatarSelection,
} from '../../shared/avatar/TeamAvatarPicker';
import { animals, appearanceForAvatar, colors, objects } from '../../shared/avatar/avatarOptions';
import { saveCurrentTeam } from '../../shared/team';
import { ApiError, createTeam, listTeams, type Team } from '../../shared/teamsApi';
import { teamApiErrorMessage, ui } from '../../content/ui.nl';

const CREATE_SUCCESS_DELAY_MS = 1500;

interface CreatedTeamState {
    team: Team;
    name: string;
}

export function CreateTeam() {
    const [createdTeam, setCreatedTeam] = useState<CreatedTeamState | null>(null);
    const [selected, setSelected] = useState<AvatarSelection>(randomAvatarSelection);
    const [teamError, setTeamError] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [canCreate, setCanCreate] = useState(true);
    const hasInteracted = useRef(false);
    const creatingRef = useRef(false);

    const navigate = useNavigate();

    useEffect(() => {
        if (!createdTeam) return;

        const timeoutId = window.setTimeout(() => {
            navigate('/intro', { replace: true });
        }, CREATE_SUCCESS_DELAY_MS);

        return () => window.clearTimeout(timeoutId);
    }, [createdTeam, navigate]);

    useEffect(() => {
        let cancelled = false;

        void listTeams().then((teams) => {
            if (cancelled) return;

            const taken = new Set(teams.map((team) => team.id));
            const available = allAvatarSelections().filter((selection) => {
                const avatar = avatarIdsForSelection(selection);
                return !taken.has(`${avatar.color}-${avatar.animal}-${avatar.object}`);
            });

            if (available.length === 0) {
                setCanCreate(false);
                setTeamError(ui.noTeamsAvailable);
            } else if (!hasInteracted.current) {
                setSelected(available[Math.floor(Math.random() * available.length)]);
            }
        }).catch(() => {
            // A failed list request should not prevent a new team attempt.
        });

        return () => {
            cancelled = true;
        };
    }, []);

    useInput((action) => {
        if (creatingRef.current || createdTeam) return;

        switch (action) {
            case 'a1':
            case 'a2':
            case 'a3': {
                hasInteracted.current = true;
                setSelected((current) => advanceAvatarSelection(current, action));
                setTeamError(null);
                break;
            }
            case 'undo':
                navigate('/');
                break;
            case 'ok': {
                if (!canCreate) {
                    setTeamError(ui.noTeamsAvailable);
                    return;
                }

                const teamName = [
                    colors[selected.color].name,
                    animals[selected.animal].name,
                    'met',
                    objects[selected.object].name,
                ].join(' ').toLowerCase();

                hasInteracted.current = true;
                creatingRef.current = true;
                setIsCreating(true);
                setTeamError(null);
                void createTeam(avatarIdsForSelection(selected)).then((team) => {
                    saveCurrentTeam(teamName, appearanceForAvatar(team.avatar), team);
                    setCreatedTeam({ team, name: teamName });
                }).catch((error: unknown) => {
                    setTeamError(teamApiErrorMessage(error instanceof ApiError ? error.code : ''));
                }).finally(() => {
                    creatingRef.current = false;
                    setIsCreating(false);
                });
                break;
            }
        }
    });

    const createdAppearance = createdTeam ? appearanceForAvatar(createdTeam.team.avatar) : null;

    return (
        <Screen className="team">
            <h1 className="team__heading">{createdTeam ? ui.createTeamSuccess : ui.createTeamTitle}</h1>

            {createdTeam && createdAppearance && (
                <>
                    <div className="team__avatar-frame">
                        <Avatar
                            color={createdAppearance.color}
                            animal={createdAppearance.animal}
                            object={createdAppearance.object}
                        />
                    </div>
                    <h2 className="team__title">{createdTeam.name}</h2>
                </>
            )}

            {!createdTeam && <TeamAvatarPicker selection={selected} />}

            {teamError && <p className="team__error" role="alert">{teamError}</p>}
            {isCreating && <p className="team__subtitle" role="status">{ui.creatingTeam}</p>}

            <ButtonHints
                labels={createdTeam || isCreating
                    // No input while saving or after the team is made
                    ? {}
                    : {
                        undo: 'Vorige',
                        a1: ui.color,
                        a2: ui.animal,
                        a3: ui.object,
                        // ok does nothing when every avatar is taken
                        ...(canCreate ? { ok: 'Volgende' } : {}),
                    }}
            />
        </Screen>
    );
}
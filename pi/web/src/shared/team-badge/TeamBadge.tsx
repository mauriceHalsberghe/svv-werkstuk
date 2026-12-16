import { useEffect, useState } from 'react';
import { Avatar } from '../avatar/Avatar';
import { CURRENT_TEAM_CHANGE_EVENT, loadCurrentTeam } from '../team';
import './TeamBadge.css';

function readTeamState() {
    try {
        return { team: loadCurrentTeam(), error: null };
    } catch (error) {
        return {
            team: null,
            error: error instanceof Error ? error.message : 'Het team kon niet worden geladen.',
        };
    }
}

export function TeamBadge() {
    const [teamState, setTeamState] = useState(readTeamState);

    useEffect(() => {
        const refreshTeam = () => setTeamState(readTeamState());
        window.addEventListener(CURRENT_TEAM_CHANGE_EVENT, refreshTeam);
        window.addEventListener('storage', refreshTeam);

        return () => {
            window.removeEventListener(CURRENT_TEAM_CHANGE_EVENT, refreshTeam);
            window.removeEventListener('storage', refreshTeam);
        };
    }, []);

    return (
        <>
            {teamState.team && (
                <aside className="team-badge" aria-label={`Huidig team: ${teamState.team.name}`}>
                    <Avatar
                        color={teamState.team.avatar.color}
                        animal={teamState.team.avatar.animal}
                        object={teamState.team.avatar.object}
                    />
                </aside>
            )}
            {teamState.error && <p className="team-badge__error" role="alert">{teamState.error}</p>}
        </>
    );
}

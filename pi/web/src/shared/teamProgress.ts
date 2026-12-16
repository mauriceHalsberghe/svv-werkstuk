import { loadCurrentTeam, updateCurrentTeamProgress } from './team';
import { updateTeamStep } from './teamsApi';
import type { TeamStep } from './teamSteps';

export async function saveCurrentTeamStep(step: TeamStep): Promise<void> {
    const currentTeam = loadCurrentTeam();
    if (!currentTeam?.id) {
        throw new Error('Cannot save progress without a current team id.');
    }

    const updatedTeam = await updateTeamStep(currentTeam.id, step);
    updateCurrentTeamProgress(updatedTeam);
}

import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { loadCurrentTeam } from './team';
import { saveCurrentTeamStep } from './teamProgress';
import { stepForRoute } from './teamSteps';

function readCurrentTeam() {
    try {
        return loadCurrentTeam();
    } catch (error) {
        console.error('Could not read the current team while tracking progress.', error);
        return null;
    }
}

export function TeamProgressTracker() {
    const { pathname } = useLocation();
    const latestPathname = useRef(pathname);
    const queuedUpdates = useRef(Promise.resolve());
    const scheduledUpdates = useRef(new Set<string>());

    useEffect(() => {
        latestPathname.current = pathname;
        const team = readCurrentTeam();
        if (!team?.id || !team.step) return;

        const nextStep = stepForRoute(pathname, team.step);
        if (!nextStep || team.step === nextStep) return;

        const updateKey = `${team.id}:${pathname}:${team.step}`;
        if (scheduledUpdates.current.has(updateKey)) return;
        scheduledUpdates.current.add(updateKey);

        const update = queuedUpdates.current.then(async () => {
            if (latestPathname.current !== pathname) return;

            const currentTeam = readCurrentTeam();
            if (!currentTeam?.id || currentTeam.id !== team.id || !currentTeam.step) return;

            const currentTarget = stepForRoute(pathname, currentTeam.step);
            if (!currentTarget || currentTarget === currentTeam.step) return;

            await saveCurrentTeamStep(currentTarget);
        }).catch((error: unknown) => {
            console.error('Could not save the current team step.', error);
        }).finally(() => {
            scheduledUpdates.current.delete(updateKey);
        });

        queuedUpdates.current = update;
    }, [pathname]);

    return null;
}

export type TeamStep = 'intro' | 'cables' | 'birdhouses' | 'hill' | 'finale' | 'done';

export const stepRoutes: Record<TeamStep, string> = {
    intro: '/intro',
    cables: '/cables',
    birdhouses: '/birdhouses',
    hill: '/hill',
    finale: '/finale',
    done: '/intro', // TODO: Add a route for the completed-game screen.
};

export function isTeamStep(step: string): step is TeamStep {
    return Object.prototype.hasOwnProperty.call(stepRoutes, step);
}

export function routeForStep(step: string): string {
    if (isTeamStep(step)) return stepRoutes[step];

    console.warn(`Unknown team step "${step}"; routing to the intro.`);
    return stepRoutes.intro;
}

export function stepForRoute(pathname: string, currentStep?: string): TeamStep | null {
    if (currentStep && isTeamStep(currentStep) && stepRoutes[currentStep] === pathname) {
        return currentStep;
    }

    return (Object.keys(stepRoutes) as TeamStep[])
        .find((step) => stepRoutes[step] === pathname) ?? null;
}

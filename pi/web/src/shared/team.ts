export interface TeamAvatar {
    color: string;
    animal: string;
    object: string;
}

export interface CurrentTeam {
    token: string;
    name: string;
    avatar: TeamAvatar;
    id?: string;
    step?: string;
    hillDone?: string[];
}

export interface CurrentTeamProgress {
    id: string;
    step: string;
    hillDone: string[];
}

const CURRENT_TEAM_KEY = 'kevin-box.current-team';
export const CURRENT_TEAM_CHANGE_EVENT = 'kevin-box:current-team-changed';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function persistCurrentTeam(team: CurrentTeam): void {
    sessionStorage.setItem(CURRENT_TEAM_KEY, JSON.stringify(team));
    window.dispatchEvent(new Event(CURRENT_TEAM_CHANGE_EVENT));
}

export function saveCurrentTeam(
    name: string,
    avatar: TeamAvatar,
    progress?: CurrentTeamProgress,
): CurrentTeam {
    const team = {
        token: crypto.randomUUID(),
        name,
        avatar,
        ...(progress ? {
            id: progress.id,
            step: progress.step,
            hillDone: [...progress.hillDone],
        } : {}),
    };

    persistCurrentTeam(team);
    return team;
}

export function loadCurrentTeam(): CurrentTeam | null {
    const value = sessionStorage.getItem(CURRENT_TEAM_KEY);
    if (value === null) return null;

    let parsed: unknown;
    try {
        parsed = JSON.parse(value);
    } catch {
        throw new Error('De opgeslagen teamgegevens zijn ongeldig.');
    }

    if (
        !isRecord(parsed) ||
        typeof parsed.token !== 'string' ||
        typeof parsed.name !== 'string' ||
        !isRecord(parsed.avatar) ||
        typeof parsed.avatar.color !== 'string' ||
        typeof parsed.avatar.animal !== 'string' ||
        typeof parsed.avatar.object !== 'string' ||
        (parsed.id !== undefined && typeof parsed.id !== 'string') ||
        (parsed.step !== undefined && typeof parsed.step !== 'string') ||
        (parsed.hillDone !== undefined && !isStringArray(parsed.hillDone))
    ) {
        throw new Error('De opgeslagen teamgegevens zijn ongeldig.');
    }

    return {
        token: parsed.token,
        name: parsed.name,
        avatar: {
            color: parsed.avatar.color,
            animal: parsed.avatar.animal,
            object: parsed.avatar.object,
        },
        ...(typeof parsed.id === 'string' ? { id: parsed.id } : {}),
        ...(typeof parsed.step === 'string'
            ? { step: parsed.step === 'task-1-cables' ? 'cables' : parsed.step }
            : {}),
        ...(isStringArray(parsed.hillDone) ? { hillDone: parsed.hillDone } : {}),
    };
}

export function updateCurrentTeamProgress(progress: CurrentTeamProgress): void {
    const currentTeam = loadCurrentTeam();
    if (!currentTeam || currentTeam.id !== progress.id) return;

    persistCurrentTeam({
        ...currentTeam,
        id: progress.id,
        step: progress.step,
        hillDone: [...progress.hillDone],
    });
}

export function clearCurrentTeam(): void {
    sessionStorage.removeItem(CURRENT_TEAM_KEY);
    window.dispatchEvent(new Event(CURRENT_TEAM_CHANGE_EVENT));
}

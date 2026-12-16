import type { AvatarIds } from './avatar/avatarOptions';
import { animals, colors, objects } from './avatar/avatarOptions';

export interface Team {
    id: string;
    avatar: AvatarIds;
    step: string;
    hillDone: string[];
    createdAt: string;
    updatedAt: string;
}

export class ApiError extends Error {
    public readonly code: string;

    constructor(code: string) {
        super(code);
        this.name = 'ApiError';
        this.code = code;
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isAvatar(value: unknown): value is AvatarIds {
    return isRecord(value)
        && colors.some((option) => option.id === value.color)
        && animals.some((option) => option.id === value.animal)
        && objects.some((option) => option.id === value.object);
}

function isTeam(value: unknown): value is Team {
    return isRecord(value)
        && typeof value.id === 'string'
        && isAvatar(value.avatar)
        && typeof value.step === 'string'
        && Array.isArray(value.hillDone)
        && value.hillDone.every((item) => typeof item === 'string')
        && typeof value.createdAt === 'string'
        && typeof value.updatedAt === 'string';
}

async function request<T>(
    path: string,
    init: RequestInit,
    expectedStatus: number,
    isResponse: (value: unknown) => value is T,
): Promise<T> {
    let response: Response;
    try {
        response = await fetch(path, init);
    } catch {
        throw new ApiError('network_error');
    }

    let body: unknown;
    try {
        body = await response.json();
    } catch {
        throw new ApiError('unknown_error');
    }

    if (!response.ok) {
        const code = isRecord(body) && typeof body.error === 'string'
            ? body.error
            : 'unknown_error';
        throw new ApiError(code);
    }

    if (response.status !== expectedStatus || !isResponse(body)) {
        throw new ApiError('unknown_error');
    }

    return body;
}

export async function listTeams(): Promise<Team[]> {
    const result = await request(
        '/api/teams',
        { method: 'GET' },
        200,
        (value): value is { teams: Team[] } => isRecord(value)
            && Array.isArray(value.teams)
            && value.teams.every(isTeam),
    );
    return result.teams;
}

export function createTeam(avatar: AvatarIds): Promise<Team> {
    return request(
        '/api/teams',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ avatar }),
        },
        201,
        isTeam,
    );
}

export function loginTeam(avatar: AvatarIds): Promise<Team> {
    return request(
        '/api/teams/login',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ avatar }),
        },
        200,
        isTeam,
    );
}

export function updateTeamStep(id: string, step: string): Promise<Team> {
    return request(
        `/api/teams/${encodeURIComponent(id)}`,
        {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ step }),
        },
        200,
        isTeam,
    );
}

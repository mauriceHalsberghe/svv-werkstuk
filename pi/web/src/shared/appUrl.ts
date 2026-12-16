import { animals, colors, objects } from './avatar/avatarOptions';

// Must match the slugs in the nav app's content/steps.ts
export type AppStep = 'cables' | 'birdhouses' | 'hill';

const APP_URL = (import.meta.env.VITE_APP_URL as string | undefined)?.replace(/\/+$/, '');

// Same shape as TeamAvatar: plain strings, either ids ('green', 'rabbit', 'hat')
// or appearance values ('#38cd1e', 'rabbit.svg', 'hat.svg')
interface TeamAvatarLike {
    color: string;
    animal: string;
    object: string;
}

export function teamId(avatar: TeamAvatarLike): string {
    const color = colors.find((c) => c.id === avatar.color || c.value === avatar.color);
    const animal = animals.find((a) => a.id === avatar.animal || a.value === avatar.animal);
    const object = objects.find((o) => o.id === avatar.object || o.value === avatar.object);

    if (!color || !animal || !object) {
        throw new Error('Unknown avatar option in the current team.');
    }

    return `${color.id}-${animal.id}-${object.id}`;
}

export function buildAppUrl(step: AppStep, avatar: TeamAvatarLike): string {
    if (!APP_URL) throw new Error('VITE_APP_URL is not set in pi/web/.env');
    const url = new URL(`${APP_URL}/${step}`);
    url.searchParams.set('team', teamId(avatar));
    return url.toString(); // https://svv-app.vercel.app/cables?team=green-rabbit-hat
}
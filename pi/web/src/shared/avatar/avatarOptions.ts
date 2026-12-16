export const colors = [
    { id: 'green', name: 'Groen', value: '#38cd1e' },
    { id: 'red', name: 'Rood', value: '#c92424' },
    { id: 'orange', name: 'Oranje', value: '#f28c28' },
    { id: 'blue', name: 'Blauw', value: '#2f80ed' },
    { id: 'yellow', name: 'Geel', value: '#edd72f' },
    { id: 'purple', name: 'Paars', value: '#a12fed' },
] as const;

export const animals = [
    { id: 'rabbit', name: 'Konijn', value: 'rabbit.svg', faceWidth: 50, anchors: { top: 25, eyes: 58, mouth: 75 } },
    { id: 'mouse', name: 'Muis', value: 'mouse.svg', faceWidth: 55, anchors: { top: 15, eyes: 55, mouth: 75 } },
    { id: 'fox', name: 'Vos', value: 'fox.svg', faceWidth: 60, anchors: { top: 15, eyes: 58, mouth: 75 } },
    { id: 'cow', name: 'Koe', value: 'cow.svg', faceWidth: 60, anchors: { top: 14, eyes: 48, mouth: 70 } },
] as const;

export const objects = [
    { id: 'hat', name: 'Hoed', value: 'hat.svg', anchor: 'top' },
    { id: 'glasses', name: 'Bril', value: 'glasses.svg', anchor: 'eyes' },
    { id: 'moustache', name: 'Snor', value: 'moustache.svg', anchor: 'mouth' },
    { id: 'crown', name: 'Kroon', value: 'crown.svg', anchor: 'top' },
] as const;

export interface AvatarIds {
    color: (typeof colors)[number]['id'];
    animal: (typeof animals)[number]['id'];
    object: (typeof objects)[number]['id'];
}

export interface AvatarAppearance {
    color: string;
    animal: string;
    object: string;
}

export function appearanceForAvatar(avatar: AvatarIds): AvatarAppearance {
    const color = colors.find((option) => option.id === avatar.color);
    const animal = animals.find((option) => option.id === avatar.animal);
    const object = objects.find((option) => option.id === avatar.object);

    if (!color || !animal || !object) {
        throw new Error('The server returned an unknown avatar option.');
    }

    return { color: color.value, animal: animal.value, object: object.value };
}
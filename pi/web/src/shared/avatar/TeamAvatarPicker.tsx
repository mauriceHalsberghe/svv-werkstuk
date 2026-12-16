import { Avatar } from './Avatar';
import { animals, colors, objects, type AvatarIds, type AvatarAppearance } from './avatarOptions';
import type { InputAction } from '../input';

export interface AvatarSelection {
    color: number;
    animal: number;
    object: number;
}

const randomIndex = (length: number) => Math.floor(Math.random() * length);

export function randomAvatarSelection(): AvatarSelection {
    return {
        color: randomIndex(colors.length),
        animal: randomIndex(animals.length),
        object: randomIndex(objects.length),
    };
}

export function allAvatarSelections(): AvatarSelection[] {
    return colors.flatMap((_, color) =>
        animals.flatMap((__, animal) =>
            objects.map((___, object) => ({ color, animal, object })),
        ),
    );
}

export function selectionForAvatar(avatar: AvatarIds): AvatarSelection {
    return {
        color: colors.findIndex((option) => option.id === avatar.color),
        animal: animals.findIndex((option) => option.id === avatar.animal),
        object: objects.findIndex((option) => option.id === avatar.object),
    };
}

export function avatarIdsForSelection(selection: AvatarSelection): AvatarIds {
    return {
        color: colors[selection.color].id,
        animal: animals[selection.animal].id,
        object: objects[selection.object].id,
    };
}

export function appearanceForSelection(selection: AvatarSelection): AvatarAppearance {
    return {
        color: colors[selection.color].value,
        animal: animals[selection.animal].value,
        object: objects[selection.object].value,
    };
}

export function advanceAvatarSelection(
    selection: AvatarSelection,
    action: InputAction,
): AvatarSelection {
    const category = action === 'a1' ? 'color' : action === 'a2' ? 'animal' : action === 'a3' ? 'object' : null;
    if (!category) return selection;

    const length = category === 'color' ? colors.length : category === 'animal' ? animals.length : objects.length;
    return { ...selection, [category]: (selection[category] + 1) % length };
}

interface TeamAvatarPickerProps {
    selection: AvatarSelection;
}

const categories = [
    { key: 'color', options: colors },
    { key: 'animal', options: animals },
    { key: 'object', options: objects },
] as const;

export function TeamAvatarPicker({ selection }: TeamAvatarPickerProps) {
    const appearance = appearanceForSelection(selection);

    return (
        <>
            <div className="team__avatar-frame">
                <Avatar color={appearance.color} animal={appearance.animal} object={appearance.object} />
            </div>
            <div className="team__options">
                {categories.map((category) => (
                    <div key={category.key} className="team__item">
                        <div className="item">{category.options[selection[category.key]].name}</div>
                    </div>
                ))}
            </div>
        </>
    );
}

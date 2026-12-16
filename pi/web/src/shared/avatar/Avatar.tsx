import { animals, objects } from "../../consts/avatar";
import './Avatar.css'

interface AvatarProps {
    color: string;
    animal: string;
    object: string;
}

export function Avatar({ color, animal, object }: AvatarProps) {
    const animalData = animals.find((a) => a.value === animal);
    const objectData = objects.find((o) => o.value === object);

    const animalUrl = `url("/assets/avatar/animals/${animal}")`;
    const objectUrl = `url("/assets/avatar/objects/${object}")`;

    const size = animalData && objectData ? animalData.faceWidth : 0;
    const y = animalData && objectData ? animalData.anchors[objectData.anchor] : 0;

    return (
        <div className="avatar">
            <div
                className="avatar-icon"
                style={{ backgroundColor: color, maskImage: animalUrl, WebkitMaskImage: animalUrl }}
            />
            {animalData && objectData && (
                <div
                    className="avatar-object"
                    style={{
                        top: `${y}%`,
                        width: `${size}%`,
                        height: `${size}%`,
                        backgroundColor: '#000',
                        maskImage: objectUrl,
                        WebkitMaskImage: objectUrl,
                    }}
                />
            )}
        </div>
    );
}
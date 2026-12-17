export const kevinLines = {
    // Intro
    intro1: 'Hey! Ik ben Kevin de Kievit. Ik ben mijn vriendjes kwijt. Willen jullie me helpen zoeken?',
    intro2: 'Aan het eind van de zomer vertrekken we naar het zuiden om te overwinteren.',
    intro3: 'Maar zonder mijn vriendjes durf ik niet te vertrekken.',
    intro4: 'Ga naar de vogelbeeldjes en onthoud goed hun kleuren.',
    intro5: 'Scan deze QR-code met je telefoon. Dan wijs ik jullie de weg!',

    // Inloggen na elke wandeling
    loginWelcome: 'Hallo, speurders! Wie zijn jullie?',
    loginPrompt: 'Kies jullie dier, kleur en voorwerp.',
    loginWrong: 'Dit team herken ik niet, controleer je keuze en probeer opnieuw.',
    loginDone: 'Mooi! Ik herken jullie meteen. Daar gaan we!',

    // Opdracht 1: kabels
    cablesIntro: 'Verbind nu de kabeltjes links van het scherm. Zorg dat de kleurtjes en maanden juist zijn gelinkt.',
    cablesWrong: 'Hmm, dat klopt nog niet helemaal. Probeer het nog eens!',
    cablesCorrect: 'Juist! Dat hebben jullie goed gedaan.',
    cables1: 'Ga nu naar de vogelhuisjes. Tel ze en onthoud ze goed!',
    cables2: 'Scan deze QR-code voor de weg naar de vogelhuisjes.',

    // Opdracht 2: vogelhuisjes tellen
    birdhousesIntro: 'Hoeveel vogelhuisjes hebben jullie geteld?',
    birdhousesTurn: 'Draai aan het nestje rechts van het scherm om het aantal te kiezen. Druk erop als jullie zeker zijn.',
    birdhousesWrong: 'Dat is niet het juiste aantal. Ga nog eens goed kijken!',
    birdhousesCorrect: 'Dat is juist!',
    birdhouses1: 'Beklim de heuvel, en doe vanaf daar een echte kievit na, door Kie-Wiet Kie-Wiet te roepen!',
    birdhouses2: 'Scan deze QR-code voor de weg naar de heuvel.',

    // Opdracht 3: bewegen
    hillDone: 'Wat een prachtige vogels zijn jullie!',

    // Boze Kevin: knoppen of kabels op het verkeerde moment
    angry1: 'Hé! Niet doen! Dat is nog niet de bedoeling.',
    angry2: 'Au! Blijf van mijn vogelhuisje af!',
    angry3: 'Wacht even! Het is nog niet aan jullie.',

    // Finale
    finale1: 'Het heeft gewerkt! Mijn vriendjes hebben me gevonden.',
    finale2: 'Dankjewel, speurders! Zonder jullie had ik ze nooit teruggevonden.',
    finale3: 'Nu kunnen we samen naar het zuiden vliegen.',
    finale4: 'Als dank krijgen jullie een veertje van mij. Kijk maar achteraan in mijn vogelhuisje!',
} as const;

export type KevinLineKey = keyof typeof kevinLines;

const kevinAudioByText = new Map<string, string>(
    (Object.entries(kevinLines) as [KevinLineKey, string][]).map(([key, text]) => [
        text,
        `/audio/kevin_voice/${key}.mp3?v=${__BUILD_ID__}`,
    ]),
);

export function getKevinAudioSrc(text: string): string | undefined {
    return kevinAudioByText.get(text);
}
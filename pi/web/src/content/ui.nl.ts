export const ui = {
    teamTaken: 'Deze avatar is al gekozen. Probeer een andere.',
    teamNotFound: 'Dit team is niet gevonden. Controleer je keuze en probeer opnieuw.',
    networkError: 'De verbinding is mislukt. Controleer de verbinding en probeer opnieuw.',
    genericApiError: 'Er ging iets mis. Probeer het opnieuw.',
    noTeamsAvailable: 'Alle teams zijn al gekozen.',
    creatingTeam: 'Team opslaan...',
    createTeamTitle: 'Maak je team',
    createTeamSuccess: 'Jullie team is gemaakt',
    loggingIn: 'Team controleren...',
    loginTitle: 'Kies jullie team',
    loginSuccess: 'Je team is gevonden. Welkom terug!',
    loginConfirm: 'Bevestig',
    loginBack: 'Terug',
    color: 'Kleur',
    animal: 'Dier',
    object: 'Voorwerp',
} as const;

export function teamApiErrorMessage(code: string): string {
    switch (code) {
        case 'team_taken':
            return ui.teamTaken;
        case 'team_not_found':
            return ui.teamNotFound;
        case 'network_error':
            return ui.networkError;
        default:
            return ui.genericApiError;
    }
}
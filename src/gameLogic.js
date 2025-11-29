
export const CHOICES = {
    SANCOCHO: 'Sancocho',
    AREPA: 'Arepa’e Huevo',
    BOLLO: 'Bollo'
};

export const RESULTS = {
    WIN: 'win',
    LOSE: 'lose',
    DRAW: 'draw'
};

export function getSystemChoice() {
    const choices = Object.values(CHOICES);
    const randomIndex = Math.floor(Math.random() * choices.length);
    return choices[randomIndex];
}

export function determineWinner(playerChoice, systemChoice) {
    if (playerChoice === systemChoice) {
        return RESULTS.DRAW;
    }

    if (
        (playerChoice === CHOICES.SANCOCHO && systemChoice === CHOICES.BOLLO) ||
        (playerChoice === CHOICES.AREPA && systemChoice === CHOICES.SANCOCHO) ||
        (playerChoice === CHOICES.BOLLO && systemChoice === CHOICES.AREPA)
    ) {
        return RESULTS.WIN;
    }

    return RESULTS.LOSE;
}

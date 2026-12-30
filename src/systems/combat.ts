
export function resolveDamage (attackRating: number, defenderHp: number): number {
    // returns the new hp of the attack, this needs to change a lot as it makes no sense.
    return defenderHp - attackRating // returns the new hp post attack
}

export function calcArmorClass (dex:number, proficiency:number, acBonus:number) {
    return 10 + dex + proficiency + acBonus;
} 

export function calcProficiencyBonus (level: number, aptitude: string){
try {
switch (aptitude) {
        case "untrained": return 0 
        case "trained": return 2 + level
        case "expert": return 4 + level
        case "master": return 6 + level
        case "legendary": return 8 + level
    }
} catch (error) {
    throw console.error(error);
}

}
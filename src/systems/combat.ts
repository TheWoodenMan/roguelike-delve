import { RNG } from "rot-js";
import { type Monster} from "./monster";
import { Player } from "./player";
import { FeedbackPanel, StatsPanel } from "./ui";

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
        throw console.error(Event);
    }
}

export interface attackOutcome {
    attacker: Player | Monster;
    defender: Player | Monster;
    hit: boolean;
    crit: boolean;
    damage: number;
    result: string;
}

export function resolveAttack (attacker: Monster | Player, defender: Monster | Player, attackType: AttackType ): attackOutcome {
    // accepts attacker/defender information, resolves damage.

    // first determine the attack rating from the attack type. 
    let attackRating = 0;
    let damageModifier = 0;
    if (attackType === 'melee') {
        attackRating = attacker.meleeAttack;
        damageModifier = attacker.stats.str;
    } else if (attackType === 'ranged') {
        attackRating = attacker.rangedAttack;
    }

    const ac = Math.floor(Number(defender.ac))
    
    const diceRoll = (Math.floor(RNG.getUniform() * 20) +1)
    let damage = 0;
    let result = ''
    let hit = false;
    let critHit = false;
    let critMiss = false;

    const attackRollResult = diceRoll + attackRating

    // resolve attack roll
    if (attackRollResult >= (ac + 10)) {
        // critical hit unless nat 1
        hit = true;
        critHit = true;
        if (diceRoll === 1) critHit = false;

    } else if (attackRollResult >= ac) {
        // normal hit unless nat 1 or 20
        hit = true;
        critHit = false;
        if (diceRoll === 1) hit = false;
        if (diceRoll === 20) critHit = true;

    } else if (attackRollResult <= (ac)) {
        // normal miss unless nat 1 or 20
        hit = false
        critMiss = false
        if (diceRoll === 1) critMiss = true;
        if (diceRoll === 20) hit = true;

    } else if (attackRollResult <= (ac - 10)) {
        // critical miss unless nat 20
        critMiss = true
        if (diceRoll === 20) critMiss = false;
    }

    // resolve results
    if (critHit) result = "hit"
    if (hit) result = "hit"
    if (!hit) result = "miss"
    if (critMiss) result = "miss"
    
    // resolve damage roll if hit 
    if (hit) {
        damage = resolveDamage(attacker.damage, ac, critHit)
        defender.hp -=damage; // resolves the damage (if any)
    }
    
    const attackOutcome = {
        attacker: attacker,
        defender: defender,
        hit: hit,
        crit: critHit,
        damage: damage,
        result: result
    }
    // return the attack outcome to the sender for handling

    return attackOutcome
}

export function resolveAttackUiMessage (outcome: attackOutcome):string {

        let resultMessage = ''
        if (outcome.hit && outcome.attacker.characterType === 'player') {
            resultMessage = `You ${outcome.result} the ${outcome.defender.name} for ${outcome.damage} damage!`
        } else if (!outcome.hit && outcome.attacker.characterType === 'player'){
            resultMessage = `You ${outcome.result} the ${outcome.defender.name}!`
        } else if (outcome.hit && outcome.attacker.characterType === 'monster'){
            resultMessage = `${outcome.attacker.name}] ${outcome.result}s you for ${outcome.damage} damage!`
        } else if (!outcome.hit && outcome.attacker.characterType === 'monster'){
            resultMessage = `${outcome.attacker.name}] ${outcome.result}es you.`
        } 
        return resultMessage;
}

export function resolveDamage (damageDice: string, defenderHp: number, crit: boolean): number {
    // accepts attacker/defender information, resolves damage vs hps and returns the damage number.

    let damage = 0
    const diceDecode = decodeDamageDice(damageDice)
    const diceAmount = diceDecode[0];
    const damageSize = diceDecode[1];

    const rngRoll = Math.floor(RNG.getUniform() * damageSize)
    const damageRoll = (diceAmount * (rngRoll + 1)) // rolls the damage + 1 to handle for 0 rolls
    if (crit) {damage = damageRoll * 2} else {damage = damageRoll}
    
    defenderHp -=damage; // resolves the damage
    return damage // returns the damage as a result
}

export function decodeDamageDice (damageDice: string): number[] {
    // accepts a string in the format xxxdxxx and returns the value before and after the "d" as a number

    const numberOfDice = /^\d+/gm // this regex matches all numbers before "d"
    const damageDiceAmount = /\d+$/gm // this regex matches all numbers after "d" up to 10
    const diceAmount = Number(damageDice.match(numberOfDice))
    const damageAmount = Number(damageDice.match(damageDiceAmount))
   
    return [diceAmount, damageAmount]
}

export type AttackType = "melee" | "ranged" | "spell"
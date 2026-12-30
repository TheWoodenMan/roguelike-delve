
export interface characterStats {
    // identifiers
    id: number;
    name: string;
    level: number;
    // character attributes

    class: string;
    traits: string[];
    // map variables
    tileX: number;
    tileY: number;
    // combat
    attack: number;
    hp: number;
    maxHp: number;
    initiative: number;
    perception: number;
    status: string;
    // stats
    stats: {
    str:number;
    dex:number;
    con:number;
    int:number;
    wis:number;
    cha:number;
    }
    // skills

    // proficiencies
    
    // feats
}
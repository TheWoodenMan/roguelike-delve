import type { characterStats, RecallKnowledge, Saves, Stats, Skill } from "./character";

export interface monsterStats extends characterStats {

    // identifiers
    _id: string;
    name: string;
    characterType: string;

    // game map
    tileX: number;
    tileY: number;
    rect: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;

    // combat
    hp: number;
    maxHp: number;
    damage: string;
    status: string;
    meleeAttack: number;
    rangedAttack: number;

    // character variables
    level: number;
    traits: string[];
    recallKnowledge: RecallKnowledge;
    perception: number;
    senses: string[] | [];
    languages: string[] | [];
    skills: Skill[];
    stats: Stats;
    items: string[];
    ac: number;
    saves: Saves;
    speed: number;
    feats: string[];
    description: string;
    textColor: number;
    backgroundColor: number;
}

export class Monster {

    // identifiers
    _id: string;
    name: string;
    characterType: string;

    // game map
    tileX: number;
    tileY: number;
    rect: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;

    // combat
    hp: number;
    maxHp: number;
    ac: number;
    damage: string;
    status: string;
    meleeAttack: number;
    rangedAttack: number;

    // character variables
    level: number;
    traits: string[];
    recallKnowledge: RecallKnowledge;
    perception: number;
    senses: string[] | [];
    languages: string[] | [];
    skills: Skill[];
    stats: Stats;
    items: string[];
    saves: Saves;
    speed: number;
    feats: string[];
    description: string;
    textColor: number;
    backgroundColor: number;

    constructor(monsterData: monsterStatBlock, x:number, y: number, rect: Phaser.GameObjects.Rectangle, text: Phaser.GameObjects.Text) {
   
    // identifiers
    this._id = monsterData._id;
    this.name = monsterData.name;
    this.characterType = "monster";
    
    // game map
    this.tileX = x;
    this.tileY = y;
    this.rect = rect;
    this.text = text;

    // character attributes

    this.level = Number(monsterData.level);
    this.traits = monsterData.traits;
    this.stats = {
        str: Number(monsterData.stats.str),
        dex: Number(monsterData.stats.dex),
        con: Number(monsterData.stats.con),
        int: Number(monsterData.stats.int),
        wis: Number(monsterData.stats.wis),
        cha: Number(monsterData.stats.cha)

    };

    this.skills = monsterData.skills;
    this.recallKnowledge = {
        dc: Number(monsterData.recallKnowledge),
        skill: monsterData.recallKnowledge.skill
    },
    this.items = monsterData.items;
    this.languages = monsterData.languages;
    this.senses = monsterData.senses;
    this.saves = {
        fort: Number(monsterData.saves.fort),
        ref: Number(monsterData.saves.ref),
        will: Number(monsterData.saves.will),    
    };
    this.description = monsterData.description,
    this.textColor = Number(monsterData.textColor);
    this.backgroundColor = Number(monsterData.backgroundColor);

    // combat
    this.hp = Number(monsterData.hp);
    this.maxHp = Number(monsterData.hp); 
    this.perception = Number(monsterData.perception);
    this.damage = "1d6";
    this.status = 'alive';
    this.ac = Number(monsterData.ac);
    this.hp = Number(monsterData.hp);
    this.maxHp = Number(monsterData.hp);
    this.speed = Number(monsterData.speed);
    this.feats = monsterData.feats;
    this.meleeAttack = this.stats.str + 2;
    this.rangedAttack = this.stats.dex + 2;
    }
}

export type monsterData =  monsterStatBlock[]

export interface monsterStatBlock {
        _id: string,
        name:string,
        level:string,
        traits: string[],
        recallKnowledge:{
            dc:string,
            skill:string
        },
        perception: string,
        senses:string[] | [],
        languages: string[] | [],
        skills: Skill[],
        stats:{
            str: string,
            dex: string,
            con: string,
            int: string,
            wis: string,
            cha: string,
        },
        items:string[] | [],
        ac: string,
        saves: StatblockSaves,
        hp: string,
        immunities?: string[] | [],
        resistances?: StatblockResistances,
        description:string,
        speed: string,
        feats: string[] | [],
        symbol: string,
        textColor: string,
        backgroundColor: string
}

    export interface StatblockSaves {
       fort:  string,
       ref:  string,
       will: string,
    }

    export interface StatblockResistances {
            cold?: string,
            electricity?: string,
            fire?: string,
            piercing?: string,
            slashing?: string,
    }

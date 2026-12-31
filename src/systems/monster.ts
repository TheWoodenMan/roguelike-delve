import type { RecallKnowledge, Saves, Stats, Skill } from "./character";
import { tileToCentrePixel, FONT_FAMILY, TILE_SIZE } from "../constants";
import { RNG } from "rot-js";
import monsters from '../archives/monsters.json'
import Phaser from "phaser";

// monster specific functions live in monster.ts

const monsterDatabase: Array<MonsterStatBlock> = [];

const loadMonsterTypes = ():void => {
        for (let m=0; m < monsters.length; m++) {
            let monster = parseMonsterType(monsters[m])
            monsterDatabase.push(monster)
        }
    }

loadMonsterTypes();

export const getMonsterByName = (name:string ): MonsterStatBlock => {

        const monster = monsterDatabase.find((m) => m.name === name.toLowerCase())
        const kobold = monsterDatabase.find((m) => m.name === 'kobold warrior')

        if (!kobold) throw new Error("Monster Database is missing the fallback monster: kobold warrior")

        return monster ?? kobold
    }

export const getMonsterByLevel = (level:number): MonsterStatBlock => {
       // grabs a random monster up to the level of the current depth

        const monsterSelection = []

        for (let f = 0; f < monsterDatabase.length; f++) {
            if (monsterDatabase[f].level <= level) {
                monsterSelection.push(monsterDatabase[f])
            }
        }
        const randomMonster = Math.floor(RNG.getUniform() *  monsterDatabase.length)
        const monster = monsterSelection[randomMonster]

        const kobold = getMonsterByName("kobold warrior")

        return monster || kobold
    }

export class Monster extends Phaser.GameObjects.Container {
    // this creates monsters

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
    senses: string[];
    languages: string[];
    skills: Skill[];
    stats: Stats;
    items: string[];
    saves: Saves;
    speed: number;
    feats: string[];
    description: string;
    textColor: number;
    backgroundColor: number;

    constructor(scene:Phaser.Scene, xTile:number, yTile: number, monsterData: MonsterStatBlock,) {

      super(scene, tileToCentrePixel(xTile), tileToCentrePixel(yTile))
   
    // identifiers
    this._id = "";
    this.name = monsterData.name;
    this.characterType = "monster";
    
    // game map
    this.tileX = xTile;
    this.tileY = yTile;
    this.textColor = monsterData.textColor;
    this.backgroundColor = Number(monsterData.backgroundColor);
    this.rect = new Phaser.GameObjects.Rectangle(scene, 0, 0, TILE_SIZE, TILE_SIZE, this.backgroundColor),
    this.text = new Phaser.GameObjects.Text(scene, 0, 0, 
                `${monsterData.symbol}`, {
                fontFamily: FONT_FAMILY,
                fontSize: '16px',
                color: Phaser.Display.Color.ValueToColor(this.textColor).rgba
                }).setOrigin(0.5);
    this.add([this.rect, this.text]); 
    scene.add.existing(this); 

    // character attributes

    this.level = monsterData.level;
    this.traits = monsterData.traits;
    this.stats = {
        str: monsterData.stats.str,
        dex: monsterData.stats.dex,
        con: monsterData.stats.con,
        int: monsterData.stats.int,
        wis: monsterData.stats.wis,
        cha: monsterData.stats.cha,
    };

    this.skills = monsterData.skills;
    this.recallKnowledge = {
        dc: monsterData.recallKnowledge.dc,
        skill: monsterData.recallKnowledge.skill
    },
    this.items = monsterData.items;
    this.languages = monsterData.languages;
    this.senses = monsterData.senses;
    this.saves = {
        fort: monsterData.saves.fort,
        ref: monsterData.saves.ref,
        will: monsterData.saves.will
    };
    this.description = monsterData.description,

    // combat
    this.hp = monsterData.hp;
    this.maxHp = monsterData.hp;
    this.perception = monsterData.perception;
    this.damage = "1d6";
    this.status = 'alive';
    this.ac = monsterData.ac;
    this.hp = monsterData.hp;
    this.maxHp = monsterData.hp;
    this.speed = monsterData.speed;
    this.feats = monsterData.feats;
    this.meleeAttack = this.stats.str + 2;
    this.rangedAttack = this.stats.dex + 2;
    }
}

export type rawMonsterData =  RawMonsterStatBlock[]
export type monsterData = MonsterStatBlock[]

export function parseMonsterType(raw: any): MonsterStatBlock {
    // this function parses raw data from a monster JSON and formats it suitably for use throughout the game.

        const parseRecallKnowledge = (raw: RawMonsterStatBlock['recallKnowledge']): RecallKnowledge => ({
            // helper functions to parse recall knowledge
            dc: Number(raw.dc),
            skill: raw.skill,
        })
        const parseStats = (raw: RawMonsterStatBlock['stats']): Stats => ({
            // helper functions to parse stats
            str: Number(raw.str),
            dex: Number(raw.dex),
            con: Number(raw.con),
            int: Number(raw.int),
            wis: Number(raw.wis),
            cha: Number(raw.cha),
        })
        const parseSkills = (raw: RawMonsterStatBlock['skills']): Skill[] => {
            // helper functions to parse skills
            const output: Skill[] = [];
            const input = raw;
            const APTITUDES = ["untrained", "trained", "expert", "master", "legendary"] as const;
            type Aptitude = typeof APTITUDES[number];

            function isAptitude(value: string): value is Aptitude {
                // this helper function brings type safety for Aptitude
                return (APTITUDES as readonly string[]).includes(value)
            }

            for (let s=0; s< input.length; s++){
                const raw = input[s].aptitude; 
                const apt: Aptitude = isAptitude(raw) ? raw : "untrained"
                
                const skill = {
                    name: input[s].name,
                    aptitude: apt,
                    bonus: Number(input[s].bonus),
                }
                output.push(skill)
            }
            return output;
        }
        const parseResistances = (raw?: rawStatblockResistances): StatblockResistances => (raw ? Object.fromEntries(Object.entries(raw).map(([type, amount]:[string, string])=>[type, Number(amount)])) : {})
            // this helper function iterates over an object with resistances (possibly empty), preservers the type and converts the number, or returns an empty object.
       
        const parseSaves = (raw: RawMonsterStatBlock['saves']): Saves => ({
            // helper functions to parse stats
            fort: Number(raw.fort),
            ref: Number(raw.ref),
            will: Number(raw.will)
        })

    return {
        ...raw,
        level: Number(raw.level),
        perception: Number(raw.perception),
        stats: parseStats(raw.stats),
        recallKnowledge: parseRecallKnowledge(raw.recallKnowledge),
        skills: parseSkills(raw.skills),
        saves: parseSaves(raw.saves),
        hp: Number(raw.hp),
        maxHp: Number(raw.hp),
        resistances: parseResistances(raw.resistances),
        weaknesses: parseResistances(raw.weaknesses),
        speed: Number(raw.speed),
        textColor: parseInt(raw.textColor, 16),
        backgroundColor: parseInt(raw.backgroundColor, 16)
    }
}

export interface RawMonsterStatBlock {
    // transfer only interface for the raw statblock.
        _id: string,
        name:string,
        level:string,
        traits: string[],
        recallKnowledge: {
            dc:string,
            skill:string
        },
        perception: string,
        senses:string[],
        languages: string[],
        skills: rawStatblockSkill[],
        stats:{
            str: string,
            dex: string,
            con: string,
            int: string,
            wis: string,
            cha: string,
        },
        items:string[],
        ac: string,
        saves: StatblockSaves,
        hp: string,
        immunities?: string[],
        resistances?: rawStatblockResistances,
        weaknesses?: rawStatblockResistances,
        description:string,
        speed: string,
        feats: string[],
        symbol: string,
        textColor: string,
        backgroundColor: string
}

// helper interfaces for the raw statblock

export interface rawStatblockSkill {
        name: string,
        aptitude: string,
        bonus: string
    }

export interface RawRecallKnowledge {
    dc: string,
    skill: string
    }

    export interface rawStatblockResistances {
            cold?: string,
            electricity?: string,
            fire?: string,
            piercing?: string,
            slashing?: string,
    }

export interface MonsterStatBlock {
    // working statblock for each monster
        _id: string,
        name:string,
        level: number,
        traits: string[],
        recallKnowledge: RecallKnowledge,
        perception: number,
        senses: string[]
        languages: string[],
        skills: Skill[],
        stats:{
            str: number,
            dex: number,
            con: number,
            int: number,
            wis: number,
            cha: number,
        },
        items:string[],
        ac: number,
        saves: StatblockSaves,
        hp: number,
        immunities: string[],
        resistances?: StatblockResistances,
        weaknessess?: StatblockResistances,
        description: string,
        speed: number,
        feats: string[],
        symbol: string,
        textColor: number,
        backgroundColor: number,
}

// helper interfaces for the working statblock
    export interface StatblockSaves {
       fort:  number,
       ref:  number,
       will: number,
    }

    export interface StatblockResistances {
            [key: string]: number;
    }

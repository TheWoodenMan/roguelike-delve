import type { CharacterType, characterStats, RecallKnowledge, Stats, Skill, Saves } from "./character";
import { PLAYER_SYMBOL, TILE_SIZE, COLORS, FONT_FAMILY, tileToCentrePixel, tileToTopLeftPixel } from "../constants";
import Phaser from "phaser";
import type { StatsPanel } from "./ui";

export interface playerStats extends Phaser.GameObjects.Container {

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
    attack: number;
    damage: string;
    status: string;

    // character variables
    level: number;
    traits: string[];
    recallKnowledge: RecallKnowledge;
    perception: number;
    senses: string[];
    languages: string[];
    skills: Skill[];
    stats: Stats;
    keyAbilityScore: string;
    items: string[];
    ac: number;
    saves: Saves;
    speed: number;
    feats: string[];
    description: string;
    meleeAttack: number;
    rangedAttack: number;
    textColor: string;
    backgroundColor: number;
    }

export class Player extends Phaser.GameObjects.Container {

    // identifiers
    _id: string;
    name: string;
    characterType: CharacterType;

    // game map
    tileX: number;
    tileY: number;
    rect: Phaser.GameObjects.Rectangle;

    // combat
    hp: number;
    maxHp: number;
    attack: number;
    damage: string;
    status: string;

    // character variables
    level: number;
    traits: string[];
    recallKnowledge: RecallKnowledge;
    perception: number;
    senses: string[];
    languages: string[];
    skills: Skill[];
    stats: Stats;
    keyAbilityScore: string;
    items: string[];
    ac: number;
    saves: Saves;
    speed: number;
    feats: string[];
    description: string;
    meleeAttack: number;
    rangedAttack: number;
    textColor: string;
    backgroundColor: number;
    text: Phaser.GameObjects.Text;

    constructor(scene: Phaser.Scene, xTile: number, yTile: number) {
            
    super(scene, tileToCentrePixel(xTile), tileToCentrePixel(yTile))

    // Identifiers
    this._id = "player",
    this.name = "player"
    this.characterType = "player",
    this.description = "John Pathfinder",

    // game map properties
    this.tileX = xTile,
    this.tileY = yTile,
    this.textColor = "0x00ff00",
    this.backgroundColor = 0x000000
    this.rect = new Phaser.GameObjects.Rectangle(scene, 0, 0, TILE_SIZE, TILE_SIZE, this.backgroundColor),
    this.text = new Phaser.GameObjects.Text(scene, 0, 0, 
                "@", {
                fontFamily: FONT_FAMILY,
                fontSize: '16px',
                color: Phaser.Display.Color.ValueToColor(this.textColor).rgba
                }).setOrigin(0.5);
    this.add([this.rect, this.text]); 
    scene.add.existing(this); 

    // combat mechanics
    this.hp = 22,
    this.maxHp = 22, 
    this.attack = 2,
    this.damage = "1d6"
    this.status = 'alive'

    // character stats
    this.level = 1,
    this.traits = ["human", "medium"],
    this.stats = {
            str: 3,
            dex: 2,
            con: 3,
            int: 0,
            wis: 0,
            cha: 1,
        }

    this.keyAbilityScore = "str"
    this.skills = [
        {
            name: "fighter",
            aptitude: "trained",
            bonus: 5
        },
    {
        name: "acrobatics",
        aptitude: "trained",
        bonus: 5

    },{
        name: "arcana",
        aptitude: "untrained",
        bonus: 0

    },{
        name: "athletics",
        aptitude: "trained",
        bonus: 6

    },{
        name: "crafting",
        aptitude: "untrained",
        bonus: 0

    },{
        name: "deception",
        aptitude: "untrained",
        bonus: 0

    },{
        name: "diplomacy",
        aptitude: "trained",
        bonus: 4

    },{
        name: "intimidation",
        aptitude: "trained",
        bonus: 4

    },{
        name: "lore: alcohol",
        aptitude: "trained",
        bonus: 3

    },{
        name: "medicine",
        aptitude: "untrained",
        bonus: 0
    },{
        name: "nature",
        aptitude: "untrained",
        bonus: 0
    },{
        name: "occultism",
        aptitude: "untrained",
        bonus: 0
    },{
        name: "performance",
        aptitude: "untrained",
        bonus: 0
    },{
        name: "religion",
        aptitude: "untrained",
        bonus: 0
    },{
        name: "society",
        aptitude: "trained",
        bonus: 3
    },{
        name: "stealth",
        aptitude: "untrained",
        bonus: 0
    },{
        name: "survival",
        aptitude: "untrained",
        bonus: 0
    },{
        name: "thievery",
        aptitude: "untrained",
        bonus: 0
    },{
        name: "unarmed",
        aptitude: "expert",
        bonus: 0
    },{
        name: "simple",
        aptitude: "expert",
        bonus: 0
    },{
        name: "martial",
        aptitude: "expert",
        bonus: 0
    },{
        name: "advanced",
        aptitude: "trained",
        bonus: 0
    } 
],
    this.recallKnowledge = {
            dc:20,
            skill:"society"
        },
    this.perception = 5,
    this.senses = [],
    this.languages = ["common"],
    this.items = ["longsword", "chainmail"],
    this.meleeAttack = 5 + this.stats.str,
    // Melee attack roll result = d20 roll + Strength modifier (or optionally Dexterity modifier for a finesse weapon) + proficiency bonus + other bonuses + penalties
    this.rangedAttack = 5 + this.stats.dex,
    //Ranged attack roll result = d20 roll + Dexterity modifier + proficiency bonus + other bonuses + penalties
    this.damage ="1d8",
    this.ac = 15,
    // Armor Class = 10 + Dexterity modifier (up to your armor's Dex Cap) + proficiency bonus + armor's item bonus to AC + other bonuses + penalties
    this.saves = {
            fort: 8,
            ref: 7,
            will: 3
        },
    this.hp = 22
    this.maxHp = 22, // ancestry hit points + class hit points + con modifier
    this.speed = 22,
    this.feats = ["toughness"]
}
}

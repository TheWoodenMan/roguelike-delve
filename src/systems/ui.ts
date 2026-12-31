import Phaser, { Scene } from "phaser";
import { TILE_SIZE, MAP_HEIGHT, MAP_WIDTH, tileToPixel, COLORS } from "../constants";
import type { playerStats } from "./player";


export class FeedbackPanel extends Phaser.GameObjects.Rectangle {
    // a class constructor for a feedback panel
    x: number;
    y: number;
    height: number;
    width: number;
    fillColor: number;
    feedbackScroller: string[];
    messageHistory: string[];
    updateMessageHistory: Function;
    updateScroller: Function;

    // a feedback panel with text which updates as messages are sent to the UI
    constructor(scene: Scene, x:number, y:number, h:number, w:number, fill:number) {

        super(scene, x, y, h, w, fill)

        this.scene = scene;
        this.x = TILE_SIZE / 2 || x;
        this.y = tileToPixel(MAP_HEIGHT) + TILE_SIZE * 3.5 || y;
        this.width = TILE_SIZE * 7 || w;
        this.height = tileToPixel(MAP_WIDTH) * 2 || h;
        this.fillColor = COLORS.dimWall || fill;
        this.feedbackScroller = [];
        this.messageHistory = [];
        this.updateMessageHistory = function (text: string):void {
        this.messageHistory.push(text)
        }

        this.updateScroller = function (text: string):void {
            this.feedbackScroller.push(text)
            if (this.feedbackScroller.length >=7) {
                
            }
        }
    }
}

export class StatsPanel extends Phaser.GameObjects.Rectangle {
    // a class constructor for a feedback panel
    x: number;
    y: number;
    height: number;
    width: number;
    fillColor: number;

    // player stats
    hp: number;
    maxHp: number;
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
    conditions: string[];
    weapon: string;
    armor: string;

    // helper functions
    updateHp: Function
    updateStats: Function

    // a feedback panel with text which updates as messages are sent to the UI
    constructor(scene: Scene, x:number, y:number, h:number, w:number, fill:number, player: playerStats) {

        super(scene, x, y, h, w, fill)

        // game map attributes
        this.scene = scene;
        this.x = tileToPixel(MAP_WIDTH) * 2 || x;
        this.y = TILE_SIZE * 3.5 || y;
        this.width = TILE_SIZE * 5 || w;
        this.height = tileToPixel(MAP_WIDTH) * 2 || h;
        this.fillColor = COLORS.dimWall || fill;

        // player stats
        this.hp = player.hp;
        this.maxHp = player.hp;

        this.str = player.stats.str
        this.dex = player.stats.dex
        this.con = player.stats.con
        this.int = player.stats.int
        this.wis = player.stats.wis
        this.cha = player.stats.cha

        this.weapon = "Longsword"
        this.armor = "Chain Mail"

        this.conditions = []

        // helper functions
        this.updateHp = function (hps: number):void {
        this.hp = hps;
        }

        this.updateStats = function (text: string, number: number):void {
            const stat = text

            switch (text) {
                case "str": this.str = this.str += number;
                break; 
                case "dex": this.str = this.dex += number;
                break; 
                case "con": this.str = this.con += number;
                break;  
                case "int": this.str = this.int += number;
                break;  
                case "wis": this.str = this.wis += number;
                break;  
                case "cha": this.str = this.cha += number;
                break;  
                }
            

        }
    }
}
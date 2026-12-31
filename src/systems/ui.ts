import Phaser, { Scene } from "phaser";
import { TILE_SIZE, MAP_HEIGHT, MAP_WIDTH, tileToCentrePixel, COLORS, tileToTopLeftPixel, FONT_FAMILY} from "../constants";
import type { playerStats } from "./player";

export class FeedbackPanel extends Phaser.GameObjects.Container{
    // a class constructor for a feedback panel
    x: number;
    y: number;
    height: number;
    width: number;
    fillColor: number;
    messageHistory: string[];
    rect: Phaser.GameObjects.Rectangle;
    updateMessageHistory: Function;
    updateScroller: Function;

    // a feedback panel with text which updates as messages are sent to the UI
    constructor(scene: Scene, x:number, y:number) {

        super(scene, x, y)

        this.scene = scene;
        this.x = x || TILE_SIZE / 2;
        this.y = y || tileToCentrePixel(MAP_HEIGHT) + TILE_SIZE * 3.5;
        this.width = TILE_SIZE * 7;
        this.height = tileToCentrePixel(MAP_WIDTH) * 2;
        this.fillColor = COLORS.dimWall;
        this.messageHistory = [];
        this.rect = new Phaser.GameObjects.Rectangle(
                    // generage the background panel
                    scene, 
                    0,  // x
                    0,  // y
                    TILE_SIZE * 7,  // w
                    tileToTopLeftPixel(MAP_WIDTH) * 2, //h
                    COLORS.dimWall)

        this.updateMessageHistory = function (text: string):void {
        this.messageHistory.push(text)
        console.log(`updatedhistory: ${text}`)
        this.updateScroller()
        }

        this.updateScroller = function ():void {
            const feedbackLimit = 5;
            const length = this.messageHistory.length
            const feedbackArray = this.messageHistory.slice((length - feedbackLimit) || 0, length)
            const outputArray:Phaser.GameObjects.Text[] = [];
            feedbackArray.map((m)=>{
                const i = Number(m)
                const y = TILE_SIZE * i;
                const text = new Phaser.GameObjects.Text (scene, 0, y, `${this.messageHistory[i]}`, {
                            fontFamily: FONT_FAMILY,
                            fontSize: '16px',
                            color: '#ffffff'
                        }).setDepth(3);
                        outputArray.push(text)
            })
            console.log(feedbackArray)
            this.add(outputArray)
            console.log(outputArray)
            scene.add.existing(this); 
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
        this.x = tileToCentrePixel(MAP_WIDTH) * 2 || x;
        this.y = TILE_SIZE * 3.5 || y;
        this.width = TILE_SIZE * 5 || w;
        this.height = tileToCentrePixel(MAP_WIDTH) * 2 || h;
        this.fillColor = COLORS.dimWall || fill;

        // player stats
        this.hp = player.hp || 0;
        this.maxHp = player.hp || 0;

        this.str = player.stats.str || 0;
        this.dex = player.stats.dex || 0;
        this.con = player.stats.con || 0;
        this.int = player.stats.int || 0;
        this.wis = player.stats.wis || 0;
        this.cha = player.stats.cha || 0;

        this.weapon = "Longsword"
        this.armor = "Chain Mail"

        this.conditions = []

        // helper functions
        this.updateHp = function (hps: number):void {
            // updates one stat if you pass it its string code and the relevant number +/- 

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
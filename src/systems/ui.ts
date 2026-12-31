import Phaser, { Scene } from "phaser";
import { TILE_SIZE, MAP_WIDTH, tileToCentrePixel, COLORS, tileToTopLeftPixel, FONT_FAMILY, MAP_HEIGHT } from "../constants";
import type { Player } from "./player";


export class FeedbackPanel extends Phaser.GameObjects.Container{
    // a class constructor for a feedback panel

    // game map variables
    x: number;
    y: number;
    fillColor: number;
    rect: Phaser.GameObjects.Rectangle;

    // internal state
    messageHistory: string[];
    textComponents: Phaser.GameObjects.Text[];
    createMessages: Function;
    updateMessageHistory: Function;
    updateScroller: Function;
    feedbackLimit: number;

    // a feedback panel with text which updates as messages are sent to the UI
    constructor(scene: Scene, x:number, y:number, fill: number) {

        super(scene, x, y)

        this.scene = scene;
        this.x = x === undefined ? TILE_SIZE / 2: x;
        this.y = y === undefined ? MAP_HEIGHT : y ;
        this.fillColor = fill === undefined ? COLORS.dimWall : fill;
        this.messageHistory = [];
        this.textComponents = [];
        this.feedbackLimit = 5;
        this.rect = new Phaser.GameObjects.Rectangle(
                    // generage the background panel
                    scene, 
                    0,  // x
                    0,  // y
                    TILE_SIZE * 7,  // w
                    tileToTopLeftPixel(MAP_WIDTH) * 2, //h
                    COLORS.dimWall)

        this.updateScroller = (): void => {
            // iterates over the text history, reading the message history to update each message in turn.
            const iterationLimit = (this.messageHistory.length < this.feedbackLimit ? this.messageHistory.length : this.feedbackLimit)
            console.log("iteration:", iterationLimit)
            // if the message history is less than the limit thats the limit, otherwise its the feedback limit.
            for (let m=0; m < iterationLimit; m++) {
                // iterate over the message history and update the textHistory from those messages
                this.textComponents[m].setText(this.messageHistory[m])
            }
        }

        this.createMessages = (): void => {
                    // counts to the feedback limit and creates a new text component, reading the message history each time.
                    for (let m=0; m < this.feedbackLimit; m++) {
                    const message = this.messageHistory[m] === undefined ? 'test' : this.messageHistory[m]
                    console.log(message)
                    const textComponent = new Phaser.GameObjects.Text (scene, 0, TILE_SIZE * m, message, {
                                                fontFamily: FONT_FAMILY,
                                                fontSize: '16px',
                                                color: '#ffffff'
                                        })
                    this.textComponents.unshift(textComponent)
                }
                console.log(this.textComponents)
                this.textComponents.map((_m, i)=> this.add([this.textComponents[i]]))
                };
        
        this.createMessages();

        this.updateMessageHistory = function (text: string):void {
        this.messageHistory.unshift(text) // adds a next text message to the start of the message history
        console.log(this.messageHistory)
        this.updateScroller()
        };

            scene.add.existing(this); 
        }
    }

export class StatsPanel extends Phaser.GameObjects.Container {
    // a class constructor for a feedback panel
    x: number;
    y: number;
    fillColor: number;

    // game map variables

    rect: Phaser.GameObjects.Rectangle
    hpBar: Phaser.GameObjects.Text
    statsBar1: Phaser.GameObjects.Text
    statsBar2: Phaser.GameObjects.Text
    statsBar3: Phaser.GameObjects.Text

    // player stats
    playerCopy: Player;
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
    constructor(scene: Scene, x:number, y:number, fill:number, player: Player) {

        super(scene, x, y)

        // game map attributes
        this.scene = scene;
        this.x = x === undefined ? x : tileToTopLeftPixel(MAP_WIDTH + 5);
        this.y = y === undefined ? y : 0 ;
        this.fillColor = fill === undefined ? fill: COLORS.dimWall ;

        // player stats
        this.playerCopy = player
        this.hp = 0;
        this.maxHp = 0;

        this.hp = player.hp
        this.maxHp = player.maxHp

        this.str = player.stats.str;
        this.dex = player.stats.dex;
        this.con = player.stats.con;
        this.int = player.stats.int;
        this.wis = player.stats.wis;
        this.cha = player.stats.cha;

        this.weapon = "Longsword"
        this.armor = "Chain Mail"

        this.conditions = []

        // initialise the UI

        this.rect = new Phaser.GameObjects.Rectangle(scene, 0, 0, TILE_SIZE * 10, TILE_SIZE * 10, COLORS.dimWall),
        this.statsBar1 = new Phaser.GameObjects.Text(scene, 0, 3 * TILE_SIZE, 
                        `Str: ${this.str.toString()} Int: ${this.int.toString()}`, {
                        fontFamily: FONT_FAMILY,
                        fontSize: '16px',
                        color: Phaser.Display.Color.ValueToColor(0xffffff).rgba
                        }).setOrigin(0.5);
         this.statsBar2 = new Phaser.GameObjects.Text(scene, 0, 5 * TILE_SIZE, 
                        `Dex: ${this.dex.toString()} Wis: ${this.wis.toString()}`, {
                        fontFamily: FONT_FAMILY,
                        fontSize: '16px',
                        color: Phaser.Display.Color.ValueToColor(0xffffff).rgba
                        }).setOrigin(0.5);
         this.statsBar3 = new Phaser.GameObjects.Text(scene, 0, 7 * TILE_SIZE, 
                        `Con: ${this.con.toString()} Cha: ${this.cha.toString()}`, {
                        fontFamily: FONT_FAMILY,
                        fontSize: '16px',
                        color: Phaser.Display.Color.ValueToColor(0xffffff).rgba
                        }).setOrigin(0.5);
        this.hpBar = new Phaser.GameObjects.Text(scene, 0, 1 * TILE_SIZE, 
                        `HP: ${this.hp.toString()} / ${this.maxHp.toString()}`, {
                        fontFamily: FONT_FAMILY,
                        fontSize: '16px',
                        color: Phaser.Display.Color.ValueToColor(0xffffff).rgba
                        }).setOrigin(0.5);
            this.add([this.statsBar1, this.statsBar2, this.statsBar3, this.hpBar]); 
            scene.add.existing(this); 

        // helper functions
        this.updateHp = function ():void {
            // updates one stat if you pass it its string code and the relevant number +/- 
            this.hp = this.playerCopy.hp
            this.maxHp = this.playerCopy.maxHp
            this.hpBar.setText(`HP: ${this.hp.toString()} / ${this.maxHp.toString()}`);
        }

        this.updateStats = function ():void {
            this.str = this.playerCopy.stats.str
            this.dex = this.playerCopy.stats.dex
            this.con = this.playerCopy.stats.con
            this.int = this.playerCopy.stats.int
            this.wis = this.playerCopy.stats.wis
            this.cha = this.playerCopy.stats.cha
            }
        }
    }
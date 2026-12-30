

export let currentDungeonLevel = 0;
export const maxDungeonLevel = 7;
export const exploredLevels = new Map()

export type StairDirection = 'UP' | 'DOWN';

export interface Furniture {
        _id: string;
        name: string;
        symbol: string;
        color: string;
}

export interface staircaseStats {
    id: number;
    tileX: number;
    tileY: number;
    direction: StairDirection;
    rect: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;
}

export class Staircase {
    id: number;
    tileX: number;
    tileY: number;
    direction: StairDirection;
    rect: Phaser.GameObjects.Rectangle;
    text: Phaser.GameObjects.Text;

    constructor(id: number, x: number, y:number, direction:StairDirection, rect: Phaser.GameObjects.Rectangle, text: Phaser.GameObjects.Text) {
    this.id = id,
    this.tileX = x,
    this.tileY = y,
    this.direction = direction;
    this.rect=rect
    this.text=text
    }
}


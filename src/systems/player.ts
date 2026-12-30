
export interface playerStats {
    id: number;
    type: string;
    tileX: number;
    tileY: number;
    rect: Phaser.GameObjects.Rectangle;
    hp: number;
    maxHp: number;
    attack: number;
    status: string;
}

export class Player {
    id: number;
    type: string;
    tileX: number;
    tileY: number;
    rect: Phaser.GameObjects.Rectangle;
    hp: number;
    maxHp: number;
    attack: number;
    status: string;

    constructor(id:number, x: number, y: number, rect: Phaser.GameObjects.Rectangle) {
    this.id = id,
    this.type = "player",
    this.tileX = x,
    this.tileY = y,
    this.rect = rect,
    this.hp = 10,
    this.maxHp = 10, 
    this.attack = 2,
    this.status = 'alive'
    }
}

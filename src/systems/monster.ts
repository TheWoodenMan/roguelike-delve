
export interface monsterStats {
    id:number;
    type: string;
    tileX: number;
    tileY: number;
    rect: Phaser.GameObjects.Rectangle;
    hp: number;
    maxHp: number;
    attack: number;
    status: string;
}

export class Monster {
    id: number;
    type: string;
    tileX: number;
    tileY: number;
    rect: Phaser.GameObjects.Rectangle;
    hp: number;
    maxHp: number;
    attack: number;
    status: string;

    constructor(id: number, x: number, y:number, rect: Phaser.GameObjects.Rectangle) {
    this.id = id,
    this.type = "monster",
    this.tileX = x,
    this.tileY = y,
    this.hp = 4,
    this.maxHp = 4, 
    this.attack = 1,
    this.status = 'alive',
    this.rect=rect
    }
}


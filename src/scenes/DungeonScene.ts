import Phaser from "phaser";
import { GameMap } from "../systems/map";
import { TILE_SIZE, COLORS, FOV_RADIUS, tileToPixel } from "../constants";
import { player, type playerStats } from "../systems/player";
import { Monster, type monsterStats } from "../systems/monster";
import { resolveDamage } from "../systems/combat";

export class DungeonScene extends Phaser.Scene {
    private map!: GameMap; // the ! tells the compiler this is defined in the create step
    private playerRect!: Phaser.GameObjects.Rectangle;  // we need to make the distinction between the player in state and the player rectangle
    private tileRects: Phaser.GameObjects.Rectangle[] = [];
    private status!: Phaser.GameObjects.Text;
    private endtext!: Phaser.GameObjects.Text;
    private monsterText!: Phaser.GameObjects.Text;
    private monsterArray: Array<Monster> = []
    
    constructor() {
        super('Dungeon');
    }
    
    create (): void {
        this.map = new GameMap(); // generate a new map
        this.monsterArray.length = 0
        player.hp = 10;
        this.renderMap();
        this.spawnPlayer();
        for (let w=0; w< 6 +1; w++) {
                this.spawnMonster();    
        }
        this.updateVisibility();
        this.setupInput();

        // Create the text UI
        this.status = this.add.text(tileToPixel(1), tileToPixel(28), `HP: ${player.hp.toString()} / ${player.maxHp.toString()}`, {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#ffffff'
        });
        this.monsterText = this.add.text(tileToPixel(20), tileToPixel(28), `Monsters: ${this.monsterArray.length}`, {
            fontFamily: 'monospace',
            fontSize: '16px',
            color: '#ffffff'
        });
        
    }

    private renderMap(): void {
        // render the wall and floor map tiles
        for (let y=0; y < this.map.height; y++) { 
            for (let x=0; x < this.map.width; x++) { 
               this.tileRects[y * this.map.width + x] = this.add.rectangle(
                    tileToPixel(x), 
                    tileToPixel(y),
                    TILE_SIZE,
                    TILE_SIZE,
                    COLORS.dimFloor
                );
            }
        }
    }

    private updateVisibility(): void {
        // render the map based on current and remembered player FOV

        // first check tiles for visibility changes by iterating over the map dimensions
        for (let y=0; y< this.map.height; y++) { 
            // update visibilty for tiles
            for (let x=0; x< this.map.width; x++) {

                const tileRect = this.tileRects[y * this.map.width + x]

                if (this.map.isVisibleTile(x, y)) { // marks the tile as currently visible
                        tileRect.setVisible(true);
                        tileRect.setFillStyle(this.map.isWall(x, y) ? COLORS.wall : COLORS.floor); 
                    } else if (this.map.isExplored(x, y)) { // marks the tile as explored
                        // render the memory of the tile
                        tileRect.setVisible(true);
                        tileRect.setFillStyle(this.map.isWall(x, y) ? COLORS.dimWall : COLORS.dimFloor)
                } else { // marks the tile as "never seen"
                        tileRect.setVisible(false) 
                    }
                }
            } 
        // then check monsters by iterating over the monster array looking at their rects
        for (let m=0; m< this.monsterArray.length; m++) {

            if (this.map.isVisibleMonster(m)) { // marks the monster as currently visible
                        this.monsterArray[m].rect.setVisible(true);
                        this.monsterArray[m].status === 'alive' || this.monsterArray[m].rect.setFillStyle(COLORS.monster)
                } else { // marks the tile as "never seen"
                        this.monsterArray[m].rect.setVisible(false) 
                    }
        }

};

    private spawnPlayer(): void {
        // create the player rectangle and remember it
    for (let y=0; y < this.map.height; y++){
        let floor = false;
            for (let x=0; x < this.map.width; x++) {
            if (this.map.tileAt(x , y) === 'FLOOR') {
            // first update the player state with the x/y co-ords
            player.tileX = x;
            player.tileY = y;

            // then use phaser to create the player rectangle
            this.playerRect = this.add.rectangle(tileToPixel(player.tileX), tileToPixel(player.tileY), TILE_SIZE, TILE_SIZE, COLORS.player) // pixels
            this.playerRect.setDepth(2)
            this.map.computeFOV(this.monsterArray, player.tileX, player.tileY, FOV_RADIUS) // tiles
            floor = true
            break;
        }
        }
        if (floor) break;
        }
    };

    private spawnMonster(): void {
        // create the monster rectangle in a valid tile and update monster state

            // generate a random, empty floor tile for the monster to spawn into 
            const spawnTile = this.map.randomFloorTile(this.monsterArray)
            const x = spawnTile.x
            const y = spawnTile.y

            // create a new monster and push to the monster array, handling state.
            const monsterId = this.monsterArray.length // generate the monster id as current length, may cause bugs in future replace with rng gen.
            
            const rect = this.add.rectangle(
                    tileToPixel(x), // pixels
                    tileToPixel(y), // pixels
                    TILE_SIZE,
                    TILE_SIZE,
                    COLORS.monster
            )
            const monster = new Monster (monsterId, x, y, rect)
            this.monsterArray.push(monster)

            // then use phaser to create the monster rectangle directly into the monsterRects array.

            this.monsterArray[monsterId].rect.setDepth(1)

            // update FOV
            this.map.computeFOV(this.monsterArray, player.tileX, player.tileY, FOV_RADIUS) // tiles
            this.updateVisibility()
        } 

    private setupInput(): void {
        // create keyboard event triggers for all direction keys
        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            if (event.key === 'ArrowUp') this.checkPlayerMove(0, -1); // tiles
            if (event.key === 'ArrowDown') this.checkPlayerMove(0, 1); // tiles
            if (event.key === 'ArrowLeft') this.checkPlayerMove(-1, 0); // tiles
            if (event.key === 'ArrowRight') this.checkPlayerMove(1, 0); // tiles
            if (event.key === '.') this.endTurn(); // tiles
            if (event.key === ' ') this.endTurn(); // tiles
        });   
    };

    private lockInput(): void {
        // lock the input except for the space key which starts a new game.
        this.input.keyboard?.removeAllListeners()
        this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
            if (event.key === '.') this.scene.restart(); // tiles
            if (event.key === ' ') this.scene.restart(); // tiles
        });   
    }
    
    private checkMove(mover: playerStats | monsterStats, dx: number, dy: number): boolean {  
        // checkMove only checks to see if a move is valid, returning a boolean on validity

        // set x and y co-ordinates for the destination tile
            const xTile = mover.tileX + dx
            const yTile = mover.tileY + dy

        // check for each type of object
            const wallCheck = this.map.isWall((xTile), (yTile)) // is the target tile a wall?
            const playerCheck = this.map.isPlayer((xTile), (yTile)) // is the target tile a player?
            const monsterCheck = this.map.isMonster(this.monsterArray, (xTile), (yTile)) // is the target tile a monster?
            const checkAlive = (dx:number, dy: number):boolean => {
                let alive = false;
                for (let m = 0; m < this.monsterArray.length; m++) {
                    if ((this.monsterArray[m].status === 'alive') && (this.monsterArray[m].tileX === dx) && (this.monsterArray[m].tileY === dy)) alive = true
                }
                return alive;
            }

            const monsterAlive = checkAlive(xTile, yTile)

                if (wallCheck || (monsterAlive && monsterCheck) || playerCheck) { // if the target tile is occupied, the move is impossible.
                    return false;
                } else { // otherwise the move is valid
                    return true;
                }} 

    private moveCharacter (character, dx:number, dy:number) {
        // Moves the character and should only be called after a validity check. 
              const rect = character.rect

                    // update the mover state
                        character.tileX += dx // tiles
                        character.tileY += dy // tiles
                    
                    // update the rectangle pixels from state
                        character.rect.setX(tileToPixel(character.tileX))
                        character.rect.setY(tileToPixel(character.tileY))

                    // moving a monster doesn't end the turn only players.     
    }

    private moveMonster(id: number, dx: number, dy: number): void {
        // Moves the monster and should only be called after a validity check. 

                    // update the mover state
                        this.monsterArray[id].tileX += dx // tiles
                        this.monsterArray[id].tileY += dy // tiles
                    
                    // update the rectangle pixels from state
                        this.monsterArray[id].rect.setX(tileToPixel(this.monsterArray[id].tileX))
                        this.monsterArray[id].rect.setY(tileToPixel(this.monsterArray[id].tileY))

        }

    private movePlayer(dx: number, dy: number): void {  
        //  Moves the player and should only be called after a validity check. 

                        // update the mover state
                            player.tileX += dx // tiles
                            player.tileY += dy // tiles
                        
                        // update the rectangle pixels from state
                            this.playerRect.setX(tileToPixel(player.tileX))
                            this.playerRect.setY(tileToPixel(player.tileY))

                        // end the turn
                            this.endTurn()
            }
        
    private checkPlayerMove(dx: number, dy:number):void {
        // Tries to move the player which results in nothing, a move or an attack as appropriate.

        // first define the co-ords of the target tile.
        const xTile = player.tileX + dx
        const yTile = player.tileY + dy

        if(this.checkMove(player, dx, dy)) {
            // if the move is valid, move the player.
            this.movePlayer(dx, dy)} else { // otherwise check for an attack.

                const monsterCheck = this.map.isMonster(this.monsterArray, (xTile), (yTile)) // is the target tile a monster?

                if (monsterCheck) {
                    for (let m=0; m < this.monsterArray.length; m++){
                        if ((this.monsterArray[m].tileX === xTile) && (this.monsterArray[m].tileY === yTile)) {
                            this.resolveAttack(player, this.monsterArray[m])
                        }
                    }

                }
                this.endTurn() // end the turn regardless 
            } 
        };

    private resolveAttack(attacker: monsterStats | playerStats, defender: monsterStats | playerStats ) {
        defender.hp = resolveDamage(attacker.attack, defender.hp)
        this.checkDeath()
    }

    private monsterAI(id: number) {

        // then calculate the tile difference between the player and monster for x and y 
        const xDiff = player.tileX - this.monsterArray[id].tileX
        const yDiff = player.tileY - this.monsterArray[id].tileY
        let movePossible = false
        
        let dx = 0;
        let dy = 0;

        // if the difference is 1 tile, try to attack.
            if (Math.abs(xDiff) + Math.abs(yDiff) === 1) {
                this.resolveAttack(this.monsterArray[id], player)
            }
            // if not, try to move the monster closer to the player along the longest axis first
                else if (Math.abs(xDiff) > Math.abs(yDiff)) {
                dx = Math.sign(xDiff);
                dy = 0;
                const monster = this.monsterArray[id]
                movePossible = this.checkMove(monster, dx, dy)
                if (movePossible) this.moveMonster(id, dx, dy)
                else {
                    dx=0
                    dy= Math.sign(yDiff)
                    movePossible = this.checkMove(this.monsterArray[id], dx, dy)
                    if (movePossible) this.moveMonster(id, dx, dy)
                }
                
            } else {
                dx = 0;   
                dy = Math.sign(yDiff);
                movePossible = this.checkMove(this.monsterArray[id], dx, dy)
                if (movePossible) this.moveMonster(id, dx, dy)
            }
    }

    private checkDeath():void {
        // check the death conditions for the player and all monsters and resolve them
        if (player.hp <= 0) {
            this.endtext = this.add.text(tileToPixel(10), tileToPixel(13), `YOU DIED`, {
            fontFamily: 'monospace',
            fontSize: '64px',
            color: '#ff0000'
        });
        this.lockInput();
        }

        // check the array for monsters <0 hp and flag them dead, then update the monster tracker
        let deadMonsters = 0
        for (let m = 0; m <this.monsterArray.length; m++) {
            if (this.monsterArray[m].hp <= 0) {
                this.monsterArray[m].status = 'dead'
                deadMonsters++
            }
        }
             this.monsterText.setText(`Monsters: ${this.monsterArray.length - deadMonsters}`)
    };
    
    private endTurn(): void {
        // handle turn end including all monster AI, moves, attacks and visibiltiy updates.

        // iterate over the monsterArray and execute monsterAI for each one in turn if alive
        for (let m = 0; m < this.monsterArray.length; m++ ) {
            if (this.monsterArray[m].status === 'alive') this.monsterAI(m);
        }

        // Update the HP text
        this.status.setText(`HP: ${player.hp.toString()} / ${player.maxHp.toString()}`);

        // check for monster/player death
        this.checkDeath();

        // resolve FOV/Visibility  before handing control back to the player
        this.map.computeFOV(this.monsterArray, player.tileX, player.tileY, FOV_RADIUS);
        this.updateVisibility()
    }

}

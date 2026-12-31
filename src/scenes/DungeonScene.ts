import Phaser from "phaser";
import { GameMap } from "../systems/map";
import { TILE_SIZE, COLORS, FOV_RADIUS, tileToPixel, FONT_FAMILY, MAP_HEIGHT, MAP_WIDTH, PLAYER_SYMBOL } from "../constants";
import { currentDungeonLevel, Staircase, type staircaseStats } from "../systems/dungeon"
import { resolveAttack } from "../systems/combat";
import { StatsPanel, FeedbackPanel } from "../systems/ui";

// types
import type { characterStats } from "../systems/character";
import { Player, type playerStats } from "../systems/player";
import { Monster, type monsterData, type monsterStats } from "../systems/monster";

// middleware
import { uid } from "uid";

export class DungeonScene extends Phaser.Scene {
    private map!: GameMap; // the ! tells the compiler this is defined in the create step
    private tileRects: Phaser.GameObjects.Rectangle[] = [];
    private status!: Phaser.GameObjects.Text;
    private endtext!: Phaser.GameObjects.Text;
    private feedbackText!: Phaser.GameObjects.Text;
    private monsterArray: Array<monsterStats> = [];
    private player!: Player;
    private staircaseArray: Array<Staircase> = [];
    private uiStatsBox?: StatsPanel;
    private uiFeedbackPanel?: FeedbackPanel
    
    constructor() {
        super('Dungeon');
           }
    
    create (): void {
        this.map = new GameMap(); // generate a new game map

        this.renderMap() // render it
        this.monsterArray.length = 0 // this might be redundant in a persistent dungeon, save to localStorage instead.

        this.uiFeedbackPanel = new FeedbackPanel(
            // generage the text feedback panel
            this, 
            TILE_SIZE / 2,  // x
            tileToPixel(MAP_HEIGHT) + TILE_SIZE * 3.5,  //y
            TILE_SIZE * 7,  // w
            tileToPixel(MAP_WIDTH) * 2, //h
            COLORS.dimWall)

        this.spawnPlayer();

        this.uiStatsBox = new StatsPanel(
            // generate the stats panel
            this,
            tileToPixel(MAP_WIDTH) * 2, // x
            TILE_SIZE * 3.5, // y
            TILE_SIZE * 5, // w
            tileToPixel(MAP_WIDTH) * 2, // h
            COLORS.dimWall,
            this.player
        )

        for (let w=0; w < 5 + currentDungeonLevel + (Math.floor(Math.random() * 5)); w++) {
                this.spawnMonster();    
        }
        this.updateVisibility();
        this.setupInput();

        // Create the text UI
        this.status = this.add.text(tileToPixel(0), tileToPixel(32), `HP: ${this.player.hp.toString()} / ${this.player.maxHp.toString()}`, {
            fontFamily: FONT_FAMILY,
            fontSize: '16px',
            color: '#ffffff'
        });

        this.feedbackText = this.add.text(tileToPixel(0), tileToPixel(30.5), `You've fallen down a shaft, welcome to the delve!`, {
            fontFamily: FONT_FAMILY,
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

    private renderFeedback () {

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
                        const background = this.monsterArray[m].backgroundColor.toString()
                        this.monsterArray[m].status === 'alive' || this.monsterArray[m].rect.setFillStyle(this.monsterArray[m].backgroundColor)
                        this.monsterArray[m].status === 'alive' || this.monsterArray[m].text.setFill(background);
                } else { // marks the tile as "never seen"
                        this.monsterArray[m].rect.setVisible(false) 
                    }
        }
                // then check stairs by iterating over the stair array looking at their rects
        for (let s=0; s< this.staircaseArray.length; s++) {

            if (this.map.isVisibleStairs(this.staircaseArray[s].id)) { // marks the stairs as currently visible
                        this.staircaseArray[s].rect.setVisible(true);
                        this.staircaseArray[s].rect.setFillStyle(0xffffff)
                } else { // marks the tile as "never seen"
                        this.staircaseArray[s].rect.setVisible(false) 
                    }
        }

};

    private spawnStairs (): void {
        // spawn staircases appropriate to the dungeon level, this runs once on map creation
        if (currentDungeonLevel === 0) {
            // if we're on the first dungeon level only spawn a staircase down
            const stairCoords = this.map.randomFloorTile(this.staircaseArray)

            // stair id is from the length a simple number
            const stairId = this.staircaseArray.length

            // grab the rest of the details from the furniture json
            const furnitureInfo = this.map.getFurniture("STAIRCASE_DOWN")
            console.log (furnitureInfo)

            // Rect and Text are initilized in pixels
            const stairRect = this.add.rectangle(tileToPixel(stairCoords.x), tileToPixel(stairCoords.y), TILE_SIZE, TILE_SIZE, )
            const stairText = this.add.text(stairCoords.x * TILE_SIZE, stairCoords.y * TILE_SIZE, `${furnitureInfo?.symbol}`, {
            fontFamily: FONT_FAMILY,
            fontSize: '16px',
            color: `${furnitureInfo?.color}`
        })
            // const stairContainer = this.add.container(200, 150, [stairRect, stairText]);
            // console.log (stairContainer)

            // create the stairs
            const stairs = new Staircase (stairId, stairCoords.x, stairCoords.y, "DOWN", stairRect, stairText)
            stairs.rect.setDepth(1)

            // add to the staircase array
            this.staircaseArray.push(stairs)

    }   
    }

    private spawnPlayer(): void {
    // this creates and defines the incarnation of the player on this map

        // first determine x and y co-ords for the player's arrival.

        let x = 0;
        let y = 0;

        if (currentDungeonLevel === 0) {
            // if we're on the first dungeon level pick a random tile
            const spawnTile = this.map.randomFloorTile(this.monsterArray)
                x = spawnTile.x
                y = spawnTile.y
        } else if (currentDungeonLevel > 0) {
            // Otherwise, hen the player arrives on the level - they only ever land on the staircase up.
            // this commits a hidden design decision - there will only ever be one staircase up on a given dungeon level.
            for (let s = 0; s < this.staircaseArray.length; s++) {
                if (this.staircaseArray[s].direction === "UP") {
                    x = this.staircaseArray[s].tileX
                    y = this.staircaseArray[s].tileY
                }

            }
        }

        // next determine the player rectangle from x and y
        const rect = this.add.rectangle(tileToPixel(x), tileToPixel(y), TILE_SIZE, TILE_SIZE, COLORS.playerBackground) // pixels

        rect.setDepth(2)
        this.map.computeFOV(this.monsterArray, this.staircaseArray, x, y, FOV_RADIUS)

        const text = this.add.text(x * TILE_SIZE, y * TILE_SIZE, 
            `${PLAYER_SYMBOL}`, {
            fontFamily: FONT_FAMILY,
            fontSize: '16px',
            color: `${COLORS.playerText}`
            });
            text.setDepth(3.5)
            console.log(text)


        // finally create the player using the parameters
        this.player = new Player (x , y, rect, text)
    };

    private spawnMonster(): void {
        // create the monster rectangle in a valid tile and update monster state

            // generate a random, empty floor tile for the monster to spawn into 
            const spawnTile = this.map.randomFloorTile(this.monsterArray)
            const x = spawnTile.x
            const y = spawnTile.y

            // create a new monster and push to the monster array, handling state.
            const monsterId = uid() // generate a unique uid as a string
            
            // grab a random monster type appropriate for the depth
            const monsterData = this.map.getMonsterByLevel(currentDungeonLevel)

            const tileColor = Number(monsterData.backgroundColor)

            const rect = this.add.rectangle(
                    tileToPixel(x), // pixels
                    tileToPixel(y), // pixels
                    TILE_SIZE,
                    TILE_SIZE,
                    tileColor
            )

            const symbol = this.add.text(x * TILE_SIZE, y * TILE_SIZE, 
            `${monsterData.symbol}`, {
            fontFamily: FONT_FAMILY,
            fontSize: '16px',
            color: `${monsterData.textColor}`
            });
            symbol.setDepth(2.5)
            console.log(symbol)

            const monster = new Monster (monsterData, x, y, rect, symbol)
            monster._id = monsterId
            monster.rect.setDepth(2)
            this.monsterArray.push(monster)

            // update FOV
            this.map.computeFOV(this.monsterArray, this.staircaseArray, this.player.tileX, this.player.tileY, FOV_RADIUS) // tiles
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
            const playerCheck = this.map.isPlayer(this.player, (xTile), (yTile)) // is the target tile a player?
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

    private moveCharacter (character: monsterStats|playerStats, dx:number, dy:number) {
        // Moves the character and should only be called after a validity check. 
            const rect = character.rect;
            const text = character.text;

                    // update the mover state
                        character.tileX += dx // tiles
                        character.tileY += dy // tiles
                    
                    // update the rectangle pixels from state
                        character.rect.setX(tileToPixel(character.tileX))
                        character.rect.setY(tileToPixel(character.tileY))
        

                    // moving a monster doesn't end the turn only players. 

            character.characterType === "player" && this.endTurn()
                    
    }
        
    private checkPlayerMove(dx: number, dy:number):void {
        // Tries to move the player which results in nothing, a move or an attack as appropriate.

        // first define the co-ords of the target tile.
        const xTile = this.player.tileX + dx
        const yTile = this.player.tileY + dy

        if(this.checkMove(this.player, dx, dy)) {
            // if the move is valid, move the player.
            this.moveCharacter(this.player, dx, dy)} else { // otherwise check for an attack.

                const monsterCheck = this.map.isMonster(this.monsterArray, (xTile), (yTile)) // is the target tile a monster?

                if (monsterCheck) {
                    for (let m=0; m < this.monsterArray.length; m++){
                        // try an attack.
                        if ((this.monsterArray[m].tileX === xTile) && (this.monsterArray[m].tileY === yTile)) {
                            this.tryAttack(this.player, this.monsterArray[m])
                        }
                    }

                }
                this.endTurn() // end the turn regardless 
            } 
        };

    private tryAttack(attacker: characterStats, defender: monsterStats | playerStats) {

        const attack = "melee"
        
        const attackResult = resolveAttack(attacker, defender, attack)
        let resultMessage
        if (attackResult.hit && attacker.characterType === 'player') {
            resultMessage = `You ${attackResult.result} the ${defender.name} for ${attackResult.damage} damage!`
        } else if (!attackResult.hit && attacker.characterType === 'player'){
            resultMessage = `You ${attackResult.result} the ${defender.name}!`
        }
        this.uiFeedbackPanel?.updateMessageHistory(resultMessage)
        this.checkDeath()
        return
    }

    private monsterAI(id: number) {

        // then calculate the tile difference between the player and monster for x and y 
        const xDiff = this.player.tileX - this.monsterArray[id].tileX
        const yDiff = this.player.tileY - this.monsterArray[id].tileY
        let movePossible = false
        
        let dx = 0;
        let dy = 0;

        const monster = this.monsterArray[id]

        // if the difference is 1 tile, try to attack.
            if (Math.abs(xDiff) + Math.abs(yDiff) === 1) {
                resolveAttack(this.monsterArray[id], this.player, "melee")
            }
            // if not, try to move the monster closer to the player along the longest axis first
                else if (Math.abs(xDiff) > Math.abs(yDiff)) {
                dx = Math.sign(xDiff);
                dy = 0;

                movePossible = this.checkMove(monster, dx, dy)
                if (movePossible) this.moveCharacter(monster, dx, dy)
                else {
                    dx=0
                    dy= Math.sign(yDiff)
                    movePossible = this.checkMove(this.monsterArray[id], dx, dy)
                    if (movePossible) this.moveCharacter(monster, dx, dy)
                }
                
            } else {
                dx = 0;   
                dy = Math.sign(yDiff);
                movePossible = this.checkMove(this.monsterArray[id], dx, dy)
                if (movePossible) this.moveCharacter(monster, dx, dy)
            }
    }

    private checkDeath():void {
        // check the death conditions for the player and all monsters and resolve them
        if (this.player.hp <= 0) {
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
    };
    
    private endTurn(): void {
        // handle turn end including all monster AI, moves, attacks and visibiltiy updates.

        // iterate over the monsterArray and execute monsterAI for each one in turn if alive
        for (let m = 0; m < this.monsterArray.length; m++ ) {
            if (this.monsterArray[m].status === 'alive') this.monsterAI(m);
        }

        // Update the HP text
        this.status.setText(`HP: ${this.player.hp.toString()} / ${this.player.maxHp.toString()}`);

        // check for monster/player death
        this.checkDeath();

        // resolve FOV/Visibility  before handing control back to the player
        this.map.computeFOV(this.monsterArray, this.staircaseArray, this.player.tileX, this.player.tileY, FOV_RADIUS);
        this.updateVisibility()
    }

}

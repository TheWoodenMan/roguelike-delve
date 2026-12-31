import { MAP_WIDTH, MAP_HEIGHT} from '../constants';
import { FOV, RNG, Map as RotMap } from 'rot-js';
import { type monsterStats } from './monster';
import type { staircaseStats } from './dungeon';
import type { playerStats } from './player';
import furniture from '../archives/furniture.json'
import monsters from '../archives/monsters.json'


export type Tile = 'WALL' | 'FLOOR';

export class GameMap {
    readonly width = MAP_WIDTH;
    readonly height = MAP_HEIGHT;
    private tiles: Tile[] = [];

    private visibleTiles: Set<number> = new Set();
    private exploredTiles: Set<number> = new Set();

    private visibleStairs: Set<number> = new Set();
    private exploredStairs: Set<number> = new Set();

    private visibleMonsters: Set<number> = new Set();

    constructor() {
        const rotMap = new RotMap.Digger(this.width, this.height);
        rotMap.create((x, y, contents)=> {
            this.tiles[y * this.width + x] = contents === 1 ? 'WALL' : 'FLOOR' // tiles
        });
        
    }

    tileAt (x: number, y: number): Tile { // tiles
        // return the value in the 1D array at x, y tiles which is either 'WALL' or 'FLOOR'

            return this.tiles[y * this.width + x]; // tiles
        }

    isWall (x:number, y:number): boolean { // tiles
        // checks the tiles 1D array for the 'WALL' string at the co-ords given in tiles returning a boolean

        if (!this.inBounds(x, y)) {
             return true
        } else {
             return (this.tileAt(x, y) === 'WALL') // tiles     
        }
    }

    isMonster (array:monsterStats[] ,x:number, y:number): boolean { // tiles
        // checks all monsters in the monsterArray array for the co-ords given returning a boolean

        let monsterFound = false;

        if (!this.inBounds(x, y)) {
        // first make sure the co-ords are in bounds
             monsterFound = false;
        } else {
        // then iterate and check vs all monster co-ords
            for (let m=0; m < array.length; m++) { 
                const monster = array[m]
                if ((array[m].status === 'alive') && (x === monster.tileX) && (y === monster.tileY)) monsterFound = true
            }
        }
        return monsterFound  
    }

    isStaircase (array:staircaseStats[] ,x:number, y:number): boolean { // tiles
        // checks all monsters in the monsterArray array for the co-ords given returning a boolean

        let staircaseFound = false;

        if (!this.inBounds(x, y)) {
        // first make sure the co-ords are in bounds
             staircaseFound = false;
        } else {
        // then iterate and check vs all monster co-ords
            for (let s=0; s < array.length; s++) { 
                const staircase = array[s]
                if ((x === staircase.tileX) && (y === staircase.tileY)) staircaseFound = true
            }
        }
        return staircaseFound  
    }

    isPlayer (player: playerStats, x:number, y:number): boolean { // tiles
        // checks the co-ords given vs the player co-ords given returning a boolean

        let playerFound = false;
        if (!this.inBounds(x, y)) {
             playerFound = false;
        } else {
             playerFound = ((x === player.tileX) && (y === player.tileY))
        }
        return playerFound
    }

    getFurniture (name:string ) {
       
        const furnitureData = furniture
        for (let f = 0; f < furnitureData.length; f++) {
            if (furnitureData[f]._id === name) {
                return furnitureData[f]
            }
        }
    }

    getMonsterByName (name:string ) {
       
        const monsterData = monsters
        console.log(monsterData)
        for (let f = 0; f < monsterData.length; f++) {
            if (monsterData[f].name === name.toLowerCase()) {
                return monsterData[f]
            }
        }
    }


    getMonsterByLevel (level:number) {
       // grabs a random monster up to the level of the current depth -2
        const monsterData = monsters

        const monsterSelection = []

        for (let f = 0; f < monsterData.length; f++) {
            if (Number(monsterData[f].level) <= level) {
                monsterSelection.push(monsterData[f])
                console.log(monsterData[f])
            }
        }

        const monsterNumber = Math.floor(RNG.getUniform() *  monsterData.length)
        console.log (monsterNumber)
        const monster = monsterData[monsterNumber]

        console.log(monsterData, monsterSelection, monsterNumber, monster)
        return monster
    }

    computeFOV (monsterArray:monsterStats[], staircaseArray:staircaseStats[], px: number, py: number, radius: number): void {
        // accepts the x and y co-ords of the player and tile radius

        this.visibleTiles.clear();
        this.visibleMonsters.clear();
        this.visibleStairs.clear();

        const fov = new FOV.PreciseShadowcasting((x, y) => {
            return this.inBounds(x, y) && !this.isWall(x, y);
        });

        fov.compute(px, py, radius, (x, y, _r, visibility) => {
            // accepts player co-ords and adds the tile to a set for visible/explored tiles and monsters

            if (visibility > 0) {
                    this.visibleTiles.add (y * this.width + x) // if a tile is visible, its position in the 1D array is added to the visibleTiles set
                    this.exploredTiles.add (y * this.width + x) // it is also addded to the exploredTiles set
                    
                if ((this.isMonster(monsterArray, x, y)) && monsterArray.length) {
                    for (let m=0; m < monsterArray.length; m++){ // iterate over the monsterArray and add visible monsters to their array
                        if ((monsterArray[m].tileX === x) && (monsterArray[m].tileY === y)) {
                            this.visibleMonsters.add(m)
                        }
                    }
                }
                if ((this.isStaircase(staircaseArray, x, y)) && staircaseArray.length) {
                    for (let s=0; s < staircaseArray.length; s++){ // iterate over the monsterArray and add visible monsters to their array
                        if ((staircaseArray[s].tileX === x) && (staircaseArray[s].tileY === y)) {
                            this.visibleStairs.add(s)
                        }
                    }
                }
            }
        })
    }

    inBounds(x: number, y: number): boolean {
        // check if the x and y tile co-ords are in bounds and return true or false

       return !(x <0 || x >= this.width || y<0 || y >= this.height)
    }
    isVisibleTile(x:number, y: number): boolean {
        // check the 1D array to see if the x and y tile co-ords are visible and return true or false

        return this.visibleTiles.has(y * this.width + x) 
    }
     isVisibleMonster(id: number): boolean {
        // check if the monster is visible by id and return true or false

        return this.visibleMonsters.has(id) 
    }

    isVisibleStairs(id:number, ) {
        return this.visibleStairs.has(id) 
    }

    isExplored(x:number, y:number): boolean {
        // check if the x and y tile co-ords are explored and return true or false

        return this.exploredTiles.has(y * this.width + x)
    }

    randomFloorTile(array:monsterStats[]|staircaseStats[]): {x: number, y: number} {
        // generates random, valid, empty floor tile co-ordinates and returns them as an object with x/y keys

        let seekingTile = true;
        let attempts = 0;
        let maxAttempts = MAP_HEIGHT * MAP_WIDTH 
        
        let tileOutput = {
            x: 0,
            y: 0
        }

        while (seekingTile && (attempts < maxAttempts)) {
            const checkX = Math.floor(RNG.getUniform() * MAP_WIDTH)
            const checkY = Math.floor(RNG.getUniform() * MAP_HEIGHT)

            let visibleTile = false;
            let wallTile = false;
            let playerTile = false;
            let monsterTile = false;

            // check if wall is visible
            if (this.isVisibleTile(checkX, checkY)) visibleTile = true;

            // check if wall tile, includes bounds check
            if (this.isWall(checkX, checkY)) wallTile = true;

            // check vs all monster tiles
            for (let m=0; m < array.length; m++) { 
                const monster = array[m]
                if ((checkX === monster.tileX) && (checkY === monster.tileY)) monsterTile = true
            }
            
            // keep looking if the tile contains any of these 
            if (visibleTile || wallTile || playerTile || monsterTile) {
                seekingTile = true;
                attempts++
                continue

            } else {
                seekingTile = false
                tileOutput.x = checkX
                tileOutput.y = checkY
                break
            }
        }
                return tileOutput
    }

} 
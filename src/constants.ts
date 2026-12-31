export const TILE_SIZE = 16; // pixels
export const MAP_WIDTH = 40; // tiles
export const MAP_HEIGHT = 30; // tiles 
export const FOV_RADIUS = 8; // tiles
export const FONT_FAMILY = 'monospace'
export const COLORS = {
    wall: 0x555577,
    dimWall:0x404059,
    floor: 0x1a1a2e,
    dimFloor:0x08080d,
    playerText: 0xffffff,
    playerBackground: 0xffffff
};
export const PLAYER_SYMBOL = "@";
export const tileToPixel = (n: number): number => (n * TILE_SIZE + TILE_SIZE / 2);
export const pixelToTile = (n: number): number => Math.floor((n - TILE_SIZE / 2) / TILE_SIZE);
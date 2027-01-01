# roguelike-delve
A more intermediate project with some more difficult features

**Link to project:** https://basic-roguelike.netlify.app/

This project aims to start the core mechanics and features that a modern roguelike might have.

The App is initialised with Vite and built in TypeScript, using Phaser to render the game and rot.js as a toolkit for common roguelike mechanics.

The project was scaffolded by a previous tech demo and builds on that progress.
https://github.com/TheWoodenMan/roguelike-scaffold-demo

# How It's Made:

![Vite](./src/assets/vite.webp)<p>Vite</p>

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white) <p>Typescript</p>

<img src="./src/assets/phaser-logo.webp" alt="Phaser" style="display: inline-block; width=32; height:auto;"> <p>Phaser</p> https://phaser.io/phaser4

<img src="./src/assets/github-light.webp" alt="Rot.js" style="display: inline-block; width=32; height:auto;" ><p>Rot.js</p> https://github.com/ondras/rot.js/

# Features

- All the previous feature from https://github.com/TheWoodenMan/roguelike-scaffold-demo

- JSON archives to index and pull data from,

- JSON parsing for type safety and data integrity.

- Monster stat blocks - laying the foundation for more complex features later.

- Character sheet mechanics - hidden for now, but can enable character creation in future.

- Live message scroller to give players feedback.

- Full combat system with attack and damage rolls

- More interesting monsters, with different symbols, colours, names and stats.

- Helper functions to pull monsters out of the db specifically or randomly.

## Lessons Learned:

Typesafety continues to be the biggest headache, but its worth struggling with to get a more stable app.

I wrestled with parsing from JSON for hours before adding a parser to handle the data at the point it enters the game.
This mimics other projects I've done where API calls had to be sanitised before use. 

Phaser has a few quirks and it's frustrating when you're "flying blind" because nothing on the app is rendering. 
For one of my big refactors that lasted hours, (unifying monster rectangles in a container with a symbol)
I had to update multiple different sections of the app simultaneously just to get it to line up. The more I work with Phaser though, the more I think I will be able to pull in some pretty cool effects even for a simple roguelike.  
It's always a pleasure to delete huge sections of code because Phaser handles a feature innately and neatly.

Phaser visibility was problematic, creating objects in Phaser wasn't enough, they need to be "mounted" using scene.add() as well, its quite similar to DOM handling and I need to remember that - after all, it's still javascript running in the browser here and I have those options available. 

## Future Updates

This is more of a dynamic to-do list for myself so i don't forget:

- A dynamic refactor of monster handling is needed, moving from an Array to a Set and indexing using uid. 
The groundwork is done, it's just a big change and will break everything so I've been putting it off.

- More developed inventory system with getting, dropping, checking inventory and using items.

- Item and corpse generation on monster death, treasure and chests.

- Levels, stairs are in the game but don't do anything yet.

- Character creation with a few simple classes and ability to modify stats before creation. 

## Known bugs

- background colour from JSON still resolves to Nan occasionally, despite adding in type safety.

## Footnote and Credits

This game uses stats from Archives of Nethys: https://2e.aonprd.com/ a fantastic site for Pathfinder 2e info

It uses stats, ideas, features and mechanics from Paizo: https://paizo.com/ Pathfinder 2e.

As such it subject to the ORC licence. https://paizo.com/orclicense

The program is scratch built / hands on keys but I used Google/MDN/MistralAI/stackoverflow to unblock myself when needed. 

## Middleware

uid  https://www.npmjs.com/package/uid
Used for unique, random id generation. It's a little old, but simple and incredibly stable.

### `npm install`

Initialises the project.

### `npm run dev`

Starts it and hosts at http://localhost:5173

# ORC Licence 

## ORC Notice
	This product is licensed under the ORC License located at the Library of Congress at TX 9-307-067 and available online at various locations including [possible domain names may be inserted] and others. All warranties are disclaimed as set forth therein.
## Attribution
    This product is based on the following Licensed Material:
    Pathfinder 2e remaster, Monster Core, Paizo Inc. https://store.paizo.com/pathfinder-monster-core/
    Pathfinder 2e remaster, Player Core, Paizo Inc. https://store.paizo.com/pathfinder-player-core
    Pathfinder 2e remaster, GM Core, Paizo Inc. 2026. https://store.paizo.com/pathfinder-gm-core/

    If you use my Licensed Material in your own published works, please credit us as follows:
    [Title of This Work], [Copyright Notice], [Your Author Credit Information].

## Reserved Material	
    Reserved Material elements in this product include, but may not be limited to: Nothing yet.
## Expressly Designated Licensed Material	
    The following elements are owned by the Licensor and would otherwise constitute Reserved Material and are hereby designated as Licensed Material: 


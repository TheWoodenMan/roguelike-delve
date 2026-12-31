
export interface characterStats {
        _id: string,
        name:string,
        level:number,
        characterType: string,
        traits: string[],
        recallKnowledge:{
            dc:number,
            skill:string
        },
        perception: number,
        senses:string[]|[],
        languages: string[]|[],
        skills: Skill[],
        stats:{
            str: number,
            dex: number,
            con: number,
            int: number,
            wis: number,
            cha: number,
        },
        items:string[],
        damage: string,
        ac:number,
        saves: Saves,
        hp: number,
        speed: number,
        feats: string[],
        description:string,
        meleeAttack: number,
        rangedAttack: number,
        textColor: number,
        backgroundColor: number,
    }

    export type RecallKnowledge = {
        dc: number,
        skill: string
    }

    export type Stats = {
            str: number,
            dex: number,
            con: number,
            int: number,
            wis: number,
            cha: number,
    }

    export type Aptitude = "untrained" | "trained" | "expert" | "master" | "legendary"
    export type CharacterType= "player" | "monster"
            
    export interface Skill {
            name: string,
            aptitude: Aptitude,
            bonus: number
        }

    export interface Saves {
       fort: number,
       ref: number,
       will:number
    }
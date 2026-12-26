import { TowerMemory } from "types";

export default class RoomParser {
  private readonly room: Room;

  public constructor(room: Room) {
    this.room = room;
  }

  public loop(): void {
    if (!this.room.memory.spawns || Game.time % 100 === 0) {
      this.findSpawns();
    }
    if (!this.room.memory.lairs || Game.time % 500 === 0) {
      this.findKeeperLairs();
    }
    if (!this.room.memory.towers || Game.time % 100 === 0) {
      this.findTowers();
    }
    if (this.room.memory.extentionCount === undefined || Game.time % 10 === 0) {
      this.room.memory.extentionCount = this.room.find(FIND_MY_STRUCTURES, {
        filter: structure => structure.structureType === STRUCTURE_EXTENSION
      }).length;
    }
  }

  private findSpawns(): void {
    const spawns = this.room.find(FIND_MY_STRUCTURES, {
      filter: structure => structure.structureType === STRUCTURE_SPAWN
    });

    // remember to rewrite stale spawns removal when spawn memory actually contains anything
    this.room.memory.spawns = {};
    spawns.forEach(spawn => {
      this.room.memory.spawns[spawn.name] = {};
    });
  }

  private findKeeperLairs(): void {
    const lairs = this.room.find(FIND_STRUCTURES, {
      filter: structure => structure.structureType === STRUCTURE_KEEPER_LAIR
    });

    this.room.memory.lairs = lairs.map(lair => ({
      id: lair.id,
      pos: lair.pos
    }));
  }

  private findTowers(): void {
    if (!this.room.memory.towers) {
      this.room.memory.towers = {};
    }

    const newTowers: { [id: string]: TowerMemory } = {};
    for (const tower of this.room.find(FIND_MY_STRUCTURES, {
      filter: structure => structure.structureType === STRUCTURE_TOWER
    })) {
      if (this.room.memory.towers[tower.id]) {
        newTowers[tower.id] = this.room.memory.towers[tower.id];
      } else {
        newTowers[tower.id] = {
          id: tower.id
        };
      }
    }
    this.room.memory.towers = newTowers;
  }
}

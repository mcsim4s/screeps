import { TowerMemory } from "types";

export default class RoomParser {
  private readonly room: Room;

  public constructor(room: Room) {
    this.room = room;
  }

  public loop(): void {
    if (!this.room.memory.lairs || Game.time % 500 === 0) {
      this.findKeeperLairs();
    }
    if (!this.room.memory.towers || Game.time % 100 === 0) {
      this.findTowers();
    }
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

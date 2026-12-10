import type { KeeperLairMemory, SafeSourceMemory } from "./types";
import { minBy, neighbours } from "./utils";

export default class RoomParser {
  private readonly room: Room;

  public constructor(room: Room) {
    this.room = room;
  }

  public loop(): void {
    this.room.memory.emergency = this.isEmergency();
    if (!this.room.memory.spawns || Game.time % 100 === 0) {
      this.findSpawns();
    }
    if (!this.room.memory.lairs || Game.time % 500 === 0) {
      this.findKeeperLairs();
    }
    if (!this.room.memory.safeSources || Game.time % 500 === 0) {
      this.findEnergySources();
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

  private findEnergySources(): void {
    this.room.memory.safeSources = this.room
      .find(FIND_SOURCES, {
        filter: source => !this.findLairNearby(source)
      })
      .map((source): SafeSourceMemory => {
        const freeSpots = this.lookForFreeSpotsAround(source.pos);
        return {
          id: source.id,
          pos: source.pos,
          freeSpots,
          storageSpot: this.findStorageSpot(freeSpots)
        };
      });
  }

  private findStorageSpot(freeSpots: RoomPosition[]): RoomPosition {
    const spawn = this.room.find(FIND_MY_SPAWNS)[0];
    const terrain = Game.map.getRoomTerrain(spawn.room.name);
    const allNeighbours = freeSpots
      .flatMap(spot => neighbours(spot))
      .filter(candidate => candidate.roomName === spawn.room.name)
      .filter(candidate => terrain.get(candidate.x, candidate.y) !== TERRAIN_MASK_WALL)
      .filter(candidate => !freeSpots.find(p => p.x === candidate.x && p.y === candidate.y));

    const closest = minBy(allNeighbours, n => {
      const path = PathFinder.search(spawn.pos, n);
      return path.incomplete ? Infinity : path.cost;
    });
    return closest as RoomPosition;
  }

  private findLairNearby(source: Source): KeeperLairMemory | undefined {
    const lairs = this.room.memory.lairs ?? [];
    return lairs.find(lair => {
      const lairPosition = new RoomPosition(lair.pos.x, lair.pos.y, lair.pos.roomName);
      const path = PathFinder.search(source.pos, { pos: lairPosition, range: 1 }).path;
      return path.length < 10;
    });
  }

  private lookForFreeSpotsAround(sourcePosition: RoomPosition): RoomPosition[] {
    return neighbours(sourcePosition).filter(
      position =>
        Game.map.getRoomTerrain(position.roomName).get(position.x, position.y) !== TERRAIN_MASK_WALL &&
        position.roomName === sourcePosition.roomName
    );
  }

  private findTowers(): void {
    if (!this.room.memory.towers) {
      this.room.memory.towers = {};
    }

    const towers = this.room.memory.towers;
    for (const tower of this.room.find(FIND_MY_STRUCTURES, {
      filter: structure => structure.structureType === STRUCTURE_TOWER
    })) {
      towers[tower.id] = {
        id: tower.id,
        pos: tower.pos
      };
    }
  }

  private isEmergency() {
    return this.allHarvestersAreDead() || this.room.controller.ticksToDowngrade < 300;
  }

  private allHarvestersAreDead(): boolean {
    const roomCreeps = Object.values(Game.creeps).filter(c => c.room.name === this.room.name);

    return !roomCreeps.some(c => c.memory.role === "harvester"); // || !roomCreeps.some(c => c.memory.role === "hauler");
  }
}

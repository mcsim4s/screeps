import type { KeeperLairMemory, SafeSourceMemory } from "./types";

export default class RoomParser {
  private readonly room: Room;

  public constructor(room: Room) {
    this.room = room;
  }

  public loop(): void {
    this.room.memory.emergency = this.isEmergency();
    if (!this.room.memory.creeps) {
      this.room.memory.creeps = {};
    }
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
    const spawns = this.room.find(FIND_MY_STRUCTURES, {
      filter: structure => structure.structureType === STRUCTURE_SPAWN
    });
    if (spawns.length === 0) return;
    const spawn = spawns[0];
    this.room.memory.safeSources = this.room
      .find(FIND_SOURCES, {
        filter: source => !this.findLairNearby(source)
      })
      .map((source): SafeSourceMemory => ({
        id: source.id,
        pos: source.pos,
        freeSpots: this.lookForFreeSpotsAround(source.pos),
        path: PathFinder.search(
          spawn.pos,
          { pos: source.pos, range: 1 },
          {
            plainCost: 2,
            swampCost: 10,
            roomCallback(roomName) {
              const room = Game.rooms[roomName];
              if (!room) {
                return false;
              }

              const costs = new PathFinder.CostMatrix();
              room.find(FIND_STRUCTURES).forEach(structure => {
                if (structure.structureType === STRUCTURE_ROAD) {
                  costs.set(structure.pos.x, structure.pos.y, 1);
                }
                if (
                  structure.structureType === STRUCTURE_EXTENSION ||
                  structure.structureType === STRUCTURE_WALL ||
                  structure.structureType === STRUCTURE_TOWER
                ) {
                  costs.set(structure.pos.x, structure.pos.y, 255);
                }
              });
              return costs;
            }
          }
        )
      }));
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
    const positions: RoomPosition[] = [
      new RoomPosition(sourcePosition.x - 1, sourcePosition.y - 1, sourcePosition.roomName),
      new RoomPosition(sourcePosition.x, sourcePosition.y - 1, sourcePosition.roomName),
      new RoomPosition(sourcePosition.x + 1, sourcePosition.y - 1, sourcePosition.roomName),
      new RoomPosition(sourcePosition.x - 1, sourcePosition.y, sourcePosition.roomName),
      new RoomPosition(sourcePosition.x + 1, sourcePosition.y, sourcePosition.roomName),
      new RoomPosition(sourcePosition.x - 1, sourcePosition.y + 1, sourcePosition.roomName),
      new RoomPosition(sourcePosition.x, sourcePosition.y + 1, sourcePosition.roomName),
      new RoomPosition(sourcePosition.x + 1, sourcePosition.y + 1, sourcePosition.roomName)
    ];

    return positions.filter(position => this.room.getTerrain().get(position.x, position.y) !== TERRAIN_MASK_WALL);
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
    const roomCreeps = this.room.memory.creeps ?? {};

    return Object.entries(roomCreeps)
      .filter(([, memory]) => memory.role === "harvester" && memory.enabled)
      .every(([creepName]) => !Game.creeps[creepName]);
  }
}

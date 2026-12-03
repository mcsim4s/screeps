import creepRoles from "./creep.roles";
import creepTypes from "./creep.types";
import type { CreepTypeDefinition } from "./types";

interface SpawnRequest {
  type: CreepTypeDefinition;
  name: string;
  memory: CreepMemory;
}

export default class SpawnController {
  private readonly room: Room;
  private readonly spawn: StructureSpawn;

  public constructor(room: Room) {
    this.room = room;
    this.spawn = room.find(FIND_MY_SPAWNS)[0];
  }

  public loop(): void {
    if (!this.room.memory.creeps || Game.time % 5 === 0) {
      if (!this.room.memory.creeps) {
        this.room.memory.creeps = {};
      }
      this.createHarvesters();
      this.createBuilders();
    }

    const nextSpawn = this.next();
    if (nextSpawn) {
      this.spawn.spawnCreep(nextSpawn.type.bodySet(this.room), nextSpawn.name, {
        memory: nextSpawn.memory
      });
    }
  }

  private createHarvesters(): void {
    const extensionsCount = this.room.find(FIND_MY_STRUCTURES, {
      filter: structure => structure.structureType === STRUCTURE_EXTENSION
    }).length;
    const maxPerSource = extensionsCount < 20 ? 4 : extensionsCount < 28 ? 3 : 2;
    const sources = this.room.memory.safeSources ?? [];
    const plannedCreeps = this.room.memory.creeps as { [name: string]: CreepMemory };

    sources.forEach((source, sourceIndex) => {
      for (let spotIndex = 0; spotIndex < source.freeSpots.length; spotIndex += 1) {
        const name = `${this.room.name}_${creepRoles.harvester.name}_${sourceIndex}_${spotIndex}`;
        if (!plannedCreeps[name]) {
          plannedCreeps[name] = {
            role: creepRoles.harvester.name,
            state: creepRoles.harvester.initialState,
            source: source.id,
            enabled: true
          };
        }
        plannedCreeps[name].enabled = spotIndex < maxPerSource;
      }
    });
  }

  private createBuilders(): void {
    const plannedCreeps = this.room.memory.creeps as { [name: string]: CreepMemory };

    for (let index = 0; index < 3; index += 1) {
      const name = `${this.room.name}_${creepRoles.builder.name}_${index}`;
      if (!plannedCreeps[name]) {
        plannedCreeps[name] = {
          role: creepRoles.builder.name,
          state: creepRoles.builder.initialState,
          enabled: true
        };
      }
    }
  }

  private next(): SpawnRequest | undefined {
    const plannedCreeps = this.room.memory.creeps ?? {};
    for (const name in plannedCreeps) {
      if (plannedCreeps[name].enabled && !Game.creeps[name]) {
        return {
          type: creepTypes.worker,
          name,
          memory: plannedCreeps[name]
        };
      }
    }

    return undefined;
  }
}

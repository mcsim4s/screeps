import type { CreepRoleName } from "./creeps/roles";
import type { CreepStateName } from "./creeps/states";
import type { KeeperLairMemory, SafeSourceMemory, TowerMemory } from "./types";
import { DrainTarget } from "creeps/states/draining";
import { CreepBluePrint } from "creeps";

declare global {
  interface CreepMemory {
    role: CreepRoleName;
    state: CreepStateName;
    source?: SafeSourceMemory;
    transferTarget?: Id<
      StructureExtension | StructureSpawn | StructureTower | StructureContainer | StructureStorage | Creep
    >;
    constructionSite?: Id<ConstructionSite>;
    structureToRepair?: Id<Structure>;
    drainTarget?: Id<DrainTarget>;
    pickupTarget?: Id<Resource<ResourceConstant>>;
  }

  interface RoomMemory {
    lairs?: KeeperLairMemory[];
    safeSources?: SafeSourceMemory[];
    towers?: { [id: string]: TowerMemory };
    roadsConstructed?: boolean;
    spawns: { [name: string]: SpawnMemory };
    extentionCount: number;
    emergency: boolean;
    lastSpawnResult?: ScreepsReturnCode;
  }

  interface Room {
    spawnQueue: { [name: string]: CreepBluePrint };
    workDemand?: number;
  }
}

export {};

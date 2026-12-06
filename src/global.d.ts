import type { CreepRoleName } from "./creeps/roles";
import type { CreepStateName } from "./creeps/states";
import type { KeeperLairMemory, SafeSourceMemory, TowerMemory } from "./types";
import { DrainTarget } from "creeps/states/draining";
import { BodySet } from "creeps";
import { Priority } from "utils";

declare global {
  function clearStaleRoomCreepMemory(): string;

  interface CreepMemory {
    role: CreepRoleName;
    bodySet: BodySet;
    state: CreepStateName;
    enabled: boolean;
    source?: Id<Source>;
    transferTarget?: Id<StructureExtension | StructureSpawn | StructureTower | StructureContainer | StructureStorage>;
    constructionSite?: Id<ConstructionSite>;
    structureToRepair?: Id<Structure>;
    drainTarget?: Id<DrainTarget>;
    pickupTarget?: Id<Resource<ResourceConstant>>;
    spawnPriority: Priority;
  }

  interface RoomMemory {
    lairs?: KeeperLairMemory[];
    safeSources?: SafeSourceMemory[];
    towers?: { [id: string]: TowerMemory };
    creeps: { [name: string]: CreepMemory };
    roadsConstructed?: boolean;
    spawns: { [name: string]: SpawnMemory };
    extentionCount: number;
    emergency: boolean;
  }
}

export {};

import type { CreepRoleName } from "./creeps/roles";
import type { CreepStateName } from "./creeps/states";
import type { KeeperLairMemory, SafeSourceMemory, TowerMemory } from "./types";

declare global {
  interface CreepMemory {
    role: CreepRoleName;
    state: CreepStateName;
    enabled: boolean;
    source?: Id<Source>;
    transferTarget?: Id<StructureExtension | StructureSpawn | StructureTower | StructureContainer | StructureStorage>;
    constructionSite?: Id<ConstructionSite>;
    structureToRepair?: Id<Structure>;
    drainTarget?: Id<StructureContainer | StructureSpawn | StructureExtension | Ruin>;
  }

  interface RoomMemory {
    lairs?: KeeperLairMemory[];
    safeSources?: SafeSourceMemory[];
    towers?: { [id: string]: TowerMemory };
    creeps: { [name: string]: CreepMemory };
    roadsConstructed?: boolean;
    spawns: { [name: string]: SpawnMemory };
    extentionCount: number;
  }
}

export {};

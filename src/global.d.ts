import type { CreepRoleName } from "./creeps/roles";
import type { CreepStateName } from "./creeps/states";
import type { KeeperLairMemory, SafeSourceMemory, TowerMemory } from "./types";
import { DrainTarget } from "creeps/states/draining";
import { CreepBluePrint } from "creeps";
import { AjacentRoom } from "room";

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
    spawnRoom: string;
    targetRoom?: string;
    currentDestination?: string;
  }

  interface RoomMemory {
    ajacentRooms: { [name: string]: AjacentRoom };
    lairs?: KeeperLairMemory[];
    safeSources?: SafeSourceMemory[];
    towers?: { [id: string]: TowerMemory };
    roadsConstructed?: boolean;
    spawns: { [name: string]: SpawnMemory };
    emergency: boolean;
    lastSpawnResult?: ScreepsReturnCode;
  }

  interface Room {
    spawnQueue: { [name: string]: CreepBluePrint };
    workDemand?: number;
  }

  interface GlobalIndex {
    tmp: number;
    // explorationRooms: { [name: string]: AjacentRoom };
  }

  // eslint-disable-next-line no-var -- An ambient var adds the property to globalThis.
  var globalIndex: GlobalIndex;
}

export {};

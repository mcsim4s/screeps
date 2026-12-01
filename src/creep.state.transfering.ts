import { CREEP_STATE_CONTINUES, CREEP_STATE_ENDS } from "./constants";
import type { TargetingCreepState } from "./types";

type TransferTarget = StructureExtension | StructureSpawn | StructureTower | StructureContainer | StructureStorage;

const name = "transfering";

function findStructure(creep: Creep, structureType: StructureConstant): TransferTarget | null {
  return creep.pos.findClosestByPath<TransferTarget>(FIND_STRUCTURES, {
    filter: structure =>
      structure.structureType === structureType &&
      "store" in structure &&
      structure.store.getFreeCapacity(RESOURCE_ENERGY) > 0
  });
}

function findTarget(creep: Creep): TransferTarget | null {
  const target =
    findStructure(creep, STRUCTURE_EXTENSION) ??
    findStructure(creep, STRUCTURE_SPAWN) ??
    findStructure(creep, STRUCTURE_TOWER) ??
    findStructure(creep, STRUCTURE_CONTAINER) ??
    findStructure(creep, STRUCTURE_STORAGE);

  if (target) {
    creep.memory.transferTarget = target.id;
  }

  return target;
}

const transfering: TargetingCreepState<TransferTarget> = {
  name,

  loop(creep: Creep): void {
    const target = Game.getObjectById(creep.memory.transferTarget as Id<TransferTarget>);
    if (target && creep.transfer(target, RESOURCE_ENERGY) === ERR_NOT_IN_RANGE) {
      creep.moveTo(target, { visualizePathStyle: { stroke: "#1380cf" } });
    }
  },

  checkEnds(creep: Creep) {
    const target = Game.getObjectById(creep.memory.transferTarget as Id<TransferTarget>);
    if (
      creep.store.getUsedCapacity(RESOURCE_ENERGY) === 0 ||
      !target ||
      target.store.getFreeCapacity(RESOURCE_ENERGY) === 0
    ) {
      delete creep.memory.transferTarget;
      return CREEP_STATE_ENDS;
    }

    return CREEP_STATE_CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("🔄Transfer");
  },

  findTarget
};

export default transfering;

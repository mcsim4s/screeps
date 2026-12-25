import { CREEP_STATE_RESULTS } from "./result";
import type { TargetingCreepState } from "./index";

type TransferTarget =
  StructureExtension | StructureSpawn | StructureTower | StructureContainer | StructureStorage | Creep;

const name = "transfering";

function findStructure(
  creep: Creep,
  structureType: StructureConstant,
  capacityCutOff?: number
): TransferTarget | undefined {
  return creep.pos.findClosestByPath(FIND_STRUCTURES, {
    filter: structure =>
      structure.structureType === structureType &&
      "store" in structure &&
      (!capacityCutOff
        ? structure.store.getFreeCapacity(RESOURCE_ENERGY) > 0
        : (structure.store.getUsedCapacity(RESOURCE_ENERGY) ?? 0) /
            (structure.store.getCapacity(RESOURCE_ENERGY) ?? 1) <
          capacityCutOff) &&
      (structure.structureType !== STRUCTURE_CONTAINER ||
        !creep.room.memory.safeSources?.some(
          s => s.storageSpot.x === structure.pos.x && s.storageSpot.y === structure.pos.y
        ))
  }) as TransferTarget;
}

function findTarget(creep: Creep): TransferTarget | undefined {
  const target =
    findStructure(creep, STRUCTURE_EXTENSION) ??
    findStructure(creep, STRUCTURE_SPAWN) ??
    findStructure(creep, STRUCTURE_TOWER, 0.8) ??
    findStructure(creep, STRUCTURE_STORAGE) ??
    findStructure(creep, STRUCTURE_CONTAINER) ??
    creep.pos.findClosestByPath(FIND_MY_CREEPS, {
      filter: builder => builder.memory.role === "builder" && builder.store.getFreeCapacity() > 50
    });

  if (target) {
    creep.memory.transferTarget = target.id;
  }

  return target ?? undefined;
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
      (target instanceof Creep && target.store.getFreeCapacity(RESOURCE_ENERGY) <= 50) ||
      target.store.getFreeCapacity(RESOURCE_ENERGY) === 0
    ) {
      delete creep.memory.transferTarget;
      return CREEP_STATE_RESULTS.ENDS;
    }

    return CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("🔄Transfer");
  },

  findTarget
};

export default transfering;

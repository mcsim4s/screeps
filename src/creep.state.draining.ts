import { CREEP_STATE_CONTINUES, CREEP_STATE_ENDS } from "./constants";
import { CREEP_ROLE_NAMES } from "./types";
import type { TargetingCreepState } from "./types";

type DrainStructure = StructureContainer | StructureSpawn | StructureExtension;
type DrainTarget = DrainStructure | Ruin;

const name = "draining";

function structureWithEnergy(creep: Creep, structureType: StructureConstant, limit: number): DrainStructure | null {
  return creep.pos.findClosestByPath<DrainStructure>(FIND_STRUCTURES, {
    filter: structure => {
      return (
        structure.structureType === structureType &&
        "store" in structure &&
        structure.store.getUsedCapacity(RESOURCE_ENERGY) > limit
      );
    }
  });
}

function allHarvestersAreAlive(creep: Creep): boolean {
  const roomCreeps = creep.room.memory.creeps ?? {};

  return !Object.entries(roomCreeps).some(
    ([creepName, memory]) => memory.role === CREEP_ROLE_NAMES.HARVESTER && memory.enabled && !Game.creeps[creepName]
  );
}

function findTarget(creep: Creep): DrainTarget | null {
  const target =
    creep.pos.findClosestByPath(FIND_RUINS, {
      filter: ruin => ruin.store.getUsedCapacity(RESOURCE_ENERGY) > 0
    }) ??
    structureWithEnergy(creep, STRUCTURE_CONTAINER, 0) ??
    structureWithEnergy(creep, STRUCTURE_STORAGE, 0) ??
    (allHarvestersAreAlive(creep) ? structureWithEnergy(creep, STRUCTURE_SPAWN, 50) : null);

  if (target) {
    creep.memory.drainTarget = target.id;
  }

  return target;
}

const draining: TargetingCreepState<DrainTarget> = {
  name,

  loop(creep: Creep): void {
    const target = Game.getObjectById(creep.memory.drainTarget as Id<DrainTarget>);
    if (target && creep.withdraw(target, RESOURCE_ENERGY) === ERR_NOT_IN_RANGE) {
      creep.moveTo(target, { visualizePathStyle: { stroke: "#1380cf" } });
    }
  },

  checkEnds(creep: Creep) {
    const target = Game.getObjectById(creep.memory.drainTarget as Id<DrainTarget>);
    const targetEnergy = target?.store.getUsedCapacity(RESOURCE_ENERGY);

    if (creep.store.getFreeCapacity(RESOURCE_ENERGY) === 0 || !target || targetEnergy === 0 || targetEnergy === 1) {
      delete creep.memory.drainTarget;
      return CREEP_STATE_ENDS;
    }

    return CREEP_STATE_CONTINUES;
  },

  enter(creep: Creep): void {
    if (creep.memory.state !== name) {
      creep.say("🧪Drain");
    }
    creep.memory.state = name;
  },

  findTarget
};

export default draining;

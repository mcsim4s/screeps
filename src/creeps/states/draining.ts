import { CREEP_STATE_RESULTS } from "./result";
import type { TargetingCreepState } from "./index";

type DrainStructure = StructureContainer | StructureSpawn | StructureExtension;
export type DrainTarget = DrainStructure | Ruin;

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

function findTarget(creep: Creep): DrainTarget | undefined {
  const target =
    creep.pos.findClosestByPath(FIND_RUINS, {
      filter: ruin => ruin.store.getUsedCapacity(RESOURCE_ENERGY) > 0
    }) ??
    structureWithEnergy(creep, STRUCTURE_STORAGE, 0) ??
    structureWithEnergy(creep, STRUCTURE_CONTAINER, 0);

  if (target) {
    creep.memory.drainTarget = target.id;
  }

  return target ?? undefined;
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

    if (creep.store.getFreeCapacity(RESOURCE_ENERGY) === 0 || !target || targetEnergy === 0) {
      delete creep.memory.drainTarget;
      return CREEP_STATE_RESULTS.ENDS;
    }

    return CREEP_STATE_RESULTS.CONTINUES;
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

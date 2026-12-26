import { CREEP_STATE_RESULTS } from "./result";
import type { TargetingCreepState } from "./index";

const name = "repairing";

function findTarget(creep: Creep): AnyStructure | undefined {
  const structureToRepair = findRepairTarget(creep.pos);

  if (structureToRepair) {
    creep.memory.structureToRepair = structureToRepair.id;
  }

  return structureToRepair || undefined;
}

export function findRepairTarget(pos: RoomPosition): AnyStructure | null {
  const structureToRepair = pos.findClosestByPath(FIND_STRUCTURES, {
    filter: structure =>
      structure.hits / structure.hitsMax < 0.5 &&
      structure.structureType !== STRUCTURE_WALL &&
      structure.structureType !== STRUCTURE_RAMPART
  });

  return structureToRepair;
}

const repairing: TargetingCreepState<AnyStructure> = {
  name,

  loop(creep: Creep): void {
    const structure = Game.getObjectById(creep.memory.structureToRepair as Id<AnyStructure>);
    if (structure && creep.repair(structure) === ERR_NOT_IN_RANGE) {
      creep.moveTo(structure, { visualizePathStyle: { stroke: "#e2ba13" } });
    }
  },

  checkEnds(creep: Creep) {
    const structure = Game.getObjectById(creep.memory.structureToRepair as Id<AnyStructure>);
    if (creep.store.getUsedCapacity(RESOURCE_ENERGY) === 0 || !structure || structure.hits / structure.hitsMax === 1) {
      delete creep.memory.structureToRepair;
      return CREEP_STATE_RESULTS.ENDS;
    }

    return CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("🔨Repair");
  },

  findTarget
};

export default repairing;

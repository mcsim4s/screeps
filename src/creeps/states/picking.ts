import { CREEP_STATE_RESULTS } from "./result";
import type { TargetingCreepState } from "./index";

const name = "picking";

type DroppedResource = Resource<ResourceConstant>;

function findTarget(creep: Creep): DroppedResource | undefined {
  const target = creep.pos.findClosestByPath(FIND_DROPPED_RESOURCES, {
    filter: resource => resource.resourceType === RESOURCE_ENERGY
  });

  if (target) {
    creep.memory.pickupTarget = target.id;
  }

  return target ?? undefined;
}

const picking: TargetingCreepState<DroppedResource> = {
  name,

  loop(creep: Creep): void {
    const target = Game.getObjectById(creep.memory.pickupTarget as Id<DroppedResource>);
    if (target && creep.pickup(target) === ERR_NOT_IN_RANGE) {
      creep.moveTo(target, { visualizePathStyle: { stroke: "#1380cf" } });
    }
  },

  checkEnds(creep: Creep) {
    const target = Game.getObjectById(creep.memory.pickupTarget as Id<DroppedResource>);
    const targetResource = target?.amount;

    if (creep.store.getFreeCapacity(target?.resourceType) === 0 || !target || targetResource === 0) {
      delete creep.memory.pickupTarget;
      return CREEP_STATE_RESULTS.ENDS;
    }

    return CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    if (creep.memory.state !== name) {
      creep.say(`📥Pickup`);
    }
    creep.memory.state = name;
  },

  findTarget
};

export default picking;

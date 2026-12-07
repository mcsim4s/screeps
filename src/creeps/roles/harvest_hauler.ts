import states from "../states";
import type { CreepRole } from "./index";
import { maxBy } from "utils";

const harvestHauler: CreepRole = {
  name: "harvestHauler",
  initialState: states.waiting.name,

  nextState(creep: Creep) {
    if (creep.store.getUsedCapacity() === 0) {
      const targetPile = findTargetPile(creep);
      if (targetPile) {
        creep.memory.pickupTarget = targetPile.id;
        return states.picking;
      } else {
        return states.waiting;
      }
    }
    if (states.transfering.findTarget(creep)) {
      return states.transfering;
    }
    return states.waiting;
  }
};

function findTargetPile(creep: Creep): Resource<ResourceConstant> | undefined {
  if (!creep.memory.source) return undefined;
  const source = Game.getObjectById(creep.memory.source);
  const piles = source?.pos.findInRange(FIND_DROPPED_RESOURCES, 2, {
    filter: res => res.resourceType === RESOURCE_ENERGY
  });

  return maxBy(piles ?? [], pile => pile.amount);
}

export default harvestHauler;

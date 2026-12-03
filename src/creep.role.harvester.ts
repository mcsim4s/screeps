import states from "./creep.states";
import { CREEP_ROLE_NAMES } from "./types";
import type { CreepRole } from "./types";

const harvester: CreepRole = {
  name: CREEP_ROLE_NAMES.HARVESTER,
  initialState: states.harvesting.name,

  nextState(creep: Creep) {
    if (creep.store.getUsedCapacity() === 0) {
      return states.harvesting;
    }
    if (states.transfering.findTarget(creep)) {
      return states.transfering;
    }
    if (creep.memory.state === states.transfering.name) {
      return states.waiting;
    }
    if (states.repairing.findTarget(creep)) {
      return states.repairing;
    }
    if (states.building.findTarget(creep)) {
      return states.building;
    }
    return states.upgrading;
  }
};

export default harvester;

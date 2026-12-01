import states from "./creep.states";
import type { CreepRole } from "./types";

const builder: CreepRole = {
  name: "builder",
  initialState: states.draining.name,

  nextState(creep: Creep) {
    if (creep.store.getUsedCapacity() === 0) {
      return states.draining.findTarget(creep) ? states.draining : states.waiting;
    }

    const controller = creep.room.controller as StructureController;
    if (controller.ticksToDowngrade < 300) {
      return states.upgrading;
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

export default builder;

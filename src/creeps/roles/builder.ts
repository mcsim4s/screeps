import states from "../states";
import type { CreepRole } from "./index";

const builder: CreepRole = {
  name: "builder",
  initialState: states.draining.name,

  nextState(creep: Creep) {
    if (creep.store.getUsedCapacity() === 0) {
      return states.draining.findTarget(creep)
        ? states.draining
        : states.picking.findTarget(creep)
          ? states.picking
          : states.waiting;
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

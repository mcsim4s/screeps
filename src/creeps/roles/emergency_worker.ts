import states from "../states";
import type { CreepRole } from "./index";

const emergencyWorker: CreepRole = {
  name: "emergencyWorker",
  initialState: states.waiting.name,

  nextState(creep: Creep) {
    if (creep.room.controller.ticksToDowngrade < 300) {
      if (creep.store.getUsedCapacity() === 0) {
        return states.picking.findTarget(creep)
          ? states.picking
          : states.draining.findTarget(creep)
            ? states.draining
            : states.harvesting;
      }
      return states.upgrading;
    } else if (creep.store.getUsedCapacity() === 0) {
      return states.picking.findTarget(creep) ? states.picking : states.harvesting;
    }
    if (states.transfering.findTarget(creep)) {
      return states.transfering;
    }
    return states.waiting;
  }
};

export default emergencyWorker;

import states from "../states";
import type { CreepRole } from "./index";

const harvester: CreepRole = {
  name: "harvester",
  initialState: states.move.name,

  nextState(creep: Creep) {
    if (creep.pos.roomName !== creep.memory.source?.pos.roomName) {
      creep.memory.currentDestination = creep.memory.source?.pos.roomName;
      return states.move;
    }
    return states.harvesting;
  }
};

export default harvester;

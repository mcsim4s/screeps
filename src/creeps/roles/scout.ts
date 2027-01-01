import states from "../states";
import type { CreepRole } from "./index";

const scout: CreepRole = {
  name: "scout",
  initialState: states.move.name,

  nextState(creep: Creep) {
    if (creep.memory.targetRoom !== creep.pos.roomName) {
      creep.memory.currentDestination = creep.memory.targetRoom;
      return states.move;
    }
    return states.scouting;
  }
};

export default scout;

import { CREEP_STATE_RESULTS } from "./result";
import type { CreepState } from "./index";
import { onTheEdge } from "utils";

const name = "move";

const move: CreepState = {
  name,

  loop(creep: Creep): void {
    if (!creep.memory.currentDestination) return;
    if (creep.pos.roomName === creep.memory.currentDestination && !onTheEdge(creep)) {
      return;
    }
    creep.moveTo(new RoomPosition(25, 25, creep.memory.currentDestination), {
      reusePath: 5,
      range: 20
    });
  },

  checkEnds(creep: Creep) {
    return !creep.memory.currentDestination ||
      (creep.pos.roomName === creep.memory.currentDestination && !onTheEdge(creep))
      ? CREEP_STATE_RESULTS.ENDS
      : CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("➡️Move");
  }
};

export default move;

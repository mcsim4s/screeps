import { CREEP_STATE_ENDS } from "./constants";
import type { CreepState } from "./types";

const name = "waiting";

const waiting: CreepState = {
  name,

  loop(): void {
    // Waiting intentionally performs no action.
  },

  checkEnds() {
    return CREEP_STATE_ENDS;
  },

  enter(creep: Creep): void {
    if (creep.memory.state !== name) {
      creep.say("🕒Wait");
    }
    creep.memory.state = name;
  }
};

export default waiting;

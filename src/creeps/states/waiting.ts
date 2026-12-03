import { CREEP_STATE_RESULTS } from "./result";
import type { CreepState } from "./index";

const name = "waiting";

const waiting: CreepState = {
  name,

  loop(): void {
    // Waiting intentionally performs no action.
  },

  checkEnds() {
    return CREEP_STATE_RESULTS.ENDS;
  },

  enter(creep: Creep): void {
    if (creep.memory.state !== name) {
      creep.say("🕒Wait");
    }
    creep.memory.state = name;
  }
};

export default waiting;

import { CREEP_STATE_RESULTS } from "./result";
import type { CreepState } from "./index";

const name = "scouting";

const scouting: CreepState = {
  name,

  loop(): void {},

  checkEnds() {
    return CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("👁️Scout");
  }
};

export default scouting;

import { CREEP_STATE_RESULTS } from "./result";
import type { CreepState } from "./index";
import { onTheEdge } from "utils";

const name = "scouting";

const scouting: CreepState = {
  name,

  loop(creep: Creep): void {
    if (!creep.memory.scoutTarget) return;
    if (creep.pos.roomName === creep.memory.scoutTarget && !onTheEdge(creep)) {
      return;
    }
    creep.moveTo(new RoomPosition(25, 25, creep.memory.scoutTarget), {
      reusePath: 5,
      range: 20
    });
  },

  checkEnds() {
    return CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("👁️Scout");
  }
};

export default scouting;

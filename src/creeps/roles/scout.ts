import states from "../states";
import type { CreepRole } from "./index";

const scout: CreepRole = {
  name: "scout",
  initialState: states.scouting.name,

  nextState() {
    return states.scouting;
  }
};

export default scout;

import states from "../states";
import type { CreepRole } from "./index";

const harvester: CreepRole = {
  name: "harvester",
  initialState: states.harvesting.name,

  nextState() {
    return states.harvesting;
  }
};

export default harvester;

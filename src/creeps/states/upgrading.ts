import { CREEP_STATE_RESULTS } from "./result";
import type { CreepState } from "./index";

const name = "upgrading";

const upgrading: CreepState = {
  name,

  loop(creep: Creep): void {
    const controller = creep.room.controller;
    if (controller && creep.upgradeController(controller) === ERR_NOT_IN_RANGE) {
      creep.moveTo(controller, { visualizePathStyle: { stroke: "#ffaa00" } });
    }
  },

  checkEnds(creep: Creep) {
    return creep.store.getUsedCapacity(RESOURCE_ENERGY) === 0
      ? CREEP_STATE_RESULTS.ENDS
      : CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("🔺Upgrade");
  }
};

export default upgrading;

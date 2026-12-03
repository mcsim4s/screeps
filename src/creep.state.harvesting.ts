import { CREEP_STATE_CONTINUES, CREEP_STATE_ENDS } from "./constants";
import type { CreepState } from "./types";

const name = "harvesting";

const harvesting: CreepState = {
  name,

  loop(creep: Creep): void {
    const source = Game.getObjectById(creep.memory.source as Id<Source>);
    if (source && creep.harvest(source) === ERR_NOT_IN_RANGE) {
      creep.moveTo(source, { visualizePathStyle: { stroke: "#68e213" } });
    }
  },

  checkEnds(creep: Creep) {
    return creep.store.getFreeCapacity(RESOURCE_ENERGY) === 0 ? CREEP_STATE_ENDS : CREEP_STATE_CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("🌾Harvest");
  }
};

export default harvesting;

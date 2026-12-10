import { CREEP_STATE_RESULTS } from "./result";
import type { CreepState } from "./index";
import { SafeSourceMemory } from "types";

const name = "harvesting";

const harvesting: CreepState = {
  name,

  loop(creep: Creep): void {
    const mem = creep.memory.source as SafeSourceMemory;
    const source = Game.getObjectById(mem.id);

    if (creep.memory.role === "harvester" && creep.store.getUsedCapacity() > 0) {
      const container = new RoomPosition(mem.storageSpot.x, mem.storageSpot.y, mem.storageSpot.roomName)
        .lookFor(LOOK_STRUCTURES)
        .find(s => s instanceof StructureContainer);
      if (container && creep.transfer(container, RESOURCE_ENERGY) === ERR_NOT_IN_RANGE) {
        creep.moveTo(container, { visualizePathStyle: { stroke: "#68e213" } });
      }
    }

    if (source && creep.harvest(source) === ERR_NOT_IN_RANGE) {
      creep.moveTo(source, { visualizePathStyle: { stroke: "#68e213" } });
    }
  },

  checkEnds(creep: Creep) {
    if (creep.store.getCapacity() === 0) return CREEP_STATE_RESULTS.CONTINUES;
    return creep.store.getFreeCapacity(RESOURCE_ENERGY) === 0
      ? CREEP_STATE_RESULTS.ENDS
      : CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("🌾Harvest");
  }
};

export default harvesting;

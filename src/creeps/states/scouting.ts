import { CREEP_STATE_RESULTS } from "./result";
import type { CreepState } from "./index";

const name = "scouting";

const scouting: CreepState = {
  name,

  loop(creep: Creep): void {
    if (!creep.memory.scoutTarget) return;
    if (creep.pos.roomName === creep.memory.scoutTarget) return scoutRoom(creep);
    creep.moveTo(new RoomPosition(25, 25, creep.memory.scoutTarget));
  },

  checkEnds() {
    return CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("👁️Scout");
  }
};

function scoutRoom(creep: Creep) {
  const targetMemory = Memory.rooms[creep.memory.spawnRoom];
  if (!targetMemory) return;

  targetMemory.ajacentRooms[creep.pos.roomName].lastChecked = Game.time;
}

export default scouting;

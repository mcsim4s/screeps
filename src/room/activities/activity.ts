import { CreepBluePrint } from "creeps";

export function planCreep(room: Room, name: string, creep: CreepBluePrint): void {
  if (!room.spawnQueue[name]) {
    room.spawnQueue[name] = creep;
  } else {
    room.spawnQueue[name].bodySet = creep.bodySet;
    room.spawnQueue[name].spawnPriority = Math.max(room.spawnQueue[name].spawnPriority, creep.spawnPriority);
  }
}

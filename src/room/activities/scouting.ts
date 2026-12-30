import { planCreep } from "./activity";
import type { Activity, ActivityName } from ".";
import { BodySet, CreepBluePrint } from "creeps";
import scouting from "creeps/states/scouting";
import { priority } from "utils";

const REFRESH = 300;

export class Scouting implements Activity {
  public readonly name: ActivityName = "scouting";
  public parse(room: Room): void {
    if (room.controller.level < 2) return;
    for (const targetName in room.memory.ajacentRooms) {
      const target = room.memory.ajacentRooms[targetName];
      if (target.status !== "assimilated" && Game.time - (target.lastChecked || 0) >= REFRESH) {
        target.status = "unknown";
      }
    }
  }

  public plan(room: Room): void {
    if (room.controller.level < 2) return;
    for (const targetName in room.memory.ajacentRooms) {
      const target = room.memory.ajacentRooms[targetName];
      if (target.status !== "unknown") continue;

      const creep: CreepBluePrint = {
        role: "scout",
        bodySet: new BodySet([MOVE]),
        state: scouting.name,
        spawnPriority: priority.LOW,
        scoutTarget: target.name
      };

      planCreep(room, `scout_${room.name}_${targetName}`, creep);
    }
  }
}

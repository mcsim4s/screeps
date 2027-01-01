import { planCreep } from "./activity";
import type { Activity, ActivityName } from ".";
import { BodySet, CreepBluePrint } from "creeps";
import scouting from "creeps/states/scouting";
import { NPC_OWNERS, priority } from "utils";
import { findSafeSources } from "room/utils";
import { AjacentRoom } from "room";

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

    for (const adjRoom in room.memory.ajacentRooms) {
      if (Game.rooms[adjRoom]) {
        this.scoutRoom(room, Game.rooms[adjRoom], room.memory.ajacentRooms[adjRoom]);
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

  private scoutRoom(spawnRoom: Room, targetRoom: Room, targetMemory: AjacentRoom) {
    if (!targetMemory || targetMemory.status === "assimilated") return;
    targetMemory.lastChecked = Game.time;

    const hasOtherPlayer =
      targetRoom.find(FIND_HOSTILE_CREEPS, { filter: c => !NPC_OWNERS.has(c.owner.username) }).length > 0;
    const controllerReserved = targetRoom.controller?.reservation
      ? targetRoom.controller.reservation.username !== spawnRoom.controller.owner?.username
      : false;
    const controllerOwned = !!targetRoom.controller?.owner;

    if (hasOtherPlayer || controllerReserved || controllerOwned) {
      targetMemory.status = "occupied";
      return;
    }

    targetMemory.safeSources = findSafeSources(targetRoom, spawnRoom);
    targetMemory.status = "harvesting";
  }
}

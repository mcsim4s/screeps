import { planCreep } from "./activity";
import type { Activity, ActivityName } from "./index";
import { priority } from "utils";
import creepRoles from "creeps/roles";
import { BodySet } from "creeps";

export default class EmergencyResolve implements Activity {
  public readonly name: ActivityName = "emergencyResolve";

  public parse(room: Room): void {
    const spawnEmergency = room.memory.lastSpawnResult === ERR_NOT_ENOUGH_RESOURCES && this.allHarvestersAreDead(room);
    if (spawnEmergency) {
      console.log(`failed to spawn a creep with the result of: ${room.memory.lastSpawnResult}`);
    }
    room.memory.emergency = spawnEmergency || room.controller.ticksToDowngrade < 300;
  }

  private allHarvestersAreDead(room: Room): boolean {
    const roomCreeps = Object.values(Game.creeps).filter(c => c.room.name === room.name);

    return (
      (!roomCreeps.some(c => c.memory.role === "harvester") || !roomCreeps.some(c => c.memory.role === "hauler")) &&
      !roomCreeps.some(c => c.memory.role === "emergencyWorker")
    );
  }

  public plan(room: Room): void {
    if (room.memory.emergency) {
      const sources = room.memory.safeSources ?? [];
      const closest = sources[0];
      const name = `${room.name}_day_savier`;
      const creep = {
        role: creepRoles.emergencyWorker.name,
        state: creepRoles.emergencyWorker.initialState,
        source: closest,
        enabled: true,
        spawnPriority: priority.CRITICAL,
        bodySet: new BodySet([WORK, MOVE, CARRY, MOVE])
      };
      planCreep(room, name, creep);
    }
  }
}

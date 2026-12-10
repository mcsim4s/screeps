import { planCreep } from "./activity";
import type { Activity, ActivityName } from "./index";
import { priority } from "utils";
import creepRoles from "creeps/roles";
import { BodySet } from "creeps";

export default class EmergencyResolve implements Activity {
  public readonly name: ActivityName = "emergencyResolve";

  public loop(room: Room): void {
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
        bodySet: new BodySet([WORK, MOVE, CARRY])
      };
      planCreep(room, name, creep);
    }
  }
}

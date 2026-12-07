import { priority } from "../../utils";
import { planCreep } from "./activity";
import EmergencyResolve from "./emergencyResolve";
import { SimpleHarvest } from "./harvesting";
import { workerBody } from "creeps";
import creepRoles from "creeps/roles";

export { planCreep } from "./activity";

const spend: Activity = {
  name: "spend",
  loop(room: Room): void {
    for (let index = 0; index < 3; index += 1) {
      const name = `${room.name}_${creepRoles.builder.name}_${index}`;
      const builder = {
        role: creepRoles.builder.name,
        state: creepRoles.builder.initialState,
        enabled: true,
        spawnPriority: priority.MEDIUM,
        bodySet: workerBody(room)
      };
      planCreep(room, name, builder);
    }
  }
};

export const activities = {
  harvest: new SimpleHarvest(),
  spend,
  emergencyResolve: new EmergencyResolve()
};

export type ActivityName = keyof typeof activities;

export interface Activity {
  readonly name: ActivityName;
  loop(room: Room): void;
}

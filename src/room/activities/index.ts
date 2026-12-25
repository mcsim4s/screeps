import { priority } from "../../utils";
import { planCreep } from "./activity";
import EmergencyResolve from "./emergencyResolve";
import { SimpleHarvest } from "./harvesting";
import { BodySet } from "creeps";
import creepRoles from "creeps/roles";

export { planCreep } from "./activity";

const spend: Activity = {
  name: "spend",
  plan(room: Room): void {
    let workBudget = (room.memory.safeSources?.length ?? 0) * 7;
    let index = 0;
    while (workBudget > 0 && index < 5) {
      const name = `${room.name}_${creepRoles.builder.name}_${index}`;
      const bodySet = workerBody(room, workBudget);
      const builder = {
        role: creepRoles.builder.name,
        state: creepRoles.builder.initialState,
        enabled: true,
        spawnPriority: priority.MEDIUM,
        bodySet
      };
      planCreep(room, name, builder);
      index += 1;
      workBudget -= bodySet.counts.work ?? 0;
    }
  },
  parse(): void {}
};

export const activities = {
  harvest: new SimpleHarvest(),
  spend,
  emergencyResolve: new EmergencyResolve()
};

export type ActivityName = keyof typeof activities;

export interface Activity {
  readonly name: ActivityName;
  parse(room: Room): void;
  plan(room: Room): void;
}

function workerBody(room: Room, workBudget: number): BodySet {
  const capacity = Math.min(room.energyCapacityAvailable, 3000);
  let result: BodyPartConstant[] = [];
  let cost = 0;
  let parts = 0;

  for (let index = 0; index < Math.floor(capacity / 250) && index < workBudget; index += 1) {
    result = index % 2 === 0 ? result.concat([WORK, MOVE, MOVE, CARRY]) : result.concat([WORK, MOVE, CARRY, CARRY]);
    // result = result.concat([WORK, MOVE, CARRY, CARRY]);
    cost += 250;
    parts += 4;
  }

  for (let index = 0; index < Math.floor((capacity - cost) / 100) && parts < 49; index += 1) {
    result = result.concat([MOVE, CARRY]);
    cost += 100;
    parts += 2;
  }

  for (let index = 0; index < Math.floor((capacity - cost) / 50) && parts < 50; index += 1) {
    result.push(CARRY);
    parts += 1;
  }

  return new BodySet(result);
}

import { priority } from "../utils";
import creepTypes from "creeps/types";
import creepRoles from "creeps/roles";
import { SafeSourceMemory } from "types";

export const ACTIVITY_NAMES = {
  harvest: "harvest",
  spend: "spend"
} as const;
export type ActivityName = (typeof ACTIVITY_NAMES)[keyof typeof ACTIVITY_NAMES];

export interface Activity {
  name: ActivityName;
  loop(room: Room): void;
}

class SimpleHarvest implements Activity {
  public name: ActivityName = ACTIVITY_NAMES.harvest;

  public loop(room: Room): void {
    const sources = room.memory.safeSources ?? [];

    sources.forEach((source, sourceIndex) => {
      for (let spotIndex = 0; spotIndex < this.workerDemand(room, source); spotIndex += 1) {
        const name = `${room.name}_${creepRoles.harvester.name}_${sourceIndex}_${spotIndex}`;
        const harvester = {
          role: creepRoles.harvester.name,
          state: creepRoles.harvester.initialState,
          source: source.id,
          enabled: true,
          spawnPriority: priority.HIGH
        };
        planCreep(room, name, harvester);
      }
    });
  }

  private workerDemand(room: Room, source: SafeSourceMemory): number {
    const worker = creepTypes.worker.bodySet(room);
    const [work, carry, move] = [worker.counts[WORK] ?? 0, worker.counts[CARRY] ?? 0, worker.counts[MOVE] ?? 0];
    if (work === 0 || carry === 0 || move === 0) return 0;

    const forwardTicks = Math.max(source.path.path.length, (work * source.path.cost) / move / 2);
    const backTicks = Math.max(source.path.path.length, ((work + carry) * source.path.cost) / move / 2);
    const harvestTicks = (carry * 50) / work / 2;
    const roundTrip = forwardTicks + backTicks + harvestTicks;
    const fullTrips = 300 / roundTrip;

    console.log(
      `[${source.id}]: ${forwardTicks} -> ${harvestTicks.toFixed(1)} -> ${backTicks} : $${((carry * 50) / roundTrip).toFixed(1)} e/tick`
    );

    return Math.min(Math.max(1, Math.ceil(3000 / (carry * 50 * fullTrips))), source.freeSpots.length);
  }
}

const harvest: Activity = new SimpleHarvest();

const spend: Activity = {
  name: ACTIVITY_NAMES.spend,
  loop(room: Room): void {
    for (let index = 0; index < 3; index += 1) {
      const name = `${room.name}_${creepRoles.builder.name}_${index}`;
      const builder = {
        role: creepRoles.builder.name,
        state: creepRoles.builder.initialState,
        enabled: true,
        spawnPriority: priority.MEDIUM
      };
      planCreep(room, name, builder);
    }
  }
};

function planCreep(room: Room, name: string, creep: CreepMemory): void {
  const plannedCreeps = room.memory.creeps;
  if (!plannedCreeps[name]) {
    plannedCreeps[name] = creep;
  } else {
    plannedCreeps[name].enabled = true;
    plannedCreeps[name].spawnPriority = Math.max(plannedCreeps[name].spawnPriority, creep.spawnPriority);
  }
}

export const activities: { [name: string]: Activity } = {
  [ACTIVITY_NAMES.harvest]: harvest,
  [ACTIVITY_NAMES.spend]: spend
} satisfies { [name in ActivityName]: Activity };

import { priority } from "../utils";
import creepRoles from "creeps/roles";

export const ACTIVITY_NAMES = {
  harvest: "harvest",
  spend: "spend"
} as const;
export type ActivityName = (typeof ACTIVITY_NAMES)[keyof typeof ACTIVITY_NAMES];

export interface Activity {
  name: ActivityName;
  loop(room: Room): void;
}

const harvest: Activity = {
  name: ACTIVITY_NAMES.harvest,
  loop(room: Room): void {
    const extensionsCount = room.memory.extentionCount;
    const maxPerSource = extensionsCount < 20 ? 4 : extensionsCount < 28 ? 3 : 2;
    const sources = room.memory.safeSources ?? [];
    const plannedCreeps = room.memory.creeps;

    sources.forEach((source, sourceIndex) => {
      for (let spotIndex = 0; spotIndex < source.freeSpots.length; spotIndex += 1) {
        const name = `${room.name}_${creepRoles.harvester.name}_${sourceIndex}_${spotIndex}`;
        if (!plannedCreeps[name] || !plannedCreeps[name].spawnPriority) {
          plannedCreeps[name] = {
            role: creepRoles.harvester.name,
            state: creepRoles.harvester.initialState,
            source: source.id,
            enabled: true,
            spawnPriority: priority.HIGH
          };
        }
        plannedCreeps[name].enabled = spotIndex < maxPerSource;
      }
    });
  }
};

const spend: Activity = {
  name: ACTIVITY_NAMES.spend,
  loop(room: Room): void {
    const plannedCreeps = room.memory.creeps;

    for (let index = 0; index < 3; index += 1) {
      const name = `${room.name}_${creepRoles.builder.name}_${index}`;
      if (!plannedCreeps[name] || !plannedCreeps[name].spawnPriority) {
        plannedCreeps[name] = {
          role: creepRoles.builder.name,
          state: creepRoles.builder.initialState,
          enabled: true,
          spawnPriority: priority.MEDIUM
        };
      }
    }
  }
};

export const activities: { [name: string]: Activity } = {
  [ACTIVITY_NAMES.harvest]: harvest,
  [ACTIVITY_NAMES.spend]: spend
} satisfies { [name in ActivityName]: Activity };

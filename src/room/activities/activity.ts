export const ACTIVITY_NAMES = {
  emergencyResolve: "emergency_resolve",
  harvest: "harvest",
  spend: "spend"
} as const;
export type ActivityName = (typeof ACTIVITY_NAMES)[keyof typeof ACTIVITY_NAMES];

export interface Activity {
  name: ActivityName;
  loop(room: Room): void;
}

export function planCreep(room: Room, name: string, creep: CreepMemory): void {
  const plannedCreeps = room.memory.creeps;
  if (!plannedCreeps[name]) {
    plannedCreeps[name] = creep;
  } else {
    plannedCreeps[name].bodySet = creep.bodySet;
    plannedCreeps[name].enabled = true;
    plannedCreeps[name].spawnPriority = Math.max(plannedCreeps[name].spawnPriority, creep.spawnPriority);
  }
}

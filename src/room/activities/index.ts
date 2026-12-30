import EmergencyResolve from "./emergencyResolve";
import { Harvest } from "./harvesting";
import { Scouting } from "./scouting";
import { Spend } from "./spend";

export { planCreep } from "./activity";

export const activities = {
  harvest: new Harvest(),
  spend: new Spend(),
  emergencyResolve: new EmergencyResolve(),
  scouting: new Scouting()
};

export type ActivityName = keyof typeof activities;

export interface Activity {
  readonly name: ActivityName;
  parse(room: Room): void;
  plan(room: Room): void;
}

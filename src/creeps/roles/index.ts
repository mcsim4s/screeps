import type { CreepState, CreepStateName } from "../states";
import builder from "./builder";
import emergencyWorker from "./emergency_worker";
import harvester from "./harvester";
import harvestHauler from "./harvest_hauler";

const roles = {
  harvester,
  builder,
  emergencyWorker,
  harvestHauler
};

export type CreepRoleName = keyof typeof roles;

export interface CreepRole {
  readonly name: CreepRoleName;
  initialState: CreepStateName;
  nextState(creep: Creep): CreepState;
}

export default roles;

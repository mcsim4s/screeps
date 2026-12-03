import type { CreepState, CreepStateName } from "../states";
import builder from "./builder";
import harvester from "./harvester";

export const CREEP_ROLE_NAMES = {
  HARVESTER: "harvester",
  BUILDER: "builder"
} as const;

export type CreepRoleName = (typeof CREEP_ROLE_NAMES)[keyof typeof CREEP_ROLE_NAMES];

export interface CreepRole {
  name: CreepRoleName;
  initialState: CreepStateName;
  nextState(creep: Creep): CreepState;
}

const roles: { [name: string]: CreepRole } = {
  harvester,
  builder
};

export default roles;

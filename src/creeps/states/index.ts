import { type CreepStateResult } from "./result";
import building from "./building";
import draining from "./draining";
import harvesting from "./harvesting";
import repairing from "./repairing";
import transfering from "./transfering";
import upgrading from "./upgrading";
import waiting from "./waiting";
import picking from "./picking";

export { CREEP_STATE_RESULTS, type CreepStateResult } from "./result";

export type CreepStateName =
  "harvesting" | "transfering" | "building" | "upgrading" | "repairing" | "draining" | "waiting" | "picking";

export interface CreepState {
  name: CreepStateName;
  loop(creep: Creep): void;
  checkEnds(creep: Creep): CreepStateResult;
  enter(creep: Creep): void;
}

export interface TargetingCreepState<T extends RoomObject> extends CreepState {
  findTarget(creep: Creep): T | null;
}

const states = {
  harvesting,
  transfering,
  building,
  upgrading,
  repairing,
  draining,
  waiting,
  picking
};

export default states;

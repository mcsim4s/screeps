import { type CreepStateResult } from "./result";
import building from "./building";
import draining from "./draining";
import harvesting from "./harvesting";
import repairing from "./repairing";
import transfering from "./transfering";
import upgrading from "./upgrading";
import waiting from "./waiting";

export { CREEP_STATE_RESULTS, type CreepStateResult } from "./result";

export type CreepStateName =
  "harvesting" | "transfering" | "building" | "upgrading" | "repairing" | "draining" | "waiting";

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
  waiting
};

export default states;

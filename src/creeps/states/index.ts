import { type CreepStateResult } from "./result";
import building from "./building";
import draining from "./draining";
import harvesting from "./harvesting";
import picking from "./picking";
import repairing from "./repairing";
import transfering from "./transfering";
import upgrading from "./upgrading";
import waiting from "./waiting";
import scouting from "./scouting";
import move from "./move";

export { CREEP_STATE_RESULTS, type CreepStateResult } from "./result";

const states = {
  harvesting,
  transfering,
  building,
  upgrading,
  repairing,
  draining,
  waiting,
  picking,
  scouting,
  move
};

export type CreepStateName = keyof typeof states;

export interface CreepState {
  readonly name: CreepStateName;
  loop(creep: Creep): void;
  checkEnds(creep: Creep): CreepStateResult;
  enter(creep: Creep): void;
}

export interface TargetingCreepState<T extends RoomObject> extends CreepState {
  findTarget(creep: Creep): T | undefined;
}

export default states;

import { CreepRoleName } from "./roles";
import { CreepStateName } from "./states";
import { DrainTarget } from "./states/draining";
import { Priority } from "utils";

export class BodySet {
  public value: BodyPartConstant[];
  public counts: { [part in BodyPartConstant]?: number };

  public constructor(value: BodyPartConstant[]) {
    this.value = value;
    this.counts = _.countBy(value);
  }
}

export interface CreepBluePrint {
  role: CreepRoleName;
  bodySet: BodySet;
  state: CreepStateName;
  source?: Id<Source>;
  transferTarget?: Id<StructureExtension | StructureSpawn | StructureTower | StructureContainer | StructureStorage>;
  constructionSite?: Id<ConstructionSite>;
  structureToRepair?: Id<Structure>;
  drainTarget?: Id<DrainTarget>;
  pickupTarget?: Id<Resource<ResourceConstant>>;
  spawnPriority: Priority;
}

export function workerBody(room: Room): BodySet {
  const capacity = Math.min(room.energyCapacityAvailable, 3000);
  let result: BodyPartConstant[] = [];
  let cost = 0;

  for (let index = 0; index < Math.floor(capacity / 250); index += 1) {
    result = index % 2 === 0 ? result.concat([WORK, MOVE, MOVE, CARRY]) : result.concat([WORK, MOVE, CARRY, CARRY]);
    // result = result.concat([WORK, MOVE, CARRY, CARRY]);
    cost += 250;
  }

  for (let index = 0; index < Math.floor((capacity - cost) / 100); index += 1) {
    result = result.concat([MOVE, CARRY]);
    cost += 100;
  }

  for (let index = 0; index < Math.floor((capacity - cost) / 50); index += 1) {
    result.push(CARRY);
  }

  return new BodySet(result);
}

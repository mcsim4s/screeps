import { CreepRoleName } from "./roles";
import { CreepStateName } from "./states";
import { DrainTarget } from "./states/draining";
import { SafeSourceMemory } from "types";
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
  source?: SafeSourceMemory;
  transferTarget?: Id<StructureExtension | StructureSpawn | StructureTower | StructureContainer | StructureStorage>;
  constructionSite?: Id<ConstructionSite>;
  structureToRepair?: Id<Structure>;
  drainTarget?: Id<DrainTarget>;
  pickupTarget?: Id<Resource<ResourceConstant>>;
  spawnPriority: Priority;
  scoutTarget?: string;
  targetRoom?: string;
  currentDestination?: string;
}

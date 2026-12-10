import { CREEP_STATE_RESULTS } from "./result";
import type { TargetingCreepState } from "./index";

const name = "building";

function findTarget(creep: Creep): ConstructionSite | undefined {
  const constructionSite = creep.pos.findClosestByPath(FIND_CONSTRUCTION_SITES);
  if (constructionSite) {
    creep.memory.constructionSite = constructionSite.id;
  }

  return constructionSite ?? undefined;
}

const building: TargetingCreepState<ConstructionSite> = {
  name,

  loop(creep: Creep): void {
    const constructionSite = Game.getObjectById(creep.memory.constructionSite as Id<ConstructionSite>);
    if (constructionSite && creep.build(constructionSite) === ERR_NOT_IN_RANGE) {
      creep.moveTo(constructionSite, { visualizePathStyle: { stroke: "#d716e8" } });
    }
  },

  checkEnds(creep: Creep) {
    const constructionSite = Game.getObjectById(creep.memory.constructionSite as Id<ConstructionSite>);
    if (creep.store.getUsedCapacity(RESOURCE_ENERGY) === 0 || !constructionSite) {
      delete creep.memory.constructionSite;
      return CREEP_STATE_RESULTS.ENDS;
    }

    return CREEP_STATE_RESULTS.CONTINUES;
  },

  enter(creep: Creep): void {
    creep.memory.state = name;
    creep.say("👷Build");
  },

  findTarget
};

export default building;

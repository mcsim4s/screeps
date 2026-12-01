import builder from "./creep.role.builder";
import harvester from "./creep.role.harvester";
import type { CreepRole, CreepRoleName } from "./types";

const roles: Record<CreepRoleName, CreepRole> = {
  harvester,
  builder
};

export default roles;

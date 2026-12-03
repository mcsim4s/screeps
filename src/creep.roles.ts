import builder from "./creep.role.builder";
import harvester from "./creep.role.harvester";
import type { CreepRole } from "./types";

const roles: { [name: string]: CreepRole } = {
  harvester,
  builder
};

export default roles;

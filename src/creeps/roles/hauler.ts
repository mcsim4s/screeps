import states from "../states";
import type { CreepRole } from "./index";
import picking from "creeps/states/picking";
import { maxBy } from "utils";
import draining from "creeps/states/draining";
import waiting from "creeps/states/waiting";

const harvestHauler: CreepRole = {
  name: "hauler",
  initialState: states.waiting.name,

  nextState(creep: Creep) {
    if (creep.store.getUsedCapacity() === 0) {
      if (!!creep.memory.targetRoom && creep.memory.targetRoom !== creep.pos.roomName) {
        creep.memory.currentDestination = creep.memory.targetRoom;
        return states.move;
      }
      return findPile(creep) ? picking : findContainer(creep) ? draining : waiting;
    }
    if (creep.store.getFreeCapacity() > 0) {
      if (findPile(creep, 3)) return picking;
      if (findContainer(creep, 3)) return draining;
    }
    if (creep.pos.roomName !== creep.memory.spawnRoom) {
      creep.memory.currentDestination = creep.memory.spawnRoom;
      return states.move;
    }
    if (states.transfering.findTarget(creep)) {
      return states.transfering;
    }
    return states.waiting;
  }
};

function findContainer(creep: Creep, range?: number): StructureContainer | undefined {
  // Remote haulers pick up drops only for now. Scouting stores remote source spots under
  // Memory.rooms[spawnRoom].ajacentRooms[targetRoom].safeSources, not in creep.room.memory.safeSources.
  // A remote miner can fill a source container that this lookup will not find.
  const all = (creep.room.memory.safeSources ?? [])
    ?.map(s => new RoomPosition(s.storageSpot.x, s.storageSpot.y, s.storageSpot.roomName))
    .flatMap(spot => spot.lookFor(LOOK_STRUCTURES).filter(str => str.structureType === STRUCTURE_CONTAINER))
    .filter(
      container =>
        container.store.getUsedCapacity(RESOURCE_ENERGY) > 0 && (!range || creep.pos.inRangeTo(container.pos, range))
    );
  const result = maxBy(all, c => c.store.getUsedCapacity());
  if (result) {
    creep.memory.drainTarget = result.id;
  }
  return result;
}

function findPile(creep: Creep, range?: number): Resource<ResourceConstant> | undefined {
  const targets = creep.room.find(FIND_DROPPED_RESOURCES, {
    filter: resource =>
      resource.resourceType === RESOURCE_ENERGY &&
      (!range || creep.pos.inRangeTo(resource.pos, range)) &&
      resource.amount >= 100
  });

  const target = maxBy(targets, t => t.amount);

  if (target) {
    creep.memory.pickupTarget = target.id;
  }

  return target;
}

export default harvestHauler;

import { planCreep } from "./activity";
import type { Activity, ActivityName } from "./index";
import { BodySet } from "creeps";
import { priority } from "utils";
import creepRoles from "creeps/roles";
import { SafeSourceMemory } from "types";
import { findSafeSources } from "room/utils";

type HarvestMode = "drop" | "container" | "link";

export class Harvest implements Activity {
  public readonly name: ActivityName = "harvest";

  public parse(room: Room): void {
    if (room.memory.safeSources && Game.time % 500 !== 0) return;

    room.memory.safeSources = findSafeSources(room);
  }

  public plan(room: Room): void {
    (room.memory.safeSources ?? []).forEach((source, sourceIndex) => {
      this.planForSource(room, source, sourceIndex);
    });

    Object.values(room.memory.ajacentRooms)
      .filter(r => r.status === "harvesting")
      .forEach(r => {
        (r.safeSources || []).forEach((source, sourceIndex) => this.planForSource(room, source, sourceIndex));
      });
  }

  private planForSource(room: Room, source: SafeSourceMemory, sourceIndex: number): void {
    if (!Game.rooms[source.pos.roomName]) return;
    const external = source.pos.roomName !== room.name;
    const spawnPriority = external ? priority.LOW : priority.HIGH;
    source.storageSpot = new RoomPosition(source.storageSpot.x, source.storageSpot.y, source.storageSpot.roomName);
    const existingStructures = source.storageSpot.lookFor(LOOK_STRUCTURES);
    const mode = existingStructures.find(look => look.structureType === STRUCTURE_CONTAINER) ? "container" : "drop";

    if (mode === "drop" && room.energyCapacityAvailable >= 700)
      this.constructContainers(room, source, existingStructures);

    const harvesterBody = this.harvesterBody(room, mode);
    const demand = Math.min(5 / (harvesterBody.counts[WORK] ?? 0), source.freeSpots.length);
    for (let i = 0; i < demand; i += 1) {
      const harvesterName = `${source.pos.roomName}_${creepRoles.harvester.name}_${source.id}_${i}`;
      const harvester = {
        role: creepRoles.harvester.name,
        state: creepRoles.harvester.initialState,
        source,
        spawnPriority,
        bodySet: harvesterBody
      };
      planCreep(room, harvesterName, harvester);
    }

    const haulerName = `${source.pos.roomName}_${creepRoles.hauler.name}_${sourceIndex}`;
    const hauler = {
      role: creepRoles.hauler.name,
      state: creepRoles.hauler.initialState,
      spawnPriority,
      targetRoom: source.pos.roomName,
      bodySet: this.haulerBody(room, external)
    };
    planCreep(room, haulerName, hauler);
  }

  private constructContainers(room: Room, source: SafeSourceMemory, existingStructures: AnyStructure[]) {
    existingStructures.filter(struct => struct.structureType !== STRUCTURE_ROAD).forEach(struct => struct.destroy());
    source.storageSpot.createConstructionSite(STRUCTURE_CONTAINER);
  }

  private harvesterBody(room: Room, mode: HarvestMode): BodySet {
    const base: BodyPartConstant[] = mode === "drop" ? [] : [CARRY];
    if (room.energyCapacityAvailable >= 700) {
      return new BodySet(base.concat([WORK, WORK, WORK, WORK, WORK, MOVE, MOVE, MOVE]));
    } else if (room.energyCapacityAvailable >= 450) {
      return new BodySet(base.concat([WORK, WORK, WORK, MOVE, MOVE]));
    } else {
      return new BodySet(base.concat([WORK, WORK, MOVE]));
    }
  }

  private haulerBody(room: Room, external: boolean): BodySet {
    let res: BodyPartConstant[] = [];
    for (let i = 0; i < Math.min(Math.floor(room.energyCapacityAvailable / 150), 6 + (external ? 1 : 0)); i += 1) {
      res = res.concat([CARRY, CARRY, MOVE]);
    }
    return new BodySet(res);
  }
}

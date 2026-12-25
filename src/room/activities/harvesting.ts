import { planCreep } from "./activity";
import type { Activity, ActivityName } from "./index";
import { BodySet } from "creeps";
import { minBy, neighbours, priority } from "utils";
import creepRoles from "creeps/roles";
import { KeeperLairMemory, SafeSourceMemory } from "types";

type HarvestMode = "drop" | "container" | "link";

export class SimpleHarvest implements Activity {
  public readonly name: ActivityName = "harvest";

  public parse(room: Room): void {
    if (room.memory.safeSources && Game.time % 500 !== 0) return;

    room.memory.safeSources = room
      .find(FIND_SOURCES, {
        filter: source => !this.findLairNearby(room, source)
      })
      .map((source): SafeSourceMemory => {
        const freeSpots = this.lookForFreeSpotsAround(source.pos);
        return {
          id: source.id,
          pos: source.pos,
          freeSpots,
          storageSpot: this.findStorageSpot(room, freeSpots)
        };
      });
  }

  public plan(room: Room): void {
    const sources = room.memory.safeSources ?? [];

    sources.forEach((source, sourceIndex) => {
      source.storageSpot = new RoomPosition(source.storageSpot.x, source.storageSpot.y, source.storageSpot.roomName);
      const existingStructures = source.storageSpot.lookFor(LOOK_STRUCTURES);
      const mode = existingStructures.find(look => look.structureType === STRUCTURE_CONTAINER) ? "container" : "drop";

      if (mode === "drop" && room.energyCapacityAvailable >= 700)
        this.constructContainers(room, source, existingStructures);

      const harvesterBody = this.harvesterBody(room, mode);
      const demand = Math.min(5 / (harvesterBody.counts[WORK] ?? 0), source.freeSpots.length);
      for (let i = 0; i < demand; i += 1) {
        const harvesterName = `${room.name}_${creepRoles.harvester.name}_${sourceIndex}_${i}`;
        const harvester = {
          role: creepRoles.harvester.name,
          state: creepRoles.harvester.initialState,
          source,
          enabled: true,
          spawnPriority: priority.HIGH,
          bodySet: harvesterBody
        };
        planCreep(room, harvesterName, harvester);
      }

      const haulerName = `${room.name}_${creepRoles.hauler.name}_${sourceIndex}`;
      const hauler = {
        role: creepRoles.hauler.name,
        state: creepRoles.hauler.initialState,
        enabled: true,
        spawnPriority: priority.HIGH,
        bodySet: this.haulerBody(room)
      };
      planCreep(room, haulerName, hauler);
    });
  }

  private constructContainers(room: Room, source: SafeSourceMemory, existingStructures: AnyStructure[]) {
    existingStructures.filter(struct => struct.structureType !== STRUCTURE_ROAD).forEach(struct => struct.destroy());
    source.storageSpot.createConstructionSite(STRUCTURE_CONTAINER);
  }

  private findStorageSpot(room: Room, freeSpots: RoomPosition[]): RoomPosition {
    const spawn = room.find(FIND_MY_SPAWNS)[0];
    const terrain = Game.map.getRoomTerrain(spawn.room.name);
    const allNeighbours = freeSpots
      .flatMap(spot => neighbours(spot))
      .filter(candidate => candidate.roomName === spawn.room.name)
      .filter(candidate => terrain.get(candidate.x, candidate.y) !== TERRAIN_MASK_WALL)
      .filter(candidate => !freeSpots.find(p => p.x === candidate.x && p.y === candidate.y))
      .filter(
        candidate => !candidate.lookFor(LOOK_STRUCTURES).some(struct => struct.structureType === STRUCTURE_SPAWN)
      );

    const closest = minBy(allNeighbours, n => {
      const path = PathFinder.search(spawn.pos, n);
      return path.incomplete ? Infinity : path.cost;
    });
    return closest as RoomPosition;
  }

  private findLairNearby(room: Room, source: Source): KeeperLairMemory | undefined {
    const lairs = room.memory.lairs ?? [];
    return lairs.find(lair => {
      const lairPosition = new RoomPosition(lair.pos.x, lair.pos.y, lair.pos.roomName);
      const path = PathFinder.search(source.pos, { pos: lairPosition, range: 1 }).path;
      return path.length < 10;
    });
  }

  private lookForFreeSpotsAround(sourcePosition: RoomPosition): RoomPosition[] {
    return neighbours(sourcePosition).filter(
      position =>
        Game.map.getRoomTerrain(position.roomName).get(position.x, position.y) !== TERRAIN_MASK_WALL &&
        position.roomName === sourcePosition.roomName
    );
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

  private haulerBody(room: Room): BodySet {
    let res: BodyPartConstant[] = [];
    for (let i = 0; i < Math.min(Math.floor(room.energyCapacityAvailable / 150), 5); i += 1) {
      res = res.concat([CARRY, CARRY, MOVE]);
    }
    return new BodySet(res);
  }
}

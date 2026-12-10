import { planCreep } from "./activity";
import type { Activity, ActivityName } from "./index";
import { BodySet } from "creeps";
import { priority } from "utils";
import creepRoles from "creeps/roles";

type HarvestMode = "drop" | "container" | "link";

export class SimpleHarvest implements Activity {
  public readonly name: ActivityName = "harvest";

  public loop(room: Room): void {
    const sources = room.memory.safeSources ?? [];

    sources.forEach((source, sourceIndex) => {
      const mode = new RoomPosition(source.storageSpot.x, source.storageSpot.y, source.storageSpot.roomName)
        .lookFor(LOOK_STRUCTURES)
        .find(look => look.structureType === STRUCTURE_CONTAINER)
        ? "container"
        : "drop";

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
    });

    for (let i = 0; i < 1; i++) {
      const haulerName = `${room.name}_${creepRoles.hauler.name}_${i}`;
      const hauler = {
        role: creepRoles.hauler.name,
        state: creepRoles.hauler.initialState,
        enabled: true,
        spawnPriority: priority.HIGH,
        bodySet: this.haulerBody(room)
      };
      planCreep(room, haulerName, hauler);
    }
  }

  private harvesterBody(room: Room, mode: HarvestMode): BodySet {
    const base: BodyPartConstant[] = mode === "drop" ? [] : [CARRY];
    if (room.memory.extentionCount >= 10) {
      return new BodySet(base.concat([WORK, WORK, WORK, WORK, WORK, MOVE, MOVE, MOVE]));
    } else if (room.memory.extentionCount >= 5) {
      return new BodySet(base.concat([WORK, WORK, WORK, WORK, MOVE, MOVE, MOVE]));
    } else {
      return new BodySet(base.concat([WORK, WORK, MOVE, MOVE]));
    }
  }

  private haulerBody(room: Room): BodySet {
    let res: BodyPartConstant[] = [];
    for (let i = 0; i < Math.min(Math.floor(room.energyCapacityAvailable / 150), 8); i += 1) {
      res = res.concat([CARRY, CARRY, MOVE]);
    }
    return new BodySet(res);
  }
}

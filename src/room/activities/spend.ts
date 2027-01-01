import { lerp, priority } from "../../utils";
import { planCreep } from "./activity";
import type { Activity, ActivityName } from "./index";
import { BodySet } from "creeps";
import creepRoles from "creeps/roles";

export class Spend implements Activity {
  public readonly name: ActivityName = "spend";

  public parse(room: Room): void {
    const baseDemand = (room.memory.safeSources?.length ?? 0) * 8;
    const constructionFactor = room.find(FIND_MY_CONSTRUCTION_SITES).length > 0 ? 0.5 : 1;
    const storage = room.find(FIND_MY_STRUCTURES, {
      filter: s => s.structureType === STRUCTURE_STORAGE
    })[0];
    let storageFactor = 0.5 + 0.1 * (this.fullEnergyDropped(room) / 1500);
    if (storage) {
      const fullness = storage.store.getUsedCapacity(RESOURCE_ENERGY) / storage.store.getCapacity(RESOURCE_ENERGY);

      if (fullness <= 0.05) {
        storageFactor = lerp(0.2, 1, fullness / 0.05);
      } else {
        storageFactor = lerp(1, 10, (fullness - 0.05) / 0.95);
      }
    }

    room.workDemand = Math.round(baseDemand * constructionFactor * storageFactor);
  }

  private fullEnergyDropped(room: Room): number {
    return room
      .find(FIND_DROPPED_RESOURCES, {
        filter: resource => resource.resourceType === RESOURCE_ENERGY
      })
      .map(r => r.amount)
      .reduce((acc, curr) => acc + curr, 0);
  }

  public plan(room: Room): void {
    if (!room.workDemand) return;
    let workBudget = room.workDemand;
    let index = 0;
    while (workBudget > 0 && index < 12) {
      const name = `${room.name}_${creepRoles.builder.name}_${index}`;
      const bodySet = this.workerBody(room, workBudget);
      const builder = {
        role: creepRoles.builder.name,
        state: creepRoles.builder.initialState,
        enabled: true,
        spawnPriority: priority.MEDIUM,
        bodySet
      };
      planCreep(room, name, builder);
      index += 1;
      workBudget -= bodySet.counts.work ?? 0;
    }
  }

  private workerBody(room: Room, workBudget: number): BodySet {
    const capacity = Math.min(room.energyCapacityAvailable, 3000);
    let result: BodyPartConstant[] = [];
    let cost = 0;
    let parts = 0;

    for (let index = 0; index < Math.floor(capacity / 250) && index < workBudget; index += 1) {
      result = index % 2 === 0 ? result.concat([WORK, MOVE, MOVE, CARRY]) : result.concat([WORK, MOVE, CARRY, CARRY]);
      // result = result.concat([WORK, MOVE, CARRY, CARRY]);
      cost += 250;
      parts += 4;
    }

    for (let index = 0; index < Math.floor((capacity - cost) / 100) && parts < 49 && index < 3; index += 1) {
      result = result.concat([MOVE, CARRY]);
      cost += 100;
      parts += 2;
    }

    for (let index = 0; index < Math.floor((capacity - cost) / 50) && parts < 50 && index < 2; index += 1) {
      result.push(CARRY);
      parts += 1;
    }

    return new BodySet(result);
  }
}

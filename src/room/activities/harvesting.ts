import { planCreep } from "./activity";
import type { Activity, ActivityName } from "./index";
import { BodySet, workerBody } from "creeps";
import { SafeSourceMemory } from "types";
import { priority } from "utils";
import creepRoles from "creeps/roles";

export class SimpleHarvest implements Activity {
  public readonly name: ActivityName = "harvest";

  public loop(room: Room): void {
    const sources = room.memory.safeSources ?? [];

    sources.forEach((source, sourceIndex) => {
      const harvesterBody = this.harvesterBody(room);
      const demand = Math.min(5 / (harvesterBody.counts[WORK] ?? 0), source.freeSpots.length);
      for (let i = 0; i < demand; i += 1) {
        const harvesterName = `${room.name}_${creepRoles.harvester.name}_${sourceIndex}_${i}`;
        const harvester = {
          role: creepRoles.harvester.name,
          state: creepRoles.harvester.initialState,
          source: source.id,
          enabled: true,
          spawnPriority: priority.HIGH,
          bodySet: harvesterBody
        };
        planCreep(room, harvesterName, harvester);
      }

      const haulerName = `${room.name}_${creepRoles.harvestHauler.name}_${sourceIndex}`;
      const hauler = {
        role: creepRoles.harvestHauler.name,
        state: creepRoles.harvestHauler.initialState,
        source: source.id,
        enabled: true,
        spawnPriority: priority.HIGH,
        bodySet: this.haulerBody(room)
      };
      planCreep(room, haulerName, hauler);
    });
  }

  private harvesterBody(room: Room): BodySet {
    if (room.memory.extentionCount >= 10) {
      return new BodySet([WORK, WORK, WORK, WORK, WORK, MOVE, MOVE, MOVE]);
    } else if (room.memory.extentionCount >= 5) {
      return new BodySet([WORK, WORK, WORK, WORK, MOVE, MOVE, MOVE]);
    } else {
      return new BodySet([WORK, WORK, MOVE, MOVE]);
    }
  }

  private haulerBody(room: Room): BodySet {
    let res: BodyPartConstant[] = [];
    for (let i = 0; i < Math.min(Math.floor(room.energyCapacityAvailable / 150), 16); i += 1) {
      res = res.concat([CARRY, CARRY, MOVE]);
    }
    return new BodySet(res);
  }

  private workerDemand(room: Room, source: SafeSourceMemory): number {
    const worker = workerBody(room);
    const [work, carry, move] = [worker.counts[WORK] ?? 0, worker.counts[CARRY] ?? 0, worker.counts[MOVE] ?? 0];
    if (work === 0 || carry === 0 || move === 0) return 0;

    const forwardTicks = Math.max(source.path.path.length, (work * source.path.cost) / move / 2);
    const backTicks = Math.max(source.path.path.length, ((work + carry) * source.path.cost) / move / 2);
    const harvestTicks = (carry * 50) / work / 2;
    const roundTrip = forwardTicks + backTicks + harvestTicks;
    const fullTrips = 300 / roundTrip;

    console.log(
      `[${source.id}]: ${forwardTicks} -> ${harvestTicks.toFixed(1)} -> ${backTicks} : $${((carry * 50) / roundTrip).toFixed(1)} e/tick`
    );

    return Math.min(Math.max(1, Math.ceil(3000 / (carry * 50 * fullTrips))), source.freeSpots.length);
  }
}

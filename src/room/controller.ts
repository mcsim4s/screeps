import CreepController from "../creeps/controller";
import ConstructionController from "../room.controller.construction";
import RoomParser from "../room.parser";
import TowerController from "../tower.controller";
import { activities, Activity } from "./activity";
import creepTypes from "creeps/types";

export default class RoomController {
  public readonly room: Room;
  private readonly parser: RoomParser;
  private readonly activities: Activity[] = [activities.harvest, activities.spend];
  private readonly constructionController: ConstructionController;
  private readonly spawn: StructureSpawn;

  public constructor(room: Room) {
    this.room = room;
    this.parser = new RoomParser(room);
    this.constructionController = new ConstructionController(room);
    this.spawn = room.find(FIND_MY_SPAWNS)[0];
  }

  public loop(): void {
    this.parser.loop();
    this.plan();
    this.spawnCreeps();
    this.controll();
  }

  private plan(): void {
    this.constructionController.loop();
    //Reset demand before planning
    Object.values(this.room.memory.creeps).forEach(plan => (plan.enabled = false));
    this.activities.forEach(activity => activity.loop(this.room));
  }

  private spawnCreeps(): number {
    const plannedCreeps = this.room.memory.creeps ?? {};
    const waiting = _(Object.entries(plannedCreeps))
      .filter(([creepName, creep]) => creep.enabled && !Game.creeps[creepName])
      .value();

    if (waiting.length === 0) {
      return OK;
    }

    const [name, memory] = _.max(waiting, ([, creepMemory]) => creepMemory.spawnPriority);
    return this.spawn.spawnCreep(creepTypes.worker.bodySet(this.room).value, name, { memory });
  }

  private controll(): void {
    const plannedCreeps = this.room.memory.creeps ?? {};
    for (const creepName in plannedCreeps) {
      const creep = Game.creeps[creepName];
      if (creep) {
        new CreepController(creep).loop();
      }
    }

    const towers = this.room.memory.towers ?? {};
    for (const towerId in towers) {
      const tower = Game.structures[towerId] as StructureTower;
      new TowerController(tower).loop();
    }
  }

  public static init(): RoomController[] {
    const roomsToClear: string[] = [];
    const controllers: RoomController[] = [];
    for (const [name, memory] of Object.entries(Memory.rooms)) {
      // Stale rooms
      if (!memory.spawns || Object.keys(memory.spawns).every(s => !Game.spawns[s]) || !Game.rooms[name]) {
        roomsToClear.push(name);
      } else {
        controllers.push(new RoomController(Game.rooms[name]));
      }
    }
    roomsToClear.forEach(name => delete Memory.rooms[name]);
    for (const spawn of Object.values(Game.spawns)) {
      if (!controllers.some(c => c.room.name === spawn.room.name)) {
        controllers.push(new RoomController(spawn.room));
      }
    }
    return controllers;
  }
}

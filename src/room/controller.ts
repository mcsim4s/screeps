import ConstructionController from "../room.controller.construction";
import RoomParser from "../room.parser";
import TowerController from "../towers";
import { activities, Activity } from "./activities";

export default class RoomController {
  public readonly room: Room;
  private readonly parser: RoomParser;
  private readonly activities: Activity[] = [activities.harvest, activities.spend, activities.emergencyResolve];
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
    this.activities.forEach(activity => activity.parse(this.room));
    this.plan();
    this.spawnCreeps();
    this.controll();
  }

  private plan(): void {
    this.constructionController.loop();
    this.room.spawnQueue = {};
    this.activities.forEach(activity => activity.plan(this.room));
  }

  private spawnCreeps(): void {
    const plannedCreeps = this.room.spawnQueue ?? {};
    const waiting = _(Object.entries(plannedCreeps))
      .filter(([creepName]) => !Game.creeps[creepName])
      .value();

    if (waiting.length === 0) {
      this.room.memory.lastSpawnResult = OK;
      return;
    }

    const [name, memory] = _.max(waiting, ([, creepMemory]) => creepMemory.spawnPriority);
    this.room.memory.lastSpawnResult = this.spawn.spawnCreep(memory.bodySet.value, name, { memory });
  }

  private controll(): void {
    const towers = this.room.memory.towers ?? {};
    for (const towerId in towers) {
      const maybeTower = Game.structures[towerId];
      if (!maybeTower) {
        delete towers[towerId];
      } else {
        new TowerController(maybeTower as StructureTower, towers[towerId]).loop();
      }
    }
  }

  public static init(): RoomController[] {
    const roomsToClear: string[] = [];
    const controllers: RoomController[] = [];
    for (const [name, memory] of Object.entries(Memory.rooms || {})) {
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

import CreepController from "../creep.controller";
import ConstructionController from "../room.controller.construction";
import SpawnController from "../room.controller.spawn";
import RoomParser from "../room.parser";
import TowerController from "../tower.controller";

export default class RoomController {
  public readonly room: Room;
  private readonly parser: RoomParser;
  private readonly spawnController: SpawnController;
  private readonly constructionController: ConstructionController;

  public constructor(room: Room) {
    this.room = room;
    this.parser = new RoomParser(room);
    this.spawnController = new SpawnController(room);
    this.constructionController = new ConstructionController(room);
  }

  public loop(): void {
    this.parser.loop();
    this.constructionController.loop();
    this.spawnController.loop();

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
}

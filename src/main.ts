import RoomController from "./room/controller";
import CreepController from "creeps/controller";

export function loop(): void {
  RoomController.init().forEach(c => c.loop());
  Object.values(Game.creeps)
    .map(c => new CreepController(c))
    .forEach(c => c.loop());
}

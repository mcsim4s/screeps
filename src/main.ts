import RoomController from "./room/controller";
import CreepController from "creeps/controller";

export function loop(): void {
  RoomController.init().forEach(c => c.loop());
  Object.values(Game.creeps).forEach(c => {
    try {
      new CreepController(c).loop();
    } catch (err) {
      console.log(`failed to controll creep ${c.name}`, err);
    }
  });
}

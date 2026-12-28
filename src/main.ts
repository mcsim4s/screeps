import RoomController from "./room/controller";
import CreepController from "creeps/controller";

export function loop(): void {
  const rooms = RoomController.init();
  const creeps = CreepController.init();

  rooms.forEach(room => {
    try {
      new RoomController(room).loop();
    } catch (err) {
      console.log(`failed to controll room ${room.name}`, err);
    }
  });
  creeps.forEach(creep => {
    try {
      new CreepController(creep).loop();
    } catch (err) {
      console.log(`failed to controll creep ${creep.name}`, err);
    }
  });
}

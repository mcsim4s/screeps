import "./console";
import RoomController from "./room/controller";

export function loop(): void {
  RoomController.init().forEach(c => c.loop());
}

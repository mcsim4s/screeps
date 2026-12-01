import RoomController from "./room.controller";

export function loop(): void {
  const room = new RoomController(Game.spawns.Base.room);
  room.loop();
}

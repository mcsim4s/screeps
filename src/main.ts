import RoomController from "./room/controller";

export function loop(): void {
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
  for (const spawn of Object.values(Game.spawns)) {
    if (!controllers.some(c => c.room.name === spawn.room.name)) {
      controllers.push(new RoomController(spawn.room));
    }
  }
  roomsToClear.forEach(name => delete Memory.rooms[name]);
  controllers.forEach(c => c.loop());
}

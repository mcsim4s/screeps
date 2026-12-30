import RoomController from "./room";
import CreepController from "creeps/controller";

export function loop(): void {
  buildGlobalIndex();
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

function buildGlobalIndex() {
  // const explorationRooms = readExplorationRooms();
  globalThis.globalIndex = {
    tmp: 0
  };
}

// function readExplorationRooms() {
//   const result: { [name: string]: AjacentRoom } = {};
//   for (const [, room] of Object.entries(Memory.rooms || {})) {
//     for (const [expRoomName, expRoom] of Object.entries(room.ajacentRooms || {})) {
//       if (!Memory.rooms[expRoomName]) {
//         result[expRoomName] = expRoom;
//       }
//     }
//   }
//
//   return result;
// }

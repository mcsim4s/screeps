const ROOM_NAME = /^(?:sim|[WE]\d+[NS]\d+)/;

function activeRoomNames(): Set<string> {
  return new Set(Object.values(Game.spawns).map(spawn => spawn.room.name));
}

function roomNameFromCreep(creepName: string): string | undefined {
  const separator = creepName.indexOf("_");
  if (separator === -1) {
    return undefined;
  }

  const roomName = creepName.slice(0, separator);
  return ROOM_NAME.test(roomName) ? roomName : undefined;
}

function clearStaleRoomCreepMemory(): string {
  const activeRooms = activeRoomNames();
  const removed: string[] = [];

  for (const [roomName, memory] of Object.entries(Memory.rooms)) {
    if (activeRooms.has(roomName) || !memory.creeps) {
      continue;
    }

    for (const creepName in memory.creeps) {
      delete Memory.creeps[creepName];
      delete memory.creeps[creepName];
      removed.push(creepName);
    }
  }

  for (const creepName in Memory.creeps) {
    const roomName = roomNameFromCreep(creepName);
    if (roomName && !activeRooms.has(roomName)) {
      delete Memory.creeps[creepName];
      removed.push(creepName);
    }
  }

  const unique = [...new Set(removed)];
  return unique.length === 0 ? "No stale-room creep memory found" : `Removed ${unique.length}: ${unique.join(", ")}`;
}

global.clearStaleRoomCreepMemory = clearStaleRoomCreepMemory;

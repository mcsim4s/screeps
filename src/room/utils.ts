import { KeeperLairMemory, SafeSourceMemory } from "types";
import { minBy, neighbours } from "utils";

export function findSafeSources(room: Room, spawnRoom?: Room): SafeSourceMemory[] {
  return room
    .find(FIND_SOURCES, {
      filter: source => !findLairNearby(room, source)
    })
    .flatMap(source => {
      const freeSpots = lookForFreeSpotsAround(source.pos);
      const spot = findStorageSpot(room, freeSpots, spawnRoom);
      if (!spot) return [];
      return [
        {
          id: source.id,
          pos: source.pos,
          freeSpots,
          storageSpot: spot
        }
      ];
    });
}

function findStorageSpot(room: Room, freeSpots: RoomPosition[], spawnRoom?: Room): RoomPosition | null {
  try {
    return findStorageSpotUnsafe(room, freeSpots, spawnRoom);
  } catch (err) {
    console.log("Failed to find storage spot", err);
    return null;
  }
}

function findStorageSpotUnsafe(room: Room, freeSpots: RoomPosition[], spawnRoom?: Room): RoomPosition {
  let haulTarget = new RoomPosition(0, 0, room.name);
  if (!spawnRoom) {
    haulTarget = room.find(FIND_MY_SPAWNS)[0].pos;
  } else {
    haulTarget = freeSpots[0].findClosestByPath(room.findExitTo(spawnRoom.name) as FindConstant) as RoomPosition;
  }
  const terrain = Game.map.getRoomTerrain(room.name);
  const allNeighbours = freeSpots
    .flatMap(spot => neighbours(spot))
    .filter(candidate => candidate.roomName === room.name)
    .filter(candidate => terrain.get(candidate.x, candidate.y) !== TERRAIN_MASK_WALL)
    .filter(candidate => !freeSpots.find(p => p.x === candidate.x && p.y === candidate.y))
    .filter(candidate => !candidate.lookFor(LOOK_STRUCTURES).some(struct => struct.structureType === STRUCTURE_SPAWN));

  const closest = minBy(allNeighbours, n => {
    const path = PathFinder.search(haulTarget, n);
    return path.incomplete ? Infinity : path.cost;
  });
  return closest as RoomPosition;
}

function findLairNearby(room: Room, source: Source): KeeperLairMemory | undefined {
  const lairs = room.memory.lairs ?? [];
  return lairs.find(lair => {
    const lairPosition = new RoomPosition(lair.pos.x, lair.pos.y, lair.pos.roomName);
    const path = PathFinder.search(source.pos, { pos: lairPosition, range: 1 }).path;
    return path.length < 10;
  });
}

function lookForFreeSpotsAround(sourcePosition: RoomPosition): RoomPosition[] {
  return neighbours(sourcePosition).filter(
    position =>
      Game.map.getRoomTerrain(position.roomName).get(position.x, position.y) !== TERRAIN_MASK_WALL &&
      position.roomName === sourcePosition.roomName
  );
}

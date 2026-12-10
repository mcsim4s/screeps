import { minBy, offsetByDirection } from "./utils";

export default class ConstructionController {
  private readonly room: Room;

  public constructor(room: Room) {
    this.room = room;
  }

  public loop(): void {
    const controller = this.room.controller;
    if (controller.level >= 2 && !this.room.memory.roadsConstructed) {
      this.constructRoads();
      this.room.memory.roadsConstructed = true;
    }
  }

  private constructRoads(): void {
    const spawns = this.room.find(FIND_MY_SPAWNS);
    const sources = this.room.memory.safeSources ?? [];

    spawns.forEach(spawn => {
      sources.forEach(source => {
        const closestFreeSpot = minBy(source.freeSpots, spot => spawn.pos.getRangeTo(spot.x, spot.y)) as RoomPosition;
        const closestPosition = this.room.getPositionAt(closestFreeSpot.x, closestFreeSpot.y) as RoomPosition;
        const direction = closestPosition.getDirectionTo(spawn.pos);
        const from = spawn.pos;
        let to = offsetByDirection(closestFreeSpot, direction, 2);

        if (this.room.getTerrain().get(to.x, to.y) === TERRAIN_MASK_WALL) {
          to = closestPosition;
        }

        const path = PathFinder.search(from, { pos: to, range: 0 }, { swampCost: 1 }).path;
        path.push(to);
        path.forEach(position => {
          position.createConstructionSite(STRUCTURE_ROAD);
        });

        source.freeSpots.forEach(spot => {
          const spotPosition = this.room.getPositionAt(spot.x, spot.y) as RoomPosition;
          const pathToSpot = PathFinder.search(to, { pos: spotPosition, range: 0 }, { swampCost: 1 }).path;
          pathToSpot.forEach(position => {
            position.createConstructionSite(STRUCTURE_ROAD);
          });
        });
      });
    });
  }
}

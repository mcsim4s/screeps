function RoomParser(room) {
  this.room = room;
}

RoomParser.prototype.loop = function () {
  if (!this.room.memory.lairs || Game.time % 500 == 0) {
    this.findKeeperLairs();
  }
  if (!this.room.memory.safeSources || Game.time % 500 == 0) {
    this.findEnergySources();
  }
  if (!this.room.memory.towers || Game.time % 100 == 0) {
    this.findTowers();
  }
};

RoomParser.prototype.findKeeperLairs = function () {
  this.room.memory.lairs = this.room
    .find(
      FIND_HOSTILE_STRUCTURES,
      (structure) => structure.structureType == STRUCTURE_KEEPER_LAIR,
    )
    .map((lair) => {
      return {
        id: lair.id,
        pos: lair.pos,
      };
    });
};

RoomParser.prototype.findEnergySources = function () {
  this.room.memory.safeSources = this.room
    .find(FIND_SOURCES, {
      filter: (source) => {
        return !this.findLairNearby(source);
      },
    })
    .map((source) => {
      return {
        id: source.id,
        pos: source.pos,
        freeSpots: this.lookForFreeSpotsAround(source.pos),
      };
    });
};

RoomParser.prototype.findLairNearby = function (source) {
  return _.find(this.room.memory.lairs, (lair) => {
    const path = PathFinder.search(source.pos, {
      pos: lair.pos,
      range: 1,
    }).path;
    return path.length < 10 ? lair : null;
  });
};

RoomParser.prototype.lookForFreeSpotsAround = function (sourcePos) {
  const positions = [
    { x: sourcePos.x - 1, y: sourcePos.y - 1, roomName: sourcePos.roomName },
    { x: sourcePos.x, y: sourcePos.y - 1, roomName: sourcePos.roomName },
    { x: sourcePos.x + 1, y: sourcePos.y - 1, roomName: sourcePos.roomName },
    { x: sourcePos.x - 1, y: sourcePos.y, roomName: sourcePos.roomName },
    { x: sourcePos.x + 1, y: sourcePos.y, roomName: sourcePos.roomName },
    { x: sourcePos.x - 1, y: sourcePos.y + 1, roomName: sourcePos.roomName },
    { x: sourcePos.x, y: sourcePos.y + 1, roomName: sourcePos.roomName },
    { x: sourcePos.x + 1, y: sourcePos.y + 1, roomName: sourcePos.roomName },
  ];

  return _.filter(positions, (p) => {
    return this.room.getTerrain().get(p.x, p.y) != TERRAIN_MASK_WALL;
  });
};

RoomParser.prototype.findTowers = function () {
  if (!this.room.memory.towers) {
    this.room.memory.towers = {};
  }

  this.room
    .find(FIND_MY_STRUCTURES, {
      filter: {
        structureType: STRUCTURE_TOWER,
      },
    })
    .map((tower) => {
      this.room.memory.towers[tower.id] = {
        id: tower.id,
        pos: tower.pos,
      };
    });
};

module.exports = RoomParser;

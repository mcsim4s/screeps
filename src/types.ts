export interface KeeperLairMemory {
  id: Id<StructureKeeperLair>;
  pos: RoomPosition;
}

export interface SafeSourceMemory {
  id: Id<Source>;
  pos: RoomPosition;
  freeSpots: RoomPosition[];
  path: PathFinderPath;
}

export interface TowerMemory {
  id: Id<StructureTower>;
  pos: RoomPosition;
}

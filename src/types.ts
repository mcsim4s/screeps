export interface KeeperLairMemory {
  id: Id<StructureKeeperLair>;
  pos: RoomPosition;
}

export interface SafeSourceMemory {
  id: Id<Source>;
  pos: RoomPosition;
  freeSpots: RoomPosition[];
  storageSpot: RoomPosition;
}

export interface TowerMemory {
  id: Id<StructureTower>;
  repairTarget?: Id<Structure>;
  attackTarget?: Id<Creep>;
}

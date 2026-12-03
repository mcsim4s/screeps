export interface PositionMemory {
  x: number;
  y: number;
  roomName: string;
}

export interface KeeperLairMemory {
  id: Id<StructureKeeperLair>;
  pos: PositionMemory;
}

export interface SafeSourceMemory {
  id: Id<Source>;
  pos: PositionMemory;
  freeSpots: PositionMemory[];
}

export interface TowerMemory {
  id: Id<StructureTower>;
  pos: PositionMemory;
}

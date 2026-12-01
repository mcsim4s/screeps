export type CreepRoleName = "harvester" | "builder";

export type CreepStateName =
  "harvesting" | "transfering" | "building" | "upgrading" | "repairing" | "draining" | "waiting";

export type CreepStateResult = 101 | 102;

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

export interface CreepState {
  name: CreepStateName;
  loop(creep: Creep): void;
  checkEnds(creep: Creep): CreepStateResult;
  enter(creep: Creep): void;
}

export interface TargetingCreepState<T extends RoomObject> extends CreepState {
  findTarget(creep: Creep): T | null;
}

export interface CreepRole {
  name: CreepRoleName;
  initialState: CreepStateName;
  nextState(creep: Creep): CreepState;
}

export interface CreepTypeDefinition {
  name: string;
  bodySet(room: Room): BodyPartConstant[];
}

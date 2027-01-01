export function randomInt(max: number): number {
  return Math.floor(Math.random() * Math.floor(max));
}

export function minBy<T>(array: T[], getValue: (item: T) => number): T | undefined {
  return array.length === 0 ? undefined : _.min(array, getValue);
}

export function maxBy<T>(array: T[], getValue: (item: T) => number): T | undefined {
  return array.length === 0 ? undefined : _.max(array, getValue);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const ROOM_SIZE = 50;
const ROOM_NAME = /^([WE])(\d+)([NS])(\d+)$/;
export const NPC_OWNERS = new Set(["Invader", "Source Keeper", "Screeps"]);

const directionOffsets: { [direction in DirectionConstant]: readonly [number, number] } = {
  [TOP]: [0, -1],
  [TOP_RIGHT]: [1, -1],
  [RIGHT]: [1, 0],
  [BOTTOM_RIGHT]: [1, 1],
  [BOTTOM]: [0, 1],
  [BOTTOM_LEFT]: [-1, 1],
  [LEFT]: [-1, 0],
  [TOP_LEFT]: [-1, -1]
};

const neighbourDirections: DirectionConstant[] = [
  TOP_LEFT,
  TOP,
  TOP_RIGHT,
  LEFT,
  RIGHT,
  BOTTOM_LEFT,
  BOTTOM,
  BOTTOM_RIGHT
];

export function neighbours(position: RoomPosition): RoomPosition[] {
  return neighbourDirections.map(direction => offsetByDirection(position, direction));
}

export function offsetByDirection(position: RoomPosition, direction: DirectionConstant, distance = 1): RoomPosition {
  const [dx, dy] = directionOffsets[direction];
  return offsetPosition(position, dx * distance, dy * distance);
}

function offsetPosition(position: RoomPosition, dx: number, dy: number): RoomPosition {
  const x = position.x + dx;
  const y = position.y + dy;
  if (x >= 0 && x < ROOM_SIZE && y >= 0 && y < ROOM_SIZE) {
    return new RoomPosition(x, y, position.roomName);
  }

  const room = roomCoordinates(position.roomName);
  const worldX = room.x * ROOM_SIZE + x;
  const worldY = room.y * ROOM_SIZE + y;
  const nextRoomX = Math.floor(worldX / ROOM_SIZE);
  const nextRoomY = Math.floor(worldY / ROOM_SIZE);
  return new RoomPosition(
    worldX - nextRoomX * ROOM_SIZE,
    worldY - nextRoomY * ROOM_SIZE,
    roomNameFromCoordinates(nextRoomX, nextRoomY)
  );
}

function roomCoordinates(roomName: string): { x: number; y: number } {
  const match = ROOM_NAME.exec(roomName);
  if (!match) {
    throw new Error(`Invalid room name "${roomName}"`);
  }

  const [, horizontal, rawX, vertical, rawY] = match;
  // W0 and N0 are -1, so they share an edge with E0 and S0.
  return {
    x: horizontal === "W" ? -Number(rawX) - 1 : Number(rawX),
    y: vertical === "N" ? -Number(rawY) - 1 : Number(rawY)
  };
}

function roomNameFromCoordinates(x: number, y: number): string {
  const horizontal = x < 0 ? `W${-x - 1}` : `E${x}`;
  const vertical = y < 0 ? `N${-y - 1}` : `S${y}`;
  return `${horizontal}${vertical}`;
}

export function onTheEdge(creep: Creep): boolean {
  return creep.pos.x === 0 || creep.pos.x === ROOM_SIZE - 1 || creep.pos.y === 0 || creep.pos.y === ROOM_SIZE - 1;
}

export type Priority = number;

export const priority = {
  LOW: 100,
  MEDIUM: 200,
  HIGH: 300,
  CRITICAL: 1000
};

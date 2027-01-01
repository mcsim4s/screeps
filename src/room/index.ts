import ConstructionController from "../room.controller.construction";
import RoomParser from "../room.parser";
import TowerController from "../towers";
import { activities, Activity } from "./activities";
import { SafeSourceMemory } from "types";

export default class RoomController {
  public readonly room: Room;
  private readonly parser: RoomParser;
  private readonly activities: Activity[] = [
    activities.harvest,
    activities.spend,
    activities.emergencyResolve,
    activities.scouting
  ];
  private readonly constructionController: ConstructionController;
  private readonly spawn: StructureSpawn;

  public constructor(room: Room) {
    this.room = room;
    this.parser = new RoomParser(room);
    this.constructionController = new ConstructionController(room);
    this.spawn = room.find(FIND_MY_SPAWNS)[0];
  }

  public loop(): void {
    this.parse();
    this.plan();
    this.spawnCreeps();
    this.controll();
  }

  private parse() {
    if (
      !Memory.rooms ||
      !Memory.rooms[this.room.name] ||
      !this.room.memory.ajacentRooms ||
      this.room.memory.ajacentRooms instanceof Array
    ) {
      this.room.memory = this.initMemory();
    }
    this.parser.loop();
    this.activities.forEach(activity => activity.parse(this.room));
  }

  private plan(): void {
    this.constructionController.loop();
    this.room.spawnQueue = {};
    this.activities.forEach(activity => activity.plan(this.room));
  }

  private spawnCreeps(): void {
    const plannedCreeps = this.room.spawnQueue ?? {};
    const waiting = _(Object.entries(plannedCreeps))
      .filter(([creepName]) => !Game.creeps[creepName])
      .value();

    if (waiting.length === 0) {
      this.room.memory.lastSpawnResult = OK;
      return;
    }

    const [name, memory] = _.max(waiting, ([, creepMemory]) => creepMemory.spawnPriority);
    this.room.memory.lastSpawnResult = this.spawn.spawnCreep(memory.bodySet.value, name, {
      memory: {
        ...memory,
        spawnRoom: this.room.name
      }
    });
  }

  private controll(): void {
    const towers = this.room.memory.towers ?? {};
    for (const towerId in towers) {
      const maybeTower = Game.structures[towerId];
      if (!maybeTower) {
        delete towers[towerId];
      } else {
        new TowerController(maybeTower as StructureTower, towers[towerId]).loop();
      }
    }
  }

  private initMemory(): RoomMemory {
    return {
      ajacentRooms: this.refreshAjecentRooms(),
      emergency: true,
      lastSpawnResult: ERR_NOT_ENOUGH_RESOURCES,
      spawns: this.findSpawns()
    };
  }

  private findSpawns(): { [name: string]: SpawnMemory } {
    const spawns = this.room.find(FIND_MY_STRUCTURES, {
      filter: structure => structure.structureType === STRUCTURE_SPAWN
    });

    // remember to rewrite stale spawns removal when spawn memory actually contains anything
    const result: { [name: string]: SpawnMemory } = {};
    spawns.forEach(spawn => {
      result[spawn.name] = {};
    });

    return result;
  }

  private refreshAjecentRooms(): { [name: string]: AjacentRoom } {
    const result: { [name: string]: AjacentRoom } = {};
    Object.entries(Game.map.describeExits(this.room.name) || {}).forEach(([, roomName]) => {
      if (this.room.memory.ajacentRooms && this.room.memory.ajacentRooms[roomName]) {
        result[roomName] = this.room.memory.ajacentRooms[roomName];
      } else {
        let status: ExplorationRoomStatus = "unknown";
        if (Memory.rooms[roomName]) status = "assimilated";
        const newRoom: AjacentRoom = {
          status,
          name: roomName,
          lastChecked: Game.time
        };
        result[roomName] = newRoom;
      }
    });

    return result;
  }

  public static init(): Room[] {
    const roomsToClear: string[] = [];
    const rooms: Room[] = [];
    for (const [name, memory] of Object.entries(Memory.rooms || {})) {
      // Stale rooms
      if (!memory.spawns || Object.keys(memory.spawns).every(s => !Game.spawns[s]) || !Game.rooms[name]) {
        roomsToClear.push(name);
      } else {
        rooms.push(Game.rooms[name]);
      }
    }
    roomsToClear.forEach(name => delete Memory.rooms[name]);
    for (const spawn of Object.values(Game.spawns)) {
      if (!rooms.some(room => room.name === spawn.room.name)) {
        rooms.push(spawn.room);
      }
    }
    return rooms;
  }
}

export type ExplorationRoomStatus = "unknown" | "occupied" | "harvesting" | "claim" | "assimilated";

export interface AjacentRoom {
  name: string;
  status: ExplorationRoomStatus;
  lastChecked: number;
  safeSources?: SafeSourceMemory[];
}

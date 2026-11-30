const creepRoles = require("./creep.roles");
const creepTypes = require("./creep.types");

function SpawnController(room) {
  this.room = room;
  this.spawn = room.find(FIND_MY_SPAWNS)[0];
}

SpawnController.prototype.loop = function () {
  if (!this.room.memory.creeps || Game.time % 5 == 0) {
    if (!this.room.memory.creeps) {
      this.room.memory.creeps = {};
    }
    this.createHarversters();
    this.createBuilders();
  }
  const nextSpawn = this.next();
  if (nextSpawn) {
    this.spawn.spawnCreep(nextSpawn.type.bodySet(this.room), nextSpawn.name, {
      memory: nextSpawn.memory,
    });
  }
};

SpawnController.prototype.createHarversters = function () {
  const extentionsCount = this.room.find(
    FIND_MY_STRUCTURES,
    (structure) => structure.structureType == STRUCTURE_EXTENSION,
  ).length;
  const maxPerSource =
    extentionsCount < 20 ? 100 : extentionsCount < 28 ? 3 : 2;
  const sources = this.room.memory.safeSources;
  sources.forEach((source, i) => {
    source.freeSpots.forEach((spot, j) => {
      const name = `${this.room.name}_${creepRoles.harvester.name}_${i}_${j}`;
      if (!this.room.memory.creeps[name]) {
        this.room.memory.creeps[name] = {
          role: creepRoles.harvester.name,
          state: creepRoles.harvester.initialState,
          source: source.id,
          enabled: true,
        };
      }
      this.room.memory.creeps[name].enabled = j < maxPerSource;
    });
  });
};

SpawnController.prototype.createBuilders = function () {
  for (var i = 0; i < 2; i++) {
    const name = `${this.room.name}_${creepRoles.builder.name}_${i}`;
    if (!this.room.memory.creeps[name]) {
      this.room.memory.creeps[name] = {
        role: creepRoles.builder.name,
        state: creepRoles.builder.initialState,
        enabled: true,
      };
    }
  }
};

SpawnController.prototype.next = function () {
  for (var name in this.room.memory.creeps) {
    if (this.room.memory.creeps[name].enabled && !Game.creeps[name]) {
      return {
        type: creepTypes.worker,
        name: name,
        memory: this.room.memory.creeps[name],
      };
    }
  }
};

module.exports = SpawnController;

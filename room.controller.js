const RoomParser = require('./room.parser');
const SpawnController = require('./room.controller.spawn');
const ConstructionController = require('./room.controller.construction');
const CreepController = require('./creep.controller');
const TowerController = require('./tower.controller');

function RoomController (room) {
	this.room = room;
	this.parser = new RoomParser(room);
	this.spawnController = new SpawnController(room);
	this.constructionController = new ConstructionController(room);
}

RoomController.prototype.loop = function () {
	this.parser.loop();
	this.constructionController.loop();
	this.spawnController.loop();
	for (var creepName in this.room.memory.creeps) {
		if (Game.creeps[creepName]) {
			const controller = new CreepController(Game.creeps[creepName]);
			controller.loop();
		}
	}

	for (var towerId in this.room.memory.towers) {
		const controller = new TowerController(Game.structures[towerId]);
		controller.loop();
	}
};

module.exports = RoomController;

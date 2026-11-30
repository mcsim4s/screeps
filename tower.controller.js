
function TowerController (tower) {
	this.tower = tower;
}

TowerController.prototype.loop = function () {
	const enemy = this.tower.pos.findClosestByRange(FIND_HOSTILE_CREEPS);
	if (enemy) {
		console.log(this.tower.attack(enemy));
	}
};

module.exports = TowerController;

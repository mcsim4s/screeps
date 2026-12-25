export default class TowerController {
  private readonly tower: StructureTower;

  public constructor(tower: StructureTower) {
    this.tower = tower;
  }

  public loop(): void {
    const enemy = this.tower.pos.findClosestByRange(FIND_HOSTILE_CREEPS);
    if (enemy) {
      this.tower.attack(enemy);
    }
  }
}

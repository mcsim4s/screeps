import { findRepairTarget } from "creeps/states/repairing";
import { TowerMemory } from "types";

export default class TowerController {
  private readonly tower: StructureTower;
  private readonly memory: TowerMemory;

  public constructor(tower: StructureTower, memory: TowerMemory) {
    this.tower = tower;
    this.memory = memory;
  }

  public loop() {
    const attackTarget = this.getAttackTarget();
    if (attackTarget) {
      this.tower.attack(attackTarget);
      return;
    }

    const repairTarget = this.getRepairTarget();
    if (repairTarget) {
      this.tower.repair(repairTarget);
      return;
    }
  }

  private getRepairTarget(): Structure | null {
    const memorized = this.memory.repairTarget ? Game.getObjectById(this.memory.repairTarget) : null;
    if (memorized && memorized.hits < memorized.hitsMax) return memorized;
    delete this.memory.repairTarget;
    const newTarget = findRepairTarget(this.tower.pos);
    if (newTarget) {
      this.memory.repairTarget = newTarget.id;
    }
    return newTarget;
  }

  private getAttackTarget(): Creep | null {
    const memorized = this.memory.attackTarget ? Game.getObjectById(this.memory.attackTarget) : null;
    if (memorized && memorized.room.name === this.tower.room.name) return memorized;
    delete this.memory.attackTarget;
    const newTarget = this.tower.pos.findClosestByRange(FIND_HOSTILE_CREEPS);
    if (newTarget) {
      this.memory.attackTarget = newTarget.id;
    }
    return newTarget;
  }
}

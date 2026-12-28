import { resolve } from "../catalog";
import roles, { type CreepRole } from "./roles";
import states, { CREEP_STATE_RESULTS, type CreepState } from "./states";

export default class CreepController {
  public readonly creep: Creep;
  private readonly role: CreepRole;
  private readonly state: CreepState;

  public constructor(creep: Creep) {
    this.creep = creep;
    this.role = resolve(roles, creep.memory.role);
    this.state = resolve(states, creep.memory.state);
  }

  public loop(): void {
    if (this.state.checkEnds(this.creep) === CREEP_STATE_RESULTS.ENDS) {
      const nextState = this.role.nextState(this.creep);
      nextState.enter(this.creep);
      nextState.loop(this.creep);
    } else {
      this.state.loop(this.creep);
    }
  }

  public static init(): Creep[] {
    const creepsToClear: string[] = [];
    const creeps: Creep[] = [];
    for (const name in Memory.creeps || {}) {
      const creep = Game.creeps[name];
      if (!creep) {
        creepsToClear.push(name);
      } else {
        creeps.push(creep);
      }
    }

    creepsToClear.forEach(name => delete Memory.creeps[name]);
    return creeps;
  }
}

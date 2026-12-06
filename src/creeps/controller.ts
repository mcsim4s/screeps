import { resolve } from "../catalog";
import roles, { type CreepRole } from "./roles";
import states, { CREEP_STATE_RESULTS, type CreepState } from "./states";

export default class CreepController {
  private readonly creep: Creep;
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
}

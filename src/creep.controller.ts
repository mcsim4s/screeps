import { CREEP_STATE_ENDS } from "./constants";
import roles from "./creep.roles";
import states from "./creep.states";
import type { CreepRole, CreepState } from "./types";

export default class CreepController {
  private readonly creep: Creep;
  private readonly role: CreepRole;
  private readonly state: CreepState;

  public constructor(creep: Creep) {
    this.creep = creep;
    this.role = roles[creep.memory.role];
    this.state = states[creep.memory.state];
  }

  public loop(): void {
    if (this.state.checkEnds(this.creep) === CREEP_STATE_ENDS) {
      const nextState = this.role.nextState(this.creep);
      nextState.enter(this.creep);
      nextState.loop(this.creep);
    } else {
      this.state.loop(this.creep);
    }
  }
}

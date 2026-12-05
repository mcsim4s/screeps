export interface CreepTypeDefinition {
  name: string;
  bodySet(room: Room): BodySet;
}

class BodySet {
  public value: BodyPartConstant[];
  public counts: { [part in BodyPartConstant]?: number };

  public constructor(value: BodyPartConstant[]) {
    this.value = value;
    this.counts = _.countBy(value);
  }
}

class CreepType implements CreepTypeDefinition {
  public readonly name: string;
  public readonly bodySet: (room: Room) => BodySet;

  public constructor(name: string, bodySet: (room: Room) => BodySet) {
    this.name = name;
    this.bodySet = bodySet;
  }
}

const worker = new CreepType("worker", (room: Room): BodySet => {
  const emergency = !Object.keys(Game.creeps).some(name => name.startsWith(`${room.name}_harvester`));
  if (emergency) {
    return new BodySet([WORK, MOVE, MOVE, CARRY, CARRY]);
  }

  const capacity = Math.min(room.energyCapacityAvailable, 3000);
  let result: BodyPartConstant[] = [];
  let cost = 0;

  for (let index = 0; index < Math.floor(capacity / 250); index += 1) {
    result = index % 2 === 0 ? result.concat([WORK, MOVE, MOVE, CARRY]) : result.concat([WORK, MOVE, CARRY, CARRY]);
    // result = result.concat([WORK, MOVE, CARRY, CARRY]);
    cost += 250;
  }

  for (let index = 0; index < Math.floor((capacity - cost) / 100); index += 1) {
    result = result.concat([MOVE, CARRY]);
    cost += 100;
  }

  for (let index = 0; index < Math.floor((capacity - cost) / 50); index += 1) {
    result.push(CARRY);
  }

  return new BodySet(result);
});

const creepTypes = {
  worker
};

export default creepTypes;

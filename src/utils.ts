export function randomInt(max: number): number {
  return Math.floor(Math.random() * Math.floor(max));
}

export function minBy<T>(array: T[], getValue: (item: T) => number): T | undefined {
  if (array.length === 0) {
    return undefined;
  }

  let minimumIndex = 0;
  let minimumValue = getValue(array[minimumIndex]);

  for (let index = 1; index < array.length; index += 1) {
    const nextValue = getValue(array[index]);
    if (nextValue < minimumValue) {
      minimumIndex = index;
      minimumValue = nextValue;
    }
  }

  return array[minimumIndex];
}

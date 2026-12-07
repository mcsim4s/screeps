export function randomInt(max: number): number {
  return Math.floor(Math.random() * Math.floor(max));
}

export function minBy<T>(array: T[], getValue: (item: T) => number): T | undefined {
  return array.length === 0 ? undefined : _.min(array, getValue);
}

export function maxBy<T>(array: T[], getValue: (item: T) => number): T | undefined {
  return array.length === 0 ? undefined : _.max(array, getValue);
}

export type Priority = number;

export const priority = {
  LOW: 100,
  MEDIUM: 200,
  HIGH: 300,
  CRITICAL: 1000
};

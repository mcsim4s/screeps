export function resolve<T extends { [name: string]: object }>(entries: T, name: string): T[keyof T] {
  const knownNames = Object.keys(entries);
  if (!knownNames.includes(name)) {
    throw new Error(`Unknown catalog name "${name}"`);
  }
  return entries[name as keyof T];
}

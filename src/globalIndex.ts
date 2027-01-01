interface GlobalIndex {
  tmp: number;
}

let cached: { tick: number; index: GlobalIndex } | undefined;

export function getGlobalIndex(): GlobalIndex {
  const tick = Game.time;
  if (!cached || cached.tick !== tick) {
    cached = { tick, index: buildGlobalIndex() };
  }
  return cached.index;
}

function buildGlobalIndex(): GlobalIndex {
  return { tmp: 0 };
}

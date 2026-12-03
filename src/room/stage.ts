export const STAGE_NAMES = {
  BOOTSTRAP: "bootstrap"
} as const;
export type StageName = (typeof STAGE_NAMES)[keyof typeof STAGE_NAMES];

interface Stage {
  name: StageName;
  canAdvance(room: Room): boolean;
}

const bootstrap: Stage = {
  name: STAGE_NAMES.BOOTSTRAP,
  canAdvance(room: Room): boolean {
    return !!room.controller && room.controller?.level > 1;
  }
};

export const stages = {
  [STAGE_NAMES.BOOTSTRAP]: bootstrap
} satisfies { [name in StageName]: Stage };

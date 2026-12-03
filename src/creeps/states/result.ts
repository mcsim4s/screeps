export const CREEP_STATE_RESULTS = {
  ENDS: "ends",
  CONTINUES: "continues"
} as const;

export type CreepStateResult = (typeof CREEP_STATE_RESULTS)[keyof typeof CREEP_STATE_RESULTS];

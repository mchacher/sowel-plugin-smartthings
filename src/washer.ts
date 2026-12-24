/**
 * A Samsung washer in the words of Sowel's cycle machine contract (Sowel spec
 * 246, src/shared/cycle-machine-contract.ts): the run state and the phase are
 * closed lists there, so that no surface or recipe has to know a maker's words.
 */

/** The states this plugin can tell, a subset of the contract's. */
export const WASHER_STATES = ["ready", "running", "paused", "finished"] as const;
export type WasherState = (typeof WASHER_STATES)[number];

/** `samsungce.washerOperatingState` says running, `washerOperatingState` says run. */
const STATES: Record<string, WasherState> = {
  running: "running",
  run: "running",
  paused: "paused",
  pause: "paused",
  ready: "ready",
  stop: "ready",
};

/**
 * The run state to publish, or null when Samsung says nothing Sowel knows.
 *
 * Samsung never says that a cycle ended: the machine goes back to rest, often
 * switched off by itself a few minutes later. The first reading at rest after a
 * cycle is therefore `finished`, the next ones `ready`. A machine switched off
 * stays `ready` as it always has with this plugin, for the alarms that watch
 * it; its `power` reading says it is off.
 */
export function washerState(
  isOn: boolean,
  operatingState: unknown,
  previous: WasherState | undefined,
): WasherState | null {
  const state = isOn
    ? typeof operatingState === "string"
      ? STATES[operatingState]
      : undefined
    : "ready";
  if (state === undefined) return null;
  const wasInCycle = previous === "running" || previous === "paused";
  return state === "ready" && wasInCycle ? "finished" : state;
}

export const WASHER_PHASES = [
  "none",
  "pre_wash",
  "wash",
  "rinse",
  "drain",
  "spin",
  "anti_crease",
  "drying",
  "other",
] as const;
export type WasherPhase = (typeof WASHER_PHASES)[number];

/** Samsung's `washerJobPhase` / `washerJobState`, lower-cased. */
const PHASES: Record<string, WasherPhase> = {
  none: "none",
  // The state says it.
  finish: "none",
  finished: "none",
  prewash: "pre_wash",
  wash: "wash",
  aiwash: "wash",
  airwash: "other",
  rinse: "rinse",
  airinse: "rinse",
  predrain: "drain",
  spin: "spin",
  aispin: "spin",
  drying: "drying",
  aidrying: "drying",
  wrinkleprevent: "anti_crease",
};

/** The phase in the contract's words; `other` for one Sowel has no name for. */
export function washerPhase(jobPhase: string): WasherPhase {
  return PHASES[jobPhase.toLowerCase()] ?? "other";
}

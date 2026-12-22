// The learner's voice speed (profile setting): every sentence is said at it; "slow" buttons are slower than it.
export const VOICE_SPEED = { calm: 0.68, normal: 0.8, native: 1 } as const;
export type VoiceSpeed = keyof typeof VOICE_SPEED;

const SLOWER = 0.78, SLOWEST = 0.55;

/** `asked` = the rate a screen asked for: below 1 means "slower than usual", whatever the learner's speed is */
export function rateFor(speed: VoiceSpeed | undefined, asked = 1): number {
  const own = VOICE_SPEED[speed ?? "normal"];
  return asked < 0.8 ? Math.max(SLOWEST, own * SLOWER) : own;
}

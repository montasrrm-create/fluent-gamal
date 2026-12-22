// What the app needs from an AI company, and nothing about any company. Another one = one adapter file in this folder
// that returns an AiProvider, and one line in providers.ts.
export interface SpeechToText {
  /** recorded audio → the English heard. Throws AiFailure when no model could answer */
  transcribe(audio: Uint8Array): Promise<{ text: string; model: string }>;
}
export interface TextToSpeech {
  /** part of every stored clip's key: another model or voice makes new clips, the old ones stay */
  model: string;
  /** the voice asked for when this company has it, else its default */
  voiceOf(wanted?: string): string;
  /** null = stored clips can still be served, but no new one can be made */
  synthesize: ((text: string, voice: string) => Promise<Uint8Array>) | null;
}
export interface ChatMessage { role: "system" | "user"; content: string }
export interface TextModel {
  /** what to try, best first */
  models: readonly string[];
  /** is this a model name of this company? (dev hosts may name one to compare) */
  accepts(model: string): boolean;
  /** the model's answer: its text, or the object it already parsed */
  complete(model: string, messages: ChatMessage[], options: { maxTokens: number; temperature: number }): Promise<unknown>;
}
export interface AiProvider { stt: SpeechToText | null; tts: TextToSpeech; text: TextModel | null }

export class AiFailure extends Error {
  readonly quota: boolean;
  readonly detail: string[];
  constructor(message: string, quota: boolean, detail: string[] = []) {
    super(message);
    this.quota = quota; this.detail = detail;
  }
}
/** the provider's allowance ran out: nothing the learner can fix, and retrying now will not help */
export const isQuota = (e: unknown): boolean => e instanceof AiFailure ? e.quota
  : /\b4006\b|daily free allocation|neurons|quota|rate limit|\b429\b/i.test(String((e as Error | null)?.message ?? e ?? ""));

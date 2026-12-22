// Lookup order: exact reference → edge cache → permanent store → AI (first model that answers wins).
import { isQuota, type Ai } from "../../core/ai/ai.ts";
import type { Later } from "../../core/http/context.ts";
import type { EdgeCache } from "../../core/http/edgeCache.ts";
import { HttpError } from "../../core/http/errors.ts";
import { isObject } from "../../core/http/request.ts";
import type { GeneratedService } from "../generated/index.ts";
import { answerKey, isExact, type Answer } from "./answer.ts";
import { messages } from "./prompt.ts";
import { parseVerdict, type Verdict } from "./verdict.ts";

// Compared 2026-12-10: llama-3.3-70b states the rules most accurately.
export const MODELS = ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-3.1-8b-instruct-fast"];
const MONTH = 2592000;
export interface FeedbackCall { origin: string; cache: EdgeCache | null; readCache: boolean; later: Later;
  /** dev only: try this model first and store nothing (for comparing models) */ trial: string | null }
export type Answered = Partial<Verdict> & { src: string; model?: string };

const cachedJson = (v: unknown) => new Response(JSON.stringify(v), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${MONTH}` } });

export const feedbackService = (ai: Ai, store: GeneratedService, preferred?: string) => {
  async function ask(answer: Answer, trial: string | null): Promise<{ verdict: Verdict; model: string }> {
    if (!ai.enabled) throw new HttpError(503, "ai_off");
    if (!ai.run) throw new HttpError(503, "ai_unavailable");
    const models = [...new Set([trial, preferred, ...MODELS].filter(m => !!m))] as string[], errors: unknown[] = [];
    for (const model of models) {
      try {
        const verdict = parseVerdict(await ai.run(model, { messages: messages(answer), max_tokens: 400, temperature: 0.2 }));
        if (verdict) return { verdict, model };
      } catch (e) { errors.push(e); }
    }
    throw errors.length === models.length && errors.every(isQuota) ? new HttpError(503, "ai_quota") : new HttpError(502, "ai_failed");
  }
  return {
    async check(answer: Answer, { origin, cache, readCache, later, trial }: FeedbackCall): Promise<Answered> {
      if (isExact(answer)) return { status: "correct", fixed: "", note: "ترجمة مظبوطة بالظبط، برافو عليك.", src: "exact" };
      const key = await answerKey(answer), edgeKey = `${origin}/api/check/__cache/${key}`, storeKey = `check/${key}`, edge = trial ? null : cache;
      const hit = edge && readCache ? await edge.match(edgeKey).then(r => r?.json()).catch(() => null) as unknown : null;
      if (isObject(hit)) return { ...hit, src: "cache" };
      const saved = trial ? null : await store.getJson(storeKey);
      if (isObject(saved) && saved.status) {
        if (edge) later(edge.put(edgeKey, cachedJson(saved)));
        return { ...saved, src: "db" };
      }
      const { verdict, model } = await ask(answer, trial);
      if (edge) later(edge.put(edgeKey, cachedJson(verdict)));
      if (!trial) later(store.putJson(storeKey, "check", verdict));
      return { ...verdict, src: "ai", model: model.split("/").pop() };
    },
  };
};
export type FeedbackService = ReturnType<typeof feedbackService>;

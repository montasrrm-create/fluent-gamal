// A refusal the client can act on. Services and controllers throw it; the app turns it into {error, ...extra}.
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly extra: Record<string, unknown>;
  constructor(status: number, code: string, extra: Record<string, unknown> = {}) {
    super(code);
    this.status = status; this.code = code; this.extra = extra;
  }
}
export const badRequest = (code: string) => new HttpError(400, code);
export const notFound = (reason?: string) => new HttpError(404, "not_found", reason ? { reason } : {});
export const unauthorized = () => new HttpError(401, "unauthorized");

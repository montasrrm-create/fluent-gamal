// Every /api/* request: exceptions and failed answers (4xx/5xx) go to the error log (functions/_lib/errlog.js).
import { withErrorLog } from "../_lib/errlog.js";
export const onRequest = withErrorLog(ctx => ctx.next());

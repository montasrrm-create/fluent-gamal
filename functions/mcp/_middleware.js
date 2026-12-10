// Every /mcp request: exceptions and failed answers go to the error log (a wrong admin key shows up as server_http_401).
import { withErrorLog } from "../_lib/errlog.js";
export const onRequest = withErrorLog(ctx => ctx.next());

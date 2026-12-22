// /mcp and /mcp/<key> → the server (server/app.ts). The host's entry only: no logic here.
import { serve } from "../../server/platform/pages.ts";
export const onRequest = serve;

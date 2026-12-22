import type { Tool } from "../tool.ts";
import { errorTools } from "./errors.ts";
import { managingTools } from "./managing.ts";
import { readingTools } from "./reading.ts";
import { subscriptionTools } from "./subscriptions.ts";
import { trackTools } from "./tracks.ts";
import { uploadTools } from "./upload.ts";

/** in the order an AI app shows them */
export const TOOLS: Tool[] = [...readingTools, ...uploadTools, ...trackTools, ...managingTools, ...subscriptionTools, ...errorTools];

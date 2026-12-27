import { TRACKS_INFO } from "../builtin.gen.ts";
import { formats, type Kind } from "./formats.ts";
import { HOUSE_STYLE } from "./houseStyle.ts";
import { themes, type GuideTrack } from "./themes.ts";

/** everything an AI must read before writing; origin = the site the preview links point to */
export const authoringGuide = (origin: string, createdTracks: GuideTrack[] = [], kind?: Kind): string =>
  HOUSE_STYLE + themes([...TRACKS_INFO, ...createdTracks]) + formats(origin, kind);

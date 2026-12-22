import { TRACKS_INFO } from "../builtin.gen.ts";
import { formats } from "./formats.ts";
import { HOUSE_STYLE } from "./houseStyle.ts";
import { themes, type GuideTrack } from "./themes.ts";

/** everything an AI must read before writing; origin = the site the preview links point to */
export const authoringGuide = (origin: string, createdTracks: GuideTrack[] = []): string =>
  HOUSE_STYLE + themes([...TRACKS_INFO, ...createdTracks]) + formats(origin);

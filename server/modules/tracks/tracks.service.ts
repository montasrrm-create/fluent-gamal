import type { JsonObject } from "../../core/http/request.ts";
import { refuse, refuseAll } from "../../core/refusal.ts";
import { TRACK_IDS, TRACKS_INFO } from "../authoring/index.ts";
import { fieldErrors, skillOf, TRACK_ID, withSkill, type TrackInput } from "./definition.ts";
import type { Track, TracksRepository } from "./tracks.repository.ts";

const COLORS = ["#7BD389", "#F28F6B", "#6BB8F2", "#E8B04B", "#B48CF2", "#F26B8A", "#5FD3C8"];
/** built-in tracks + the created ones, read once per operation */
export interface TrackBook { created: Track[]; ids: string[]; nameOf(id: string): string | null; skillOf(id: string): string | null }

/** the stored track with the fields that were sent: anything not sent stays as it was */
function edited(current: Track, { name, desc, icon, color, order, metadata, skill }: Partial<TrackInput>) {
  const newName = name?.trim() ?? current.name;
  return { id: current.id, name: newName, desc: desc?.trim() ?? current.desc, icon: icon ?? current.icon, color: color ?? current.color,
    sort: order ?? current.sort, metadata: withSkill(metadata ?? current.metadata, skill, newName) };
}

export const tracksService = (repo: TracksRepository) => {
  async function book(): Promise<TrackBook> {
    const created = await repo.list();
    const builtin = (id: string) => TRACKS_INFO.find(t => t.id === id), made = (id: string) => created.find(t => t.id === id);
    return { created, ids: [...TRACK_IDS, ...created.map(t => t.id)],
      nameOf: id => (builtin(id) ?? made(id))?.name ?? null,
      skillOf: id => { const b = builtin(id), m = made(id); return b ? b.skill : m ? skillOf(m.metadata) ?? null : null; } };
  }
  /** the same subject under a second id is nearly always a repeated call */
  function twinError(a: JsonObject, { ids, nameOf, skillOf: skill }: TrackBook): string | null {
    if (a.again === true || a.again === "true") return null;
    const fold = (v: unknown) => typeof v === "string" ? v.trim().replace(/\s+/g, " ").toLowerCase() : "";
    const wanted = [fold(a.name), fold(a.skill)].filter(Boolean);
    const twin = ids.find(id => id !== a.id && [fold(nameOf(id)), fold(skill(id))].some(v => v && wanted.includes(v)));
    return twin ? `name: track "${twin}" (${nameOf(twin) ?? ""}) already has this name or skill. Do NOT create a second one: upload into "${twin}". Only if the owner wants two, send again:true (inside new_track, if the track is defined there).` : null;
  }
  /** problems with the definition of a new track */
  function newTrackErrors(a: JsonObject, book: TrackBook): string[] {
    const { ids, nameOf } = book, twin = twinError(a, book);
    const id = a.id, wrongId = typeof id !== "string" || !TRACK_ID.test(id) || id === "g";
    const idError = wrongId ? "id: lowercase letters/digits only, 2-12 chars, starting with a letter, no dash (e.g. cc); 'g' is reserved"
      : ids.includes(id) ? `id: track "${id}" already exists (${nameOf(id)}). Pick another id: this tool never overwrites a track.` : null;
    return [...(idError ? [idError] : []), ...(twin ? [twin] : []), ...fieldErrors(a, true)];
  }
  /** stores a definition that already passed newTrackErrors; null = the database did not keep it */
  async function insert(a: TrackInput, { created }: TrackBook): Promise<Track | null> {
    await repo.insert({ id: a.id, name: a.name.trim(), desc: (a.desc ?? "").trim(), icon: a.icon ?? null, color: a.color || COLORS[created.length % COLORS.length] || null,
      sort: a.order ?? await repo.nextSort(), metadata: withSkill(a.metadata, a.skill, a.name) });
    return repo.get(a.id);
  }
  return {
    book, newTrackErrors, insert,
    async create(a: JsonObject): Promise<Track> {
      const tracks = await book(), errors = newTrackErrors(a, tracks);
      if (errors.length) throw refuseAll(errors);
      const track = await insert(a as unknown as TrackInput, tracks);
      if (!track) throw refuseAll(["verification failed: the track was not stored"], { verified: false });
      return track;
    },
    async update(a: JsonObject): Promise<Track | null> {
      const id = String(a.id), current = await repo.get(id);
      if (!current) throw refuse(TRACK_IDS.includes(id) ? `"${id}" is a built-in track: it cannot be edited here` : `no created track "${id}"`);
      const errors = fieldErrors(a, false);
      if (errors.length) throw refuseAll(errors);
      await repo.update(edited(current, a as Partial<TrackInput>));
      return repo.get(id);
    },
  };
};
export type TracksService = ReturnType<typeof tracksService>;

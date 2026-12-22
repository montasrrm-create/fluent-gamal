// What the page and the listening thread say to each other.
export type ToEar = { kind: "load"; id: number } | { kind: "hear"; id: number; samples: Float32Array };
export type FromEar = { kind: "progress"; share: number } | { kind: "done"; id: number; text: string } | { kind: "failed"; id: number; why: string };

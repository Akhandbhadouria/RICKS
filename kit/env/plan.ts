// KIT · ENV · PLAN (pure): reads the narration and decides, place by place, what the viewer should see: where, indoors or outdoors, weather, hour,
// mood, the things the text names, and which techniques of references/environment.md earn their cost there.
//   npx tsx scripts/env_short.ts <short>   writes shorts/<short>/env.json; the sets read it through kit/env (Environment.place).
export type PlaceKind = "forest" | "jungle" | "meadow" | "farm" | "park" | "street" | "village" | "desert" | "beach" | "snowfield" | "mountain" | "swamp" | "graveyard" | "ruins" | "yard" | "launchpad" | "sky" | "space" | "sea"
  | "home" | "bedroom" | "kitchen" | "classroom" | "clinic" | "office" | "shop" | "library" | "lab" | "cell" | "workshop" | "hall" | "cave";
export type Weather = "clear" | "cloudy" | "rain" | "storm" | "snow" | "fog" | "wind" | "sandstorm";
export type Mood = "warm" | "tense" | "sad" | "wonder" | "calm";
export interface PlacePlan { id: string; kind: PlaceKind; indoors: boolean; /** sentences (from 0) told here */ says: number[]; /** the words that decided it */ from: string[]; weather: Weather; night: boolean; mood: Mood; things: string[]; techniques: string[]; /** set by hand: the short builds this place itself, with the kit's surfaces, plants, props and air: the function that builds it and why kit/env has no such place */ own?: OwnSet | string; /** set by hand: the reader misread, the viewer never sees this place; say why */ notShown?: string }
export interface OwnSet { set: string; why: string }
export interface EnvPlan { short: string; /** "real": the look of every short since 2026-12-27 (kit/real/world.ts) */ look?: "real"; places: PlacePlan[] }

/** places without a ground (kit/env/open.ts) */
export const OPEN = new Set<PlaceKind>(["sky", "space", "sea"]);
export const INDOORS = new Set<PlaceKind>(["home", "bedroom", "kitchen", "classroom", "clinic", "office", "shop", "library", "lab", "cell", "workshop", "hall", "cave"]);
const WORDS: [PlaceKind, RegExp][] = [
  ["classroom", /\b(class ?rooms?|school|teachers?|students?|exam|homework|blackboard|lesson)\b/gi], ["clinic", /\b(hospital|clinic|surgery|operating (?:room|table)|ward|patients?|doctors?|nurses?|ambulance)\b/gi], ["office", /\b(office|boss|meeting|desk job|company|cubicle|headquarters|bank)\b/gi],
  ["kitchen", /\b(kitchen|stove|cooking|oven|chef|restaurant)\b/gi], ["shop", /\b(shop|store|supermarket|market stall|cashier|bakery|caf[eé]|mall)\b/gi], ["library", /\b(library|bookshel\w*|archive|librarian)\b/gi], ["lab", /\b(lab|laboratory|experiment|scientists?|microscope)\b/gi],
  ["cell", /\b(prison|jail|cell|dungeon|inmates?|prisoners?)\b/gi], ["workshop", /\b(garage|workshop|mechanic|factory|warehouse)\b/gi], ["hall", /\b(palace|throne|castle|cathedral|church|temple|museum|ballroom)\b/gi], ["cave", /\b(caves?|cavern|mine shaft|tunnel)\b/gi],
  ["bedroom", /\b(bedroom|(?:in|under|out of) (?:the |his |her |your )?bed|pillow|asleep in bed)\b/gi], ["home", /\b(living room|sofa|couch|apartment|at home|inside (?:the|his|her|your) house|hallway|basement|attic)\b/gi],
  ["jungle", /\b(jungle|rainforest|amazon|vines?)\b/gi], ["forest", /\b(forest|woods|trees?|campfire|camping|tent|bears?|wolves|wolf)\b/gi], ["swamp", /\b(swamp|marsh|bog|crocodiles?|alligators?|bayou)\b/gi], ["farm", /\b(farm(?:er|s|house)?|barn|wheat|tractor|cows?|crops?|scarecrow)\b/gi],
  ["desert", /\b(desert|dunes?|cactus|oasis|camels?|sahara)\b/gi], ["beach", /\b(beach|island|shore|palm trees?|lagoon|castaway|seaside)\b/gi], ["mountain", /\b(mountains?|cliff|summit|everest|avalanche|climb(?:er|ing) (?:the|a) (?:mountain|cliff))\b/gi], ["snowfield", /\b(snow\w*|blizzard|glacier|arctic|antarctic\w*|frozen lake|north pole|reindeer|igloo)\b/gi],
  ["graveyard", /\b(graveyard|cemetery|graves?|tombs?|tombstones?)\b/gi], ["ruins", /\b(ruins?|abandoned|ancient city|pyramids?|collapsed)\b/gi], ["park", /\b(park|playground|picnic|bench)\b/gi], ["village", /\b(village|town|cottage|hut|market square)\b/gi], ["street", /\b(street|city|road|sidewalk|traffic|skyscrapers?|alley|downtown|neighbou?rhood)\b/gi],
  ["yard", /\b(yard|backyard|garden|lawn)\b/gi], ["meadow", /\b(meadow|field|grass|hill|countryside|valley)\b/gi],
  // last, so that a tie keeps the reading every earlier short had
  ["space", /\b((?:outer|into|in|reach(?:es|ed|ing)?|to|through|from) space|orbit\w*|astronauts?|space ?(?:ship|craft|station|walk)|galaxy|planets?|(?:back|return\w*|fall\w*) to earth)\b/gi],  ["sea", /\b(oceans?|open sea|at sea|the sea|shipwreck\w*|life ?boat|life ?raft|splash(?:es|ed)? ?down)\b/gi], ["sky", /\b((?:in|into|through|above) the (?:sky|clouds?)|mid-?air|parachut\w*|skydiv\w*|altitude|hot[- ]air balloon)\b/gi], ["launchpad", /\b(launch ?pad|launch site|lift-?off|countdown|rockets?|mission control)\b/gi],
  ];
const SKY: [Weather, RegExp][] = [["storm", /\b(storm|thunder\w*|lightning|hurricane|tornado)\b/i], ["rain", /\b(rain\w*|pouring|downpour|drizzle|umbrella)\b/i], ["sandstorm", /\bsandstorm\b/i], ["snow", /\b(snow\w*|blizzard|avalanche)\b/i], ["fog", /\b(fog\w*|mist\w*|haze)\b/i], ["wind", /\b(wind\w*|breeze|gale)\b/i], ["cloudy", /\b(cloudy|overcast|grey sky|gray sky)\b/i]];
const NIGHT = /\b(night|midnight|moon\w*|dark(?:ness)?|stars|asleep|3 a\.?m)\b/i, MOODS: [Mood, RegExp][] = [["tense", /\b(danger\w*|attack\w*|chas\w+|scream\w*|terrif\w*|afraid|scared|monster|killer|trapped|escape\w*|blood|die[ds]?|dead|death)\b/i], ["sad", /\b(alone|lonely|cried|crying|tears|lost|funeral|goodbye)\b/i], ["wonder", /\b(magic\w*|glow\w*|giant|secret|treasure|discover\w*|impossible|mysterious)\b/i], ["warm", /\b(warm|happy|laugh\w*|love[ds]?|friends?|family|home)\b/i]];
/** things worth building because the text names them (kit/env/props.ts draws them, or the short's own set does) */
const THINGS = /\b(doors?|windows?|beds?|tables?|chairs?|desks?|sofas?|couch|lamps?|lanterns?|clocks?|mirrors?|books?|shel(?:f|ves)|barrels?|crates?|box(?:es)?|fences?|bench(?:es)?|signs?|bridge|well|tent|campfire|fire|boat|river|stream|lake|pond|puddles?|rocks?|stairs|ladder|blackboard|computers?|stove|oven|bread|graves?|statues?|fountain|cars?|bus|bicycle|scarecrow|tower|trees?|flowers?|chest|cage)\b/gi;
const single = (w: string) => { const s = w.toLowerCase(); return ({ shelves: "shelf", boxes: "box", benches: "bench", couch: "sofa", stairs: "stairs", bus: "bus" } as Record<string, string>)[s] ?? s.replace(/s$/, ""); };

export const sentences = (text: string) => text.replace(/\s+/g, " ").trim().split(/(?<=[.!?]["”’]?)\s+(?=["“‘A-Z0-9])/).filter(Boolean);
/** the techniques that improve THIS place; everything else stays off (names = headings of references/environment.md) */
export function techniquesFor(p: Pick<PlacePlan, "kind" | "indoors" | "weather" | "night" | "mood" | "things">): string[] {
  const wet = p.weather === "rain" || p.weather === "storm" || p.kind === "swamp", out = ["layered depth", "PBR surfaces", "normal mapping", "roughness maps", "ambient occlusion", "soft shadows", "bevelled edges", "geometry variation", "colour grading"];
  if (p.kind === "space") return ["layered depth", "PBR surfaces", "normal mapping", "roughness maps", "bevelled edges", "star field", "procedural planet", "atmosphere glow", "parallax", "colour grading"];
  if (p.kind === "sky" || p.kind === "sea") return ["layered depth", "PBR surfaces", "normal mapping", "roughness maps", "soft shadows", "bevelled edges", "lit clouds", "parallax", "atmospheric perspective", "wind", "colour grading", ...(p.kind === "sea" ? ["swell and foam", "Fresnel", "displacement"] : []), ...(wet || p.weather === "snow" ? ["weather particles"] : [])];
  if (p.indoors) { out.push("light bounce", "decals"); if (!p.night && p.kind !== "cell" && p.kind !== "cave") out.push("volumetric light", "dust"); if (["clinic", "hall", "shop", "lab"].includes(p.kind)) out.push("planar reflection"); if (["cell", "cave", "workshop"].includes(p.kind)) out.push("weathering", "texture blending"); if (p.kind === "cave") out.push("displacement", "volumetric light"); }
  else { out.push("displacement", "texture blending", "Poisson placement", "density maps", "instancing", "level of detail", "parallax", "atmospheric perspective"); if (!["desert", "snowfield", "ruins"].includes(p.kind)) out.push("wind"); if (wet) out.push("wet surfaces", "planar reflection"); if (["forest", "jungle"].includes(p.kind) && !p.night && !wet) out.push("volumetric light"); if (["street", "ruins", "graveyard", "village", "launchpad"].includes(p.kind)) out.push("weathering", "decals"); if (p.kind === "swamp" || p.things.some((t) => ["river", "stream", "lake", "pond"].includes(t))) out.push("flow maps", "Fresnel"); }
  if (["rain", "storm", "snow", "sandstorm"].includes(p.weather)) out.push("weather particles"); if (p.weather === "fog" || p.mood === "tense" && !p.indoors || ["swamp", "graveyard"].includes(p.kind)) out.push("mist"); return [...new Set(out)];
}
/** reads the script. Places already in `keep` are left exactly as they are when the text still visits them */
export function planEnvironment(text: string, short: string, keep?: EnvPlan): EnvPlan {
  const S = sentences(text), all = new Map<PlaceKind, { says: number[]; from: Set<string> }>(); let now: PlaceKind | null = null; const wait: number[] = [];
  S.forEach((s, i) => { let best: PlaceKind | null = null, n = 0; const hits: string[] = []; for (const [k, r] of WORDS) { const m = s.match(r); if (m && m.length > n) { n = m.length; best = k; hits.splice(0, 9, ...m.map((w) => w.toLowerCase())); } }
    // a sentence without a place stays where the story is; before the first place it waits for it
    const k: PlaceKind | null = best ?? now; if (!k) { wait.push(i); return; } const e = all.get(k) ?? { says: [], from: new Set<string>() }; e.says.push(...wait.splice(0), i); if (best) hits.forEach((h) => e.from.add(h)); all.set(k, e); now = k; });
  if (!all.size) all.set("street", { says: S.map((_, i) => i), from: new Set(["no place named"]) });
  let sky: Weather = "clear"; const places: PlacePlan[] = [];
  for (const [kind, e] of all) { const t = e.says.map((i) => S[i]).join(" "), said = SKY.find(([, r]) => r.test(t))?.[0]; if (said) sky = said; const indoors = INDOORS.has(kind), old = keep?.places.find((p) => p.kind === kind);
    const base = { id: old?.id ?? kind, kind, indoors, says: e.says, from: [...e.from], weather: kind === "snowfield" ? "snow" as Weather : said ?? "clear", night: NIGHT.test(t), mood: MOODS.find(([, r]) => r.test(t))?.[0] ?? "calm" as Mood, things: [...new Set((t.match(THINGS) ?? []).map(single))] };
    places.push(old ? { ...old, says: base.says, from: base.from, things: base.things } : { ...base, techniques: techniquesFor(base) }); }
  return { short, look: "real", places };
}
/** what is wrong with a plan, compared with today's narration */
export function planProblems(plan: EnvPlan & { copied?: boolean }, text: string): string[] {
  const out: string[] = [], fresh = planEnvironment(text, plan.short, plan), have = new Set(plan.places.map((p) => p.kind)), n = sentences(text).length;
  if (plan.copied) out.push(`env.json still belongs to the short this one was copied from: npx tsx scripts/env_short.ts ${plan.short}`);
  for (const p of fresh.places) if (!have.has(p.kind) && !p.from.includes("no place named")) out.push(`the narration visits a ${p.kind} (${p.from.join(", ")}) that env.json does not have: npx tsx scripts/env_short.ts ${plan.short}`);
  if (plan.look !== "real" && !DRAWN_WORLD.has(plan.short)) out.push(`env.json without "look": "real": npx tsx scripts/env_short.ts ${plan.short}`);
  if (!plan.places.length) out.push("no places"); const ids = plan.places.map((p) => p.id); if (new Set(ids).size !== ids.length) out.push("two places share an id"); for (const p of plan.places) { if (p.says.some((i) => i >= n)) out.push(`${p.id}: tells of sentences that no longer exist`); if (p.indoors !== INDOORS.has(p.kind)) out.push(`${p.id}: a ${p.kind} is ${p.indoors ? "outdoors" : "indoors"}`); }
  return out;
}
/** planned before the rule of 2026-12-27; finished shorts stay as they are. Never add a new short here */
const EARLIER = new Set(["nine_reindeer", "dino_delivery", "knife_fan_train"]);
/** made (or begun) before the owner chose the real world for every video on 2026-12-27. Never add a new short here */
const DRAWN_WORLD = new Set([...EARLIER, "holey_fence", "balloon_rocket", "toy_car_to_space"]);
/** what turns a real world back into a drawn one. `source`: sets, layout and Film without comments */
export function drawnWorld(source: string): string[] {
  const code = bare(source), out: string[] = [], no = (r: RegExp, why: string) => { if (r.test(code)) out.push("sets: " + why); };
  no(/\binkOutline\(/, "inkOutline() on the world: only people have an outline"); no(/\bworldMat\(|\bMeshToonMaterial\b|\bMeshLambertMaterial\b/, "worldMat/toon materials are flat colour: use pbr(...) or surface(...)"); no(/\bpaint\(|\bsatin\(|\bclapboard\(|\bpaintedWood\(|\bpaintedStone\(/, "painted cartoon materials: use pbr(\"paint\" | \"timber\" | \"stone\") or surface(...)"); no(/\bbuildLand\(|\blandFor\(/, "the drawn land (kit/land.ts): RealWorld builds the land around every place");
  no(/new Environment\(/, "new Environment(...): use new RealWorld(...) from kit/real/world.ts"); if (!/new RealWorld\(/.test(code)) out.push("sets: no new RealWorld(...) (kit/real/world.ts)"); if (!/\bpbr\(|\bsurface\(/.test(code)) out.push("sets: the story's own objects need pbr(...) or surface(...)");
  return out;
}
/** what in the code proves a technique of env.json. Techniques that the picture preset gives every film are not listed */
const PROOF: Record<string, RegExp> = {
  "PBR surfaces": /\bsurface\(|\bpbr\(/, "normal mapping": /\bsurface\(|\bpbr\(/, "roughness maps": /\bsurface\(|\bpbr\(/, "displacement": /\bmassif\(|\.ground\(|\bground\(|\bpeaks\(|\bfbm\(|\bnoise\(|new Sea\(/, "texture blending": /\bsnow: 0?\.\d|\bdirt:|\bover:|\.ground\(|\bground\(/,
  "Poisson placement": /\bpoisson\(|\.plants\(|\blandFor\(/, "density maps": /\bpatches\(|\bdensity\b|\.plants\(/, "instancing": /InstancedMesh|\.plants\(/, "level of detail": /\.plants\(/, "wind": /\.plants\(|\.air\(|\bWIND\b/, "weathering": /\bgrime:|\bwear:|\.decal\(/, "decals": /\.decal\(/,
  "volumetric light": /\.shaft\(/, "dust": /\.air\(/, "mist": /\.mist\(|\.puffs\(/, "weather particles": /\.air\(|weather:/, "planar reflection": /\.mirror\(/, "flow maps": /\.water\(/, "Fresnel": /\.water\(|new Sea\(|\.mirror\(/, "lit clouds": /\bclouds\(/, "star field": /\bspace\(/, "procedural planet": /\bspace\(/, "atmosphere glow": /\bspace\(/,
};
const bare = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
/** the source of one top-level function or const: up to the next line that starts another one */
const bodyOf = (code: string, name: string) => { if (!/^\w+$/.test(name)) return undefined; const m = new RegExp(`^(?:export )?(?:const|let|function|class) ${name}\\b`, "m").exec(code); if (!m) return undefined; const rest = code.slice(m.index + m[0].length), end = rest.search(/^(?:export |const |let |function |class |type |interface )/m); return end < 0 ? rest : rest.slice(0, end); };
/** the places nobody built. A place is built when the sets hand plan("<id>") to the engine (Environment.place). `own` is for what kit/env does not have:
 *  it names the function, says why, and that function must really use the kit; every technique env.json claims for it must be in its code */
export function unbuilt(plan: EnvPlan, setsSource: string): string[] {
  const code = bare(setsSource), handed = (id: string) => new RegExp(`(?<!^|[;{}]\\s*)plan\\(\\s*["'\`]${id}["'\`]`, "m").test(code), engine = /\.(?:place|outdoor|room|open)\(/.test(code), out: string[] = [];
  if (EARLIER.has(plan.short)) return plan.places.filter((p) => !p.own && !new RegExp(`plan\\(\\s*["'\`]${p.id}["'\`]`).test(setsSource)).map((p) => `${p.id}: planned in env.json but not built in sets.ts`);
  const shown = plan.places.filter((p) => p.notShown === undefined), byKit = shown.filter((p) => p.own === undefined && engine && handed(p.id));
  for (const p of plan.places) {
    if (p.notShown !== undefined) { if (typeof p.notShown !== "string" || p.notShown.trim().length < 15) out.push(`${p.id}: "notShown" needs the reason in a sentence`); if (p.own !== undefined) out.push(`${p.id}: "own" and "notShown" together; keep one`); continue; }
    if (p.own === undefined) { if (!byKit.includes(p)) out.push(`${p.id}: planned in env.json but not built. In sets.ts: env.place(plan("${p.id}"), { at, x, z, clear })`); continue; }
    const o = p.own; if (typeof o === "string" || !o?.set || (o.why ?? "").trim().length < 15) { out.push(`${p.id}: "own" as a label is not enough. Build it with env.place(plan("${p.id}"), ...). Only if kit/env has no such place: "own": { "set": "<function in sets.ts>", "why": "<what kit/env cannot do here>" }. If the viewer never sees it: "notShown": "<why>"`); continue; }
    const body = bodyOf(code, o.set); if (body === undefined) { out.push(`${p.id}: "own" names ${o.set}, but no top-level function or const of that name is in the sets`); continue; }
    if (!/\bsurface\(|\bpbr\(/.test(body)) out.push(`${p.id}: ${o.set} has no surface(...) or pbr(...): plain colours look like plastic`);
    if (!/\.(?:plants|ground|prop|air|mist|water|mirror|decal|shaft|lamp|clouds|place|outdoor|room|open)\(|\b(?:poisson|landFor|buildLand|clouds|space|launchSite|peaks|massif|spruces|leafTrees|railway)\(|new Sea\(/.test(body)) out.push(`${p.id}: ${o.set} uses nothing of kit/env but materials: add its plants, props, air, light or decals`);
    const claimed = (p.techniques ?? []).filter((t) => PROOF[t] && !PROOF[t].test(body)); if (claimed.length) out.push(`${p.id}: env.json claims ${claimed.join(", ")}, but ${o.set} does not do it. Build it, or take out what does not help this place`);
  }
  if (!shown.length) out.push("every place is marked notShown: the film has to be somewhere"); else if (!byKit.length) out.push(`none of the ${shown.length} places is built by kit/env (Environment.place): "own" is the exception, not the way to build a film`);
  return out;
}

// 村の住民の食事が途切れた理由を、記録と読み取りだけの計測から調べる（docs/NEXT_SESSION.md 3a）。世界には何も書かない。
// 使い方: npx tsx packages/tools/village-diagnose.ts 設定.json [--days 日] [--swap P1,P4] [--window 日] > 結果.json
//   --swap A,B は、設定の物の id A と B を入れ替えてから走らせる（個性の値は人に付いたまま。同点の取り合いが id の順で決まる影響を見る対照）。
//   --window は、生き残った人について、終わりの何日を「最後の窓」として見るか（既定 3）。死んだ人は、最後の食事から死までを見る。
// 出すもの: 人ごとに、粥を作り始めた日・作った数・食べた物、最後の食事と死の時刻、取り合いで他人に負けた採取（同じ物を狙った他人の要求が通った）、
//   最後の窓での意図の内訳・畑の在庫・手の物・加工の進みと中断・自分の加工の数え（aff:s:process:*）、作った粥の行方（自分・他人が食べた、腐った、残った）。
import { readFileSync } from 'node:fs';
import { DAY, DT, buildFromConfig, finalOf, type ScenarioConfig, type ThingId } from '../skeleton/index.js';

const [path, ...rest] = process.argv.slice(2);
const valueOf = (name: string) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : undefined;
};
if (!path) {
  console.error('usage: village-diagnose.ts <village.json> [--days N] [--swap P1,P4] [--window days]');
  process.exit(1);
}

/** 設定の物の id を入れ替える（物の id と、付いている先の id）。個性の値は書き出された数なので、人に付いたまま動く。 */
function swapIds(config: ScenarioConfig, a: ThingId, b: ThingId): ScenarioConfig {
  const swap = (id: string) => (id === a ? b : id === b ? a : id);
  const things = config.things.map((t) => ({ ...t, id: swap(t.id), ...(typeof t.state?.['attachedTo'] === 'string' ? { state: { ...t.state, attachedTo: swap(t.state['attachedTo'] as string) } } : {}) }));
  return { ...config, name: `${config.name ?? ''} (swap ${a},${b})`, things };
}

let config = JSON.parse(readFileSync(path, 'utf8')) as ScenarioConfig;
const swapArg = valueOf('swap');
if (swapArg) {
  const [a, b] = swapArg.split(',');
  config = swapIds(config, a!, b!);
}
const days = Number(valueOf('days') ?? config.world?.days ?? 30);
const windowDays = Number(valueOf('window') ?? 3);
const w = buildFromConfig(config);
const people = w.query((t) => typeof t.attr['mind'] === 'string').map((t) => t.id).sort();
const kindAtStart = new Map(w.query(() => true).map((t) => [t.id, t.kind]));

// ---- 計測: 解決の結果（取り合い）と、刻みごとの様子 ----

type Loss = { at: number; item: ThingId; kind: string; winners: ThingId[] };
const losses = new Map<ThingId, Loss[]>(people.map((p) => [p, []]));
w.watchResolution((now, outcomes) => {
  // 同じ物を狙った採取: 退けられた人の要求と、通った他人の要求がある物だけを、取り合いの負けとして数える（自分の採る能力で落ちた分は数えない）。
  const byItem = new Map<ThingId, { a: ThingId; factor: number }[]>();
  for (const o of outcomes) if (o.law === 'pick' && people.includes(o.a)) byItem.set(o.b, [...(byItem.get(o.b) ?? []), { a: o.a, factor: o.factor }]);
  for (const [item, claims] of byItem) {
    const winners = claims.filter((c) => c.factor >= 1 - 1e-9).map((c) => c.a);
    for (const c of claims) if (c.factor <= 1e-9 && winners.some((x) => x !== c.a)) losses.get(c.a)!.push({ at: now, item, kind: w.thing(item)?.kind ?? '?', winners });
  }
});

type Sample = { at: number; alive: boolean; nutrition: number; intent: string; target: string; held: Record<string, number>; schema: Record<string, { n: number; s: number }> };
const samples = new Map<ThingId, Sample[]>(people.map((p) => [p, []]));
const fieldStock: { at: number; n: number }[] = [];
const holders = w.query((t) => typeof t.attr['bears'] === 'string' && t.kind !== 'tree').map((t) => t.id);
const until = days * DAY;
const started = performance.now();
while (w.now + 1e-9 < until) {
  w.tick(Math.min(DT, until - w.now));
  for (const p of people) {
    const t = w.thing(p);
    if (!t) continue;
    const held: Record<string, number> = {};
    for (const h of w.attached(p)) held[h.kind] = (held[h.kind] ?? 0) + 1;
    const schema: Record<string, { n: number; s: number }> = {};
    for (const [k, e] of Object.entries(t.rel)) if (k.startsWith('aff:s:process:')) schema[k.slice('aff:s:process:'.length)] = { n: Number(e['n'] ?? 0), s: Number(e['s'] ?? 0) };
    samples.get(p)!.push({ at: w.now, alive: t.state['alive'] === 'yes', nutrition: Number(t.res['nutrition'] ?? 0), intent: String(t.state['intent'] ?? ''), target: String(t.state['target'] ?? ''), held, schema });
  }
  fieldStock.push({ at: w.now, n: holders.reduce((s, h) => s + w.attached(h).length, 0) });
}
const seconds = (performance.now() - started) / 1000;

// ---- 記録の読み取り: 物の種類、食べた・作った・採った、死、粥の行方 ----

const kindOf = new Map(kindAtStart);
for (const e of w.ledger) if ('law' in e && e.effect.kind === 'spawn' && e.effect.id !== undefined) kindOf.set(e.effect.id, e.effect.def);
const round = (x: number, d = 2) => Number(x.toFixed(d));
const day = (at: number) => round(at / DAY);
type Meal = { at: number; kind: string };
const meals = new Map<ThingId, Meal[]>(people.map((p) => [p, []]));
const made = new Map<ThingId, { at: number; id: ThingId }[]>(people.map((p) => [p, []]));
const picked = new Map<ThingId, Record<string, number>>(people.map((p) => [p, {}]));
const died = new Map<ThingId, number>();
const processedItems = new Map<ThingId, Set<ThingId>>(people.map((p) => [p, new Set()]));
const completedItems = new Map<ThingId, Set<ThingId>>(people.map((p) => [p, new Set()]));
const gruelFate = new Map<ThingId, { maker: ThingId; fate: string }>();
for (const e of w.ledger) {
  if (!('law' in e)) continue;
  const a = e.a;
  if (e.law === 'eat' && e.effect.kind === 'despawn' && meals.has(a)) {
    const kind = kindOf.get(e.effect.thing) ?? '?';
    meals.get(a)!.push({ at: e.at, kind });
    const g = gruelFate.get(e.effect.thing);
    if (g) g.fate = g.maker === a ? 'eaten by maker' : 'eaten by other';
  }
  if (e.law === 'process' && meals.has(a)) {
    if (e.effect.kind === 'convert') processedItems.get(a)!.add(e.effect.from);
    if (e.effect.kind === 'spawn' && e.effect.id !== undefined) {
      made.get(a)!.push({ at: e.at, id: e.effect.id });
      gruelFate.set(e.effect.id, { maker: a, fate: 'not eaten' });
    }
    if (e.effect.kind === 'despawn') completedItems.get(a)!.add(e.effect.thing);
  }
  if (e.law === 'pick' && e.effect.kind === 'reassign' && picked.has(a)) {
    const k = kindOf.get(e.effect.thing) ?? '?';
    picked.get(a)![k] = (picked.get(a)![k] ?? 0) + 1;
  }
  if (e.law === 'rot' && e.effect.kind === 'despawn') {
    const g = gruelFate.get(e.effect.thing);
    if (g) g.fate = 'rotted';
  }
  if (e.law === 'starve' && e.effect.kind === 'die') died.set(e.effect.thing, e.at);
}

// ---- 人ごとのまとめ ----

const share = (xs: string[]) => {
  const out: Record<string, number> = {};
  for (const x of xs) out[x] = (out[x] ?? 0) + 1;
  return Object.fromEntries(Object.entries(out).sort(([, p], [, q]) => q - p).map(([k, v]) => [k, round(v / Math.max(1, xs.length))]));
};
const summary = people.map((p) => {
  const t = w.thing(p)!;
  const ss = samples.get(p)!;
  const ms = meals.get(p)!;
  const mk = made.get(p)!;
  const deathAt = died.get(p);
  const lastMeal = ms.length ? ms[ms.length - 1]!.at : undefined;
  // 最後の窓: 死んだ人は最後の食事（無ければ初め）から死まで。生き残った人は終わりの windowDays 日。
  const from = deathAt !== undefined ? (lastMeal ?? 0) : until - windowDays * DAY;
  const to = deathAt ?? until;
  const win = ss.filter((s) => s.at > from + 1e-9 && s.at <= to + 1e-9);
  const stock = fieldStock.filter((s) => s.at > from + 1e-9 && s.at <= to + 1e-9).map((s) => s.n);
  const lost = losses.get(p)!;
  const lostIn = lost.filter((l) => l.at >= from - 1e-9 && l.at <= to + 1e-9);
  const winnersOf = (ls: Loss[]) => share(ls.flatMap((l) => l.winners.filter((x) => x !== p)));
  const schemaAt = (at: number | undefined) => (at === undefined ? undefined : ss.filter((s) => s.at <= at + 1e-9).at(-1)?.schema);
  const gruels = mk.map((m) => gruelFate.get(m.id)!.fate);
  const interrupted = [...processedItems.get(p)!].filter((id) => !completedItems.get(p)!.has(id));
  return {
    id: p,
    personality: { curiosity: round(Number(t.attr['affCuriosity'] ?? 0), 3), rest: round(Number(t.attr['affRest'] ?? 0), 4), social: t.attr['affSocial'] ?? 0 },
    alive: t.state['alive'] === 'yes',
    diedDay: deathAt !== undefined ? day(deathAt) : undefined,
    firstGruelDay: mk.length ? day(mk[0]!.at) : undefined,
    gruelMade: mk.length,
    gruelFate: share(gruels),
    meals: share(ms.map((m) => m.kind)),
    mealCount: ms.length,
    lastMealDay: lastMeal !== undefined ? day(lastMeal) : undefined,
    lastMealKind: ms.at(-1)?.kind,
    hoursFromLastMealToDeath: deathAt !== undefined ? round((deathAt - (lastMeal ?? 0)) / 60, 1) : undefined,
    picked: picked.get(p),
    pickLostToOthers: { total: lost.length, byKind: share(lost.map((l) => l.kind)), winners: winnersOf(lost) },
    processedItemsUnfinished: interrupted.length,
    schemaAtLastMeal: schemaAt(lastMeal),
    schemaAtEnd: ss.at(-1)?.schema,
    lastWindow: {
      fromDay: day(from),
      toDay: day(to),
      intents: share(win.map((s) => s.intent)),
      targets: share(win.map((s) => (s.target ? (kindOf.get(s.target) ?? s.target) : '-'))),
      fieldStock: stock.length ? { min: Math.min(...stock), mean: round(stock.reduce((x, y) => x + y, 0) / stock.length, 1), zeroShare: round(stock.filter((n) => n === 0).length / stock.length) } : undefined,
      heldMean: Object.fromEntries([...new Set(win.flatMap((s) => Object.keys(s.held)))].map((k) => [k, round(win.reduce((x, s) => x + (s.held[k] ?? 0), 0) / Math.max(1, win.length))])),
      pickLostToOthers: { total: lostIn.length, winners: winnersOf(lostIn) },
      nutrition: win.length ? { first: round(win[0]!.nutrition), last: round(win.at(-1)!.nutrition) } : undefined,
    },
    daily: Array.from({ length: Math.ceil(days) }, (_, d) => {
      const s = ss.filter((x) => x.at > d * DAY + 1e-9 && x.at <= (d + 1) * DAY + 1e-9);
      const e = s.at(-1);
      return { day: d + 1, nutrition: e ? round(e.nutrition) : undefined, meals: share(ms.filter((m) => m.at > d * DAY && m.at <= (d + 1) * DAY).map((m) => m.kind)), intents: share(s.map((x) => x.intent)), lost: lost.filter((l) => l.at > d * DAY && l.at <= (d + 1) * DAY).length, process: e?.schema };
    }),
  };
});
const dailyStock = Array.from({ length: Math.ceil(days) }, (_, d) => {
  const s = fieldStock.filter((x) => x.at > d * DAY + 1e-9 && x.at <= (d + 1) * DAY + 1e-9).map((x) => x.n);
  return s.length ? { day: d + 1, min: Math.min(...s), mean: round(s.reduce((x, y) => x + y, 0) / s.length, 1) } : undefined;
});
console.log(JSON.stringify({ scenario: config.name, days, seconds: round(seconds, 1), final: finalOf(w), fieldHolders: holders, fieldStockDaily: dailyStock, people: summary }, null, 1));

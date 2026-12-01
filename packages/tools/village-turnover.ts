// 個性の違う住民が入れ替わる村で、誰が技を見つけ、誰が受け継ぎ、最初に見つけた人が去った後にも使い続けたかを記録する
// （docs/DIALOGUE_NEXT_SESSION.md 対話7 第7往復）。世界にも心にも書かない。計測は一刻みごとの読み取りと、記録（ledger）の読み取りだけ。
// 使い方:
//   npx tsx packages/tools/village-turnover.ts draws <構成> <種>            … 引いた個性だけを出す（走らせない）
//   npx tsx packages/tools/village-turnover.ts run <構成> <伝わり方> <種> [来方] … 一走行の記録を JSON 一行で出す（約 4〜8 分）。来方は none（既定）か fruit4（果実 4 個を持って来る）
//     学び方（5 番目）は tick（既定。加工を刻みごとに数える）、bout（全員に札 affBout 1）、bout2（札 affBout 2）。対話8 第2往復
//   npx tsx packages/tools/village-turnover.ts trace <out.jsonl> <走行の名の一部> <人>  … 一人の読み取り（選び方・見たもの・加工の見込みの出来事）
//   npx tsx packages/tools/village-turnover.ts list                         … 走行の一覧（構成 伝わり方 種）
//   npx tsx packages/tools/village-turnover.ts sum <out.jsonl>              … まとめの表
// 並べて走らせる:
//   npx tsx packages/tools/village-turnover.ts list | xargs -P 12 -L 1 sh -c 'npx tsx packages/tools/village-turnover.ts run "$0" "$1" "$2"' > out.jsonl
// 構成: base（今の外れ値 1 人と保守的な人。入れ替わりで来る人は保守的）、random（最初の 4 人も来る人も同じ分布から引く。drawPersonality）。
// 伝わり方: watch（見た数えの重み 0.5）、teach（加えて、来た時に最も栄養の良い人の自分の数えを 0.5 倍の見た数えとして受け取る）。
import { readFileSync } from 'node:fs';
import { DAY, finalOf, textDigest, unitHash, type Relation, type Relations, type ThingId, type ThingSnapshot } from '../skeleton/index.js';
import { AffordanceMind, inspectEstimates } from '../skeleton/affordance.js';
import type { World } from '../skeleton/world.js';
import { PERSONALITY_DRAW, defaultCulture, drawPersonality, runVillageTurnover, villageOutcome, type VillageOptions } from '../skeleton/village.js';

/** 既存の入れ替わる村の時刻表: 12 日目から 4 日ごとに古い枠から交代し、44 日まで（新しい人は N1〜N8）。 */
const SCHEDULE = { start: 12, life: 16, days: 44 };
const N = 4;
const CHANNELS: Record<string, { social: number; teach: number }> = { watch: { social: 0.5, teach: 0 }, teach: { social: 0.5, teach: 0.5 } };
const COMPOSITIONS = ['base', 'random'];
const SEEDS = ['a', 'b', 'c'];
/** 手元を見分けられる距離の既定（affordance.ts の affWatch）。見る機会はこの内で数える。 */
const WATCH = 25;
const ACTS = new Set(['pick', 'process', 'eat']);
const SKILL_KINDS = new Set(['grain', 'gruel']);

function options(comp: string, channel: string, seed: string): VillageOptions {
  const c = CHANNELS[channel];
  if (!c || !COMPOSITIONS.includes(comp)) throw new Error(`unknown condition ${comp} ${channel}`);
  const o: VillageOptions = { n: N, outliers: comp === 'base' ? 1 : 0, need: 1, social: c.social, walk: 5, net: 1, follow: 1, seed };
  return comp === 'random' ? { ...o, personality: drawPersonality(o) } : o;
}

const ids = () => [...Array.from({ length: N }, (_, i) => `P${i + 1}`), ...Array.from({ length: (SCHEDULE.days - SCHEDULE.start) / (SCHEDULE.life / N) }, (_, i) => `N${i + 1}`)];
const round = (x: number, d = 2) => Number(x.toFixed(d));
const day = (at: number) => round(at / DAY);
const PERSONALITY_KEYS = ['affCuriosity', 'affRest', 'affSocial', 'affFollow'];
const personalityOf = (attr: Record<string, unknown>) => Object.fromEntries(PERSONALITY_KEYS.filter((k) => typeof attr[k] === 'number').map((k) => [k, round(attr[k] as number, 4)]));

/** 走らせずに、引いた個性を出す（基準は今の作りの値、無作為は drawPersonality）。一様数は village.ts と同じ（種 + id + 項目）。 */
function draws(comp: string, seed: string) {
  const o = options(comp, 'teach', seed);
  return ids().map((id, i) => {
    const spread = (what: string) => 0.5 + unitHash(`${seed}${id}:${what}`, 0);
    const base: Record<string, number> = comp === 'base' && i < o.outliers ? { affCuriosity: 0.6 * spread('curiosity') } : { affCuriosity: 0.05 * spread('curiosity'), affRest: 0.02 * spread('rest') };
    return { id, ...personalityOf({ affSocial: o.social ?? 0, affFollow: o.follow ?? 0, ...base, ...o.personality?.(id) }) };
  });
}

type Stage = 'knowsGrain' | 'knowsFieldGrain' | 'pickedGrain' | 'atHearthWithGrain' | 'intendProcess' | 'progressed' | 'made' | 'ateOwnGruel';
const STAGES: Stage[] = ['knowsGrain', 'knowsFieldGrain', 'pickedGrain', 'atHearthWithGrain', 'intendProcess', 'progressed', 'made', 'ateOwnGruel'];

/** 来た人が手に持って来る食べ物（対話7 第8往復）。none は今の来方。fruit4 は、扱いを知っている果実 4 個（歩く費用 5 倍で一日に要るほど）。 */
const ARRIVALS: Record<string, { def: string; count: number } | undefined> = { none: undefined, fruit4: { def: 'fruit', count: 4 } };

/** 第8往復の読み取り: 心の選び方（付いて行く相手）、本人の心象に届いた他人の行為、加工の見込みの出来事、数えの変わり目。 */
type Readout = {
  checked: number;
  consistent: number;
  /** 心が空腹と見た刻みの数（選ぶ段の hungry）。 */
  hungry: number;
  mode: Record<string, number>;
  leader: Record<string, number>;
  saw: Record<string, number>;
  sawBy: Record<string, number>;
  firsts: Record<string, number>;
  events: { at: number; ev: string; [k: string]: unknown }[];
};
const EVENT_CAP = 60;

/**
 * 加工の学び方（対話8 第2往復）。tick は今の刻みごとの数え。bout は全員に札 affBout 1（一回の終わりに入れ、早くやめた一回は下限として残す）。
 * bout2 は札 affBout 2（加えて、見込みの完成時間に届いた一回は、そこから失敗として入れる。第2往復の補足で足した）。
 */
const LEARNINGS: Record<string, number> = { tick: 0, bout: 1, bout2: 2 };

function run(comp: string, channel: string, seed: string, arrival = 'none', learning = 'tick') {
  const base = options(comp, channel, seed);
  if (!(arrival in ARRIVALS)) throw new Error(`unknown arrival ${arrival}`);
  if (!(learning in LEARNINGS)) throw new Error(`unknown learning ${learning}`);
  const o: VillageOptions = LEARNINGS[learning]! > 0 ? { ...base, personality: (id) => ({ ...base.personality?.(id), affBout: LEARNINGS[learning]! }) } : base;
  const tag = `turnover ${comp} ${channel} ${seed}${arrival === 'none' ? '' : ` ${arrival}`}${learning === 'tick' ? '' : ` ${learning}`}`;
  const culture = defaultCulture();
  const joinedAt = new Map<ThingId, number>(ids().slice(0, N).map((id) => [id, 0]));
  const joins: { id: ThingId; at: number; teacher?: ThingId; told: Relations }[] = [];
  const firsts = new Map<ThingId, Partial<Record<Stage, number>>>();
  const watched = new Map<ThingId, Map<ThingId, { ticks: number; first: number }>>();
  const snapshot = new Map<ThingId, { at: number; rel: Relations; attr: Record<string, unknown> }>();
  const losses = new Map<ThingId, number>();
  // 穀物の加工の意図を出した刻みを、炉の手の届く所で穀物を持っていたかで分ける（第7往復の結果を読むために足した記録）。
  const processTicks = new Map<ThingId, { atHearth: number; away: number }>();
  const mark = (p: ThingId, s: Stage, at: number) => {
    const f = firsts.get(p) ?? {};
    if (f[s] === undefined) f[s] = at;
    firsts.set(p, f);
  };
  const portable = (rel: Relations) => Object.fromEntries(Object.entries(rel).filter(([k]) => k.startsWith('aff:s:')).map(([k, e]) => [k, { ...e }]));
  let world: World | undefined;
  // ---- 第8往復の読み取り（世界にも心にも書かない） ----
  const mind = new AffordanceMind();
  const readouts = new Map<ThingId, Readout>();
  const readout = (id: ThingId): Readout => {
    let r = readouts.get(id);
    if (!r) readouts.set(id, (r = { checked: 0, consistent: 0, hungry: 0, mode: {}, leader: {}, saw: {}, sawBy: {}, firsts: {}, events: [] }));
    return r;
  };
  const firstOf = (r: Readout, key: string, at: number) => {
    if (r.firsts[key] === undefined) r.firsts[key] = at;
  };
  const note = (r: Readout, at: number, ev: string, detail: Record<string, unknown>) => {
    if (r.events.length < EVENT_CAP) r.events.push({ at, ev, ...detail });
  };
  type Prev = { intent: unknown; target: unknown; targetX: unknown; targetY: unknown; targetKind: string };
  const lastState = new Map<ThingId, Prev>();
  const prevOf = (w: World, t: ThingSnapshot): Prev => ({ intent: t.state['intent'], target: t.state['target'], targetX: t.state['targetX'], targetY: t.state['targetY'], targetKind: w.thing(String(t.state['target'] ?? ''))?.kind ?? '' });
  const told = new Map<ThingId, Relations>();
  const numOf = (e: Relation | undefined, f: string) => (typeof e?.[f] === 'number' ? (e[f] as number) : 0);
  /** 加工の型（穀物）の、本人がいま使っている見込み: 選ばれた文脈、この場所での成功の割合、試した数と成功の数、上の層の重み。 */
  const estimate = (t: ThingSnapshot) => {
    const e = inspectEstimates(t).schemas.find((x) => x.act === 'process' && x.kind === 'grain');
    return e ? { context: e.context ?? null, pHere: round(e.pHere, 3), n: round(e.n, 1), s: round(e.s, 1), weight: round(e.weight, 3), settled: e.settled } : null;
  };
  let tickStart = 0;
  // 下限として残したやめた一回（札 affBout のとき）: 人ごとの最後の値（回数と刻みの和）。
  const lowerSeen = new Map<ThingId, { n: number; t: number }>();
  // 穀物の加工の一回の終わり方（対話8 第3往復）: 期限（札 affBout 2 で、学びに入れ始める刻み）の前後 × 完成・やめた。
  // 期限の前にやめた一回は、穀物を持って炉の手の届く所にいた刻み（本人に見える、加工が進む条件）を別に数える。
  type BoutEnds = { doneBefore: number; doneAfter: number; quitBefore: number; quitAfter: number; quitBeforeTicks: number; quitBeforeHearthTicks: number };
  const boutEnds = new Map<ThingId, BoutEnds>();
  const openBout = new Map<ThingId, { ticks: number; hearth: number; over: boolean }>();
  const onTick = (w: World) => {
    world ??= w;
    const present = [...joinedAt.keys()].map((id) => w.thing(id)!).filter((t) => t && !snapshot.has(t.id));
    for (const t of present) {
      if (t.state['alive'] !== 'yes') {
        snapshot.set(t.id, { at: w.now, rel: portable(t.rel), attr: { ...t.attr } });
        continue;
      }
      const lb = t.rel['aff:lb:process:grain'];
      if (lb) lowerSeen.set(t.id, { n: Number(lb['n'] ?? 0), t: Number(lb['t'] ?? 0) });
      const held = w.attached(t.id).map((h) => h.kind);
      const grainSeen = Object.entries(t.rel).filter(([k, e]) => !k.startsWith('aff:') && e['kind'] === 'grain');
      if (grainSeen.length) mark(t.id, 'knowsGrain', w.now);
      // 穀物の源を知った: 畑に付いた穀物が心象にある（他人の手の穀物を見ただけでは、どこで採れるかは分からない。第7往復の結果を読むために足した段）。
      if (grainSeen.some(([, e]) => e['attachedTo'] === 'field')) mark(t.id, 'knowsFieldGrain', w.now);
      const atHearth = held.includes('grain') && w.distance(t.id, 'hearth') <= Number(t.attr['reach'] ?? 0);
      if (atHearth) mark(t.id, 'atHearthWithGrain', w.now);
      if (t.state['intent'] === 'process' && w.thing(String(t.state['target'] ?? ''))?.kind === 'grain') {
        mark(t.id, 'intendProcess', w.now);
        const pt = processTicks.get(t.id) ?? { atHearth: 0, away: 0 };
        if (atHearth) pt.atHearth += 1;
        else pt.away += 1;
        processTicks.set(t.id, pt);
      }
      // 見る機会: 手元を見分けられる距離の内で、他の人が穀物や粥に向けて採る・加工する・食べる意図を出していた刻み（見て学ぶ重みによらない）。
      for (const q of present) {
        if (q.id === t.id || q.state['alive'] !== 'yes' || !ACTS.has(String(q.state['intent'] ?? ''))) continue;
        if (!SKILL_KINDS.has(w.thing(String(q.state['target'] ?? ''))?.kind ?? '')) continue;
        if (w.distance(t.id, q.id) > Number(t.attr['affWatch'] ?? WATCH)) continue;
        const m = watched.get(t.id) ?? new Map();
        const e = m.get(q.id) ?? { ticks: 0, first: w.now };
        e.ticks += 1;
        m.set(q.id, e);
        watched.set(t.id, m);
      }
      // 心の選び方: この刻みの選ぶ段で見た写し（前の刻みの意図に戻した写し）から、選んだ元と付いて行く相手を読む。実際の意図と一致するかも数える。
      const r = readout(t.id);
      const prev = lastState.get(t.id);
      let mode: string | undefined;
      let leaderNow: string | undefined;
      if (prev) {
        const before = { ...t, state: { ...t.state, intent: prev.intent, target: prev.target, targetX: prev.targetX, targetY: prev.targetY } } as ThingSnapshot;
        const choice = mind.explain(before, tickStart);
        mode = choice.mode;
        leaderNow = choice.mode === 'rest' || choice.mode === 'follow' ? choice.leader : undefined;
        r.checked += 1;
        if (choice.hungry) {
          r.hungry += 1;
          firstOf(r, 'hungry', w.now);
        }
        const it = choice.intent;
        if (it.intent === t.state['intent'] && (it.target ?? '') === (t.state['target'] ?? '') && (it.targetX ?? 0) === (t.state['targetX'] ?? 0) && (it.targetY ?? 0) === (t.state['targetY'] ?? 0)) r.consistent += 1;
        r.mode[choice.mode] = (r.mode[choice.mode] ?? 0) + 1;
        if (choice.leader && (choice.mode === 'rest' || choice.mode === 'follow')) r.leader[choice.leader] = (r.leader[choice.leader] ?? 0) + 1;
      }
      // 本人の心象に届いた他人の行為: この刻みに見えた人のうち、手元を見分けられる距離（near）にいた人の意図・対象の種類・手の物。
      for (const [q, e] of Object.entries(t.rel)) {
        if (q.startsWith('aff:') || typeof e['intent'] !== 'string' || e['at'] !== tickStart) continue;
        const wr = t.rel[`aff:w:${q}`];
        if (!wr || wr['near'] !== 1) continue;
        const heldKinds = Object.keys(wr).filter((f) => f.startsWith('h.') && numOf(wr, f) > 0).map((f) => f.slice(2)).sort();
        const tk = typeof wr['tk'] === 'string' && wr['tk'] ? wr['tk'] : '-';
        const key = `${e['intent']}:${tk}${heldKinds.length ? `|${heldKinds.join('+')}` : ''}`;
        r.saw[key] = (r.saw[key] ?? 0) + 1;
        r.sawBy[q] = (r.sawBy[q] ?? 0) + 1;
        if (e['intent'] === 'process' && (tk === 'grain' || heldKinds.includes('grain'))) firstOf(r, 'sawProcessGrain', w.now);
        if (e['intent'] === 'pick' && (tk === 'grain' || tk === 'field')) firstOf(r, 'sawPickGrain', w.now);
        if (e['intent'] === 'eat' && heldKinds.includes('gruel')) firstOf(r, 'sawEatGruel', w.now);
      }
      // 数えの変わり目: 自分の成功（文脈の文化を引いた分）と、見て足した成功（教わった分を引いた分）が初めて正になった時刻。
      for (const [key, short] of [['aff:s:process:grain', 'process'], ['aff:s:pick:grain', 'pickGrain'], ['aff:s:eat:gruel', 'eatGruel']] as const) {
        const e = t.rel[key];
        if (!e) continue;
        if (numOf(e, 's') - numOf(culture[key], 's') > 1e-9) firstOf(r, `own:${short}`, w.now);
        if (numOf(e, 'os') - numOf(told.get(t.id)?.[key], 'os') > 1e-9) firstOf(r, `watched:${short}`, w.now);
      }
      // 加工の見込みの出来事: 穀物の源を初めて知った時、穀物の加工を始めた時、やめた・終えた時（そのときの見込みと、次の意図）。
      if (firsts.get(t.id)?.knowsFieldGrain === w.now) note(r, w.now, 'fieldGrainKnown', { estimate: estimate(t), mode, leader: leaderNow ?? null });
      const isProc = t.state['intent'] === 'process' && w.thing(String(t.state['target'] ?? ''))?.kind === 'grain';
      const wasProc = prev?.intent === 'process' && prev.targetKind === 'grain';
      const sameBout = isProc && wasProc && prev!.target === t.state['target'];
      if (wasProc && !sameBout) {
        const b = openBout.get(t.id);
        if (b) {
          const e = boutEnds.get(t.id) ?? { doneBefore: 0, doneAfter: 0, quitBefore: 0, quitAfter: 0, quitBeforeTicks: 0, quitBeforeHearthTicks: 0 };
          const done = !w.thing(String(prev!.target ?? ''));
          if (done) e[b.over ? 'doneAfter' : 'doneBefore'] += 1;
          else if (b.over) e.quitAfter += 1;
          else {
            e.quitBefore += 1;
            e.quitBeforeTicks += b.ticks;
            e.quitBeforeHearthTicks += b.hearth;
          }
          boutEnds.set(t.id, e);
          openBout.delete(t.id);
        }
      }
      if (isProc) {
        const b = sameBout ? (openBout.get(t.id) ?? { ticks: 0, hearth: 0, over: false }) : { ticks: 0, hearth: 0, over: false };
        b.ticks += 1;
        if (atHearth) b.hearth += 1;
        if (Number(t.rel['aff:pb']?.['over'] ?? 0) === 1) b.over = true;
        openBout.set(t.id, b);
      }
      if (wasProc && !sameBout) note(r, w.now, w.thing(String(prev!.target ?? '')) ? 'processQuit' : 'processDone', { estimate: estimate(t), next: t.state['intent'] ?? null, nextKind: w.thing(String(t.state['target'] ?? ''))?.kind ?? null, mode });
      if (isProc && !sameBout) note(r, w.now, 'processStart', { estimate: estimate(t), atHearth, mode });
      lastState.set(t.id, prevOf(w, t));
    }
    tickStart = w.now;
  };
  const started = performance.now();
  const r = runVillageTurnover(o, {
    ...SCHEDULE,
    teach: CHANNELS[channel]!.teach,
    onTick: (w) => {
      if (!world) {
        // 取り合いの負け（3a と同じ数え方）: 同じ物を狙った他人の要求が通り、自分の要求が退けられた採取。初めの一刻みの後から数える。
        w.watchResolution((_now, outcomes) => {
          const byItem = new Map<ThingId, { a: ThingId; factor: number }[]>();
          for (const x of outcomes) if (x.law === 'pick') byItem.set(x.b, [...(byItem.get(x.b) ?? []), { a: x.a, factor: x.factor }]);
          for (const claims of byItem.values()) {
            const winners = claims.filter((c) => c.factor >= 1 - 1e-9).map((c) => c.a);
            for (const c of claims) if (c.factor <= 1e-9 && winners.some((x) => x !== c.a)) losses.set(c.a, (losses.get(c.a) ?? 0) + 1);
          }
        });
      }
      onTick(w);
    },
    ...(ARRIVALS[arrival] ? { arrivalFood: ARRIVALS[arrival] } : {}),
    onJoin: (j) => {
      joinedAt.set(j.id, j.at);
      told.set(j.id, j.told);
      if (world) {
        const t = world.thing(j.id);
        if (t) lastState.set(j.id, prevOf(world, t));
      }
      joins.push({ ...j, told: portable(j.told) });
    },
  });
  const seconds = (performance.now() - started) / 1000;
  const w = r.world;
  const end = SCHEDULE.days * DAY;
  for (const id of joinedAt.keys()) if (!snapshot.has(id)) snapshot.set(id, { at: w.now, rel: portable(w.thing(id)!.rel), attr: { ...w.thing(id)!.attr } });

  // ---- 記録の読み取り ----
  const kindOf = new Map(w.query(() => true).map((t) => [t.id, t.kind] as [ThingId, string]));
  for (const e of w.ledger) if ('law' in e && e.effect.kind === 'spawn' && e.effect.id !== undefined) kindOf.set(e.effect.id, e.effect.def);
  const maker = new Map<ThingId, ThingId>();
  const made = new Map<ThingId, number[]>();
  const meals = new Map<ThingId, { at: number; kind: string; own: boolean }[]>();
  const left = new Map<ThingId, number>();
  const starved = new Map<ThingId, number>();
  for (const e of w.ledger) {
    if (!('law' in e)) continue;
    const a = e.a;
    if (e.law === 'seed' && e.effect.kind === 'die') left.set(e.effect.thing, e.at);
    if (e.law === 'starve' && e.effect.kind === 'die') starved.set(e.effect.thing, e.at);
    if (!joinedAt.has(a)) continue;
    if (e.law === 'pick' && e.effect.kind === 'reassign' && kindOf.get(e.effect.thing) === 'grain') mark(a, 'pickedGrain', e.at);
    if (e.law === 'process' && e.effect.kind === 'convert') mark(a, 'progressed', e.at);
    if (e.law === 'process' && e.effect.kind === 'spawn' && e.effect.id !== undefined) {
      mark(a, 'made', e.at);
      maker.set(e.effect.id, a);
      made.set(a, [...(made.get(a) ?? []), e.at]);
    }
    if (e.law === 'eat' && e.effect.kind === 'despawn') {
      const kind = kindOf.get(e.effect.thing) ?? '?';
      const own = kind === 'gruel' && maker.get(e.effect.thing) === a;
      if (own) mark(a, 'ateOwnGruel', e.at);
      meals.set(a, [...(meals.get(a) ?? []), { at: e.at, kind, own }]);
    }
  }

  // 来た時に持って来た食べ物の行方（第8往復）: 来た刻みにその人に付けた物ごとに、食べた（誰が）、腐った、しまった、終わりにまだあった。
  const arrivalOf = new Map<ThingId, ThingId>();
  for (const e of w.ledger) {
    if (!('law' in e) || e.law !== 'seed' || e.effect.kind !== 'spawn' || e.effect.id === undefined || e.effect.def !== ARRIVALS[arrival]?.def) continue;
    const holder = String(e.effect.state?.['attachedTo'] ?? '');
    if (joinedAt.has(holder) && Math.abs(joinedAt.get(holder)! - e.at) < 1e-9) arrivalOf.set(e.effect.id, holder);
  }
  const arrivalFate = new Map<ThingId, { count: number; eatenSelf: number; eatenOther: number; rotted: number; stowed: number; lastEatenDay: number | null }>();
  for (const holder of new Set(arrivalOf.values())) arrivalFate.set(holder, { count: [...arrivalOf.values()].filter((h) => h === holder).length, eatenSelf: 0, eatenOther: 0, rotted: 0, stowed: 0, lastEatenDay: null });
  for (const e of w.ledger) {
    if (!('law' in e)) continue;
    const item = e.effect.kind === 'despawn' || e.effect.kind === 'reassign' ? e.effect.thing : undefined;
    const holder = item !== undefined ? arrivalOf.get(item) : undefined;
    if (!holder) continue;
    const f = arrivalFate.get(holder)!;
    if (e.law === 'eat' && e.effect.kind === 'despawn') {
      if (e.a === holder) {
        f.eatenSelf += 1;
        f.lastEatenDay = round((e.at - joinedAt.get(holder)!) / DAY);
      } else f.eatenOther += 1;
    }
    if (e.law === 'rot' && e.effect.kind === 'despawn') f.rotted += 1;
    if (e.law === 'stow' && e.effect.kind === 'reassign') f.stowed += 1;
  }

  const cultureCounts = (k: string) => culture[k] ?? {};
  const num = (e: Relation | undefined, f: string) => (typeof e?.[f] === 'number' ? (e[f] as number) : 0);
  const people = [...joinedAt.entries()].map(([id, joined]) => {
    const snap = snapshot.get(id)!;
    const until = Math.min(left.get(id) ?? end, starved.get(id) ?? end, end);
    const reason = starved.has(id) && starved.get(id)! <= until + 1e-9 ? 'starved' : left.has(id) ? 'left' : 'end';
    const ms = (meals.get(id) ?? []).filter((m) => m.at >= joined - 1e-9 && m.at <= until + 1e-9);
    const times = [joined, ...ms.map((m) => m.at), until];
    let longest = 0;
    let longestOpen = false;
    for (let i = 1; i < times.length; i++) {
      const g = times[i]! - times[i - 1]!;
      if (g > longest + 1e-9) {
        longest = g;
        longestOpen = i === times.length - 1;
      }
    }
    const join = joins.find((j) => j.id === id);
    const counts: Record<string, Record<string, number>> = {};
    for (const [k, e] of Object.entries(snap.rel)) {
      const c = cultureCounts(k);
      const told = join?.told[k];
      const row = {
        own_n: round(num(e, 'n') - num(c, 'n')), own_s: round(num(e, 's') - num(c, 's')), own_u: round(num(e, 'u') - num(c, 'u')),
        taught_n: round(num(told, 'on')), taught_s: round(num(told, 'os')), taught_u: round(num(told, 'ou')),
        watched_n: round(num(e, 'on') - num(told, 'on')), watched_s: round(num(e, 'os') - num(told, 'os')), watched_u: round(num(e, 'ou') - num(told, 'ou')),
      };
      if (Object.values(row).some((v) => Math.abs(v) > 1e-9)) counts[k] = row;
    }
    const f = firsts.get(id) ?? {};
    const after = (at: number | undefined) => (at === undefined ? null : round((at - joined) / DAY));
    const seen = watched.get(id) ?? new Map();
    return {
      id,
      joinedDay: day(joined),
      endDay: day(until),
      endReason: reason,
      personality: personalityOf(snap.attr),
      firstOwnGruelMeal: after(f.ateOwnGruel),
      longestMealGapHours: round(longest / 60, 1),
      longestGapOpen: longestOpen,
      meals: ms.length,
      gruelMade: (made.get(id) ?? []).filter((at) => at >= joined - 1e-9 && at <= until + 1e-9).length,
      gruelEatenOwn: ms.filter((m) => m.own).length,
      gruelEatenOther: ms.filter((m) => m.kind === 'gruel' && !m.own).length,
      stages: Object.fromEntries(STAGES.map((s) => [s, after(f[s])])),
      watchOpportunity: { ticks: [...seen.values()].reduce((s, e) => s + e.ticks, 0), first: after(Math.min(...[...seen.values()].map((e) => e.first))) ?? null, by: Object.fromEntries([...seen.entries()].map(([q, e]) => [q, e.ticks])) },
      pickLostToOthers: losses.get(id) ?? 0,
      processTicks: processTicks.get(id) ?? { atHearth: 0, away: 0 },
      arrivalFood: arrivalFate.get(id) ?? null,
      lowerBounds: lowerSeen.get(id) ?? null,
      boutEnds: boutEnds.get(id) ?? null,
      readout: (() => {
        const rd = readouts.get(id);
        if (!rd) return null;
        return {
          consistent: `${rd.consistent}/${rd.checked}`,
          hungryTicks: rd.hungry,
          mode: rd.mode,
          leader: rd.leader,
          saw: Object.fromEntries(Object.entries(rd.saw).sort(([, a], [, b]) => b - a).slice(0, 12)),
          sawBy: rd.sawBy,
          firsts: Object.fromEntries(Object.entries(rd.firsts).map(([k, at]) => [k, after(at)])),
          events: rd.events.map((e) => ({ ...e, at: after(e.at) })),
        };
      })(),
      teacher: join?.teacher ?? null,
      counts,
      knowledge: { format: 'skeleton-knowledge/1', source: { scenario: tag, ledgerHash: '', person: id, at: snap.at, prefix: 'aff:s:' }, rel: snap.rel },
      personalityFile: { format: 'village-personality/1', draw: comp === 'random' ? PERSONALITY_DRAW : 'outlier-shy', source: { scenario: tag, person: id }, attr: personalityOf(snap.attr) },
    };
  });
  const final = finalOf(w);
  for (const p of people) p.knowledge.source.ledgerHash = final.ledgerHash;

  // ---- 村の物差し ----
  const firstMade = people.filter((p) => p.stages.made !== null).map((p) => ({ id: p.id, at: joinedAt.get(p.id)! + p.stages.made! * DAY })).sort((a, b) => a.at - b.at)[0];
  const firstMakerGone = firstMade ? people.find((p) => p.id === firstMade.id)!.endDay * DAY : undefined;
  const bounds: number[] = [];
  for (let t = SCHEDULE.start; t < SCHEDULE.days - 1e-9; t += SCHEDULE.life / N) bounds.push(t * DAY);
  bounds.push(end);
  const intervals = bounds.slice(0, -1).map((a, i) => {
    const b = bounds[i + 1]!;
    const eaters = [...meals.entries()].filter(([, ms]) => ms.some((m) => m.own && m.at >= a - 1e-9 && m.at < b - 1e-9)).map(([p]) => p).sort();
    return { fromDay: day(a), toDay: day(b), afterFirstMaker: firstMakerGone !== undefined && a >= firstMakerGone - 1e-9, ownGruelEaters: eaters };
  });
  const village = {
    firstMaker: firstMade ? { id: firstMade.id, day: day(firstMade.at) } : null,
    firstMakerGoneDay: firstMakerGone !== undefined ? day(firstMakerGone) : null,
    intervals,
    keptAtEnd: (intervals.at(-1)?.ownGruelEaters.length ?? 0) > 0,
    presentAtEnd: people.filter((p) => p.endReason === 'end').length,
    starved: people.filter((p) => p.endReason === 'starved').length,
    left: people.filter((p) => p.endReason === 'left').length,
  };
  return {
    tag, composition: comp, channel, seed, arrival, arrivalFood: ARRIVALS[arrival] ?? null, learning, draw: comp === 'random' ? PERSONALITY_DRAW : 'outlier-shy', schedule: SCHEDULE,
    cultureHash: textDigest(JSON.stringify(culture)), seconds: round(seconds, 1), final,
    joins: joins.map((j) => ({ id: j.id, day: day(j.at), teacher: j.teacher ?? null })),
    village, people,
    check: villageOutcome(w, r.people, culture),
  };
}

const [cmd, a1, a2, a3, a4, a5] = process.argv.slice(2);
if (cmd === 'draws') {
  console.log(JSON.stringify(draws(a1!, a2!)));
} else if (cmd === 'run') {
  console.log(JSON.stringify(run(a1!, a2!, a3!, a4 ?? 'none', a5 ?? 'tick')));
} else if (cmd === 'list') {
  for (const c of COMPOSITIONS) for (const ch of Object.keys(CHANNELS)) for (const s of SEEDS) console.log(`${c} ${ch} ${s}`);
} else if (cmd === 'sum') {
  type Run = ReturnType<typeof run>;
  const rows = readFileSync(a1!, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Run).sort((x, y) => (x.tag < y.tag ? -1 : 1));
  for (const r of rows) {
    const nc = r.people.filter((p) => p.id.startsWith('N'));
    const adopted = nc.filter((p) => p.firstOwnGruelMeal !== null);
    const marks = r.village.intervals.map((i) => (i.ownGruelEaters.length ? '○' : '×')).join('');
    console.log(`${r.tag.padEnd(26)} first ${r.village.firstMaker ? `${r.village.firstMaker.id}@${r.village.firstMaker.day}` : '-'} | newcomers ate own gruel ${adopted.length}/${nc.length} | starved ${r.village.starved} | intervals ${marks} | kept ${r.village.keptAtEnd ? 'yes' : 'no'} | ${r.seconds}s`);
  }
} else if (cmd === 'detail') {
  // 人ごとの一行: 個性（好奇心/見た数えの重み/付いて行くか）、来た日、終わり方、自分の粥を食べるまでの日数、到達した最後の段、見る機会、教え手、最長の途切れ。
  type Run = ReturnType<typeof run>;
  const rows = readFileSync(a1!, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Run).sort((x, y) => (x.tag < y.tag ? -1 : 1));
  for (const r of rows) {
    console.log(`## ${r.tag}  first ${r.village.firstMaker ? `${r.village.firstMaker.id}@${r.village.firstMaker.day}` : '-'}  intervals ${r.village.intervals.map((i) => i.ownGruelEaters.join('+') || '-').join(' | ')}`);
    for (const p of r.people) {
      const reached = STAGES.filter((s) => p.stages[s] !== null);
      const c = p.personality as Record<string, number>;
      console.log(
        `  ${p.id.padEnd(3)} c${(c['affCuriosity'] ?? 0).toFixed(2)} s${(c['affSocial'] ?? 0).toFixed(2)} f${c['affFollow'] ?? 0} | d${String(p.joinedDay).padStart(2)}→${String(p.endDay).padEnd(5)} ${p.endReason.padEnd(7)} | own gruel ${p.firstOwnGruelMeal ?? '-'} | last stage ${reached.at(-1) ?? '-'} | watch ${p.watchOpportunity.ticks}@${p.watchOpportunity.first ?? '-'} | teacher ${p.teacher ?? '-'} | gap ${p.longestMealGapHours}h${p.longestGapOpen ? '*' : ''} | lost ${p.pickLostToOthers} | meals ${p.meals} | field ${p.stages.knowsFieldGrain ?? '-'} | process at/away ${p.processTicks.atHearth}/${p.processTicks.away}`,
      );
    }
  }
} else if (cmd === 'trace') {
  type Run = ReturnType<typeof run>;
  const rows = readFileSync(a1!, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Run).filter((r) => r.tag.includes(a2!));
  for (const r of rows) {
    const p = r.people.find((x) => x.id === a3);
    if (!p) continue;
    const { knowledge: _k, personalityFile: _f, counts, ...rest } = p;
    void _k;
    void _f;
    console.log(`## ${r.tag} ${a3}`);
    console.log(JSON.stringify({ ...rest, readout: undefined }));
    console.log(JSON.stringify(Object.fromEntries(Object.entries(counts).filter(([k]) => /grain|gruel/.test(k)))));
    const rd = p.readout;
    if (!rd) continue;
    console.log(JSON.stringify({ consistent: rd.consistent, hungryTicks: rd.hungryTicks, mode: rd.mode, leader: rd.leader, sawBy: rd.sawBy, firsts: rd.firsts }));
    console.log(JSON.stringify(rd.saw));
    for (const e of rd.events) console.log('  ', JSON.stringify(e));
  }
} else {
  console.log('使い方: village-turnover.ts draws <base|random> <種> | run <base|random> <watch|teach> <種> [none|fruit4] [tick|bout|bout2] | list | sum <out.jsonl> | detail <out.jsonl> | trace <out.jsonl> <走行> <人>');
}

// 個性の違う住民が入れ替わる村で、誰が技を見つけ、誰が受け継ぎ、最初に見つけた人が去った後にも使い続けたかを記録する
// （docs/DIALOGUE_NEXT_SESSION.md 対話7 第7往復）。世界にも心にも書かない。計測は一刻みごとの読み取りと、記録（ledger）の読み取りだけ。
// 使い方:
//   npx tsx packages/tools/village-turnover.ts draws <構成> <種>            … 引いた個性だけを出す（走らせない）
//   npx tsx packages/tools/village-turnover.ts run <構成> <伝わり方> <種>    … 一走行の記録を JSON 一行で出す（約 4 分）
//   npx tsx packages/tools/village-turnover.ts list                         … 走行の一覧（構成 伝わり方 種）
//   npx tsx packages/tools/village-turnover.ts sum <out.jsonl>              … まとめの表
// 並べて走らせる:
//   npx tsx packages/tools/village-turnover.ts list | xargs -P 12 -L 1 sh -c 'npx tsx packages/tools/village-turnover.ts run "$0" "$1" "$2"' > out.jsonl
// 構成: base（今の外れ値 1 人と保守的な人。入れ替わりで来る人は保守的）、random（最初の 4 人も来る人も同じ分布から引く。drawPersonality）。
// 伝わり方: watch（見た数えの重み 0.5）、teach（加えて、来た時に最も栄養の良い人の自分の数えを 0.5 倍の見た数えとして受け取る）。
import { readFileSync } from 'node:fs';
import { DAY, finalOf, textDigest, unitHash, type Relation, type Relations, type ThingId } from '../skeleton/index.js';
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

function run(comp: string, channel: string, seed: string) {
  const o = options(comp, channel, seed);
  const tag = `turnover ${comp} ${channel} ${seed}`;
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
  const onTick = (w: World) => {
    world ??= w;
    const present = [...joinedAt.keys()].map((id) => w.thing(id)!).filter((t) => t && !snapshot.has(t.id));
    for (const t of present) {
      if (t.state['alive'] !== 'yes') {
        snapshot.set(t.id, { at: w.now, rel: portable(t.rel), attr: { ...t.attr } });
        continue;
      }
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
    }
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
    onJoin: (j) => {
      joinedAt.set(j.id, j.at);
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
    tag, composition: comp, channel, seed, draw: comp === 'random' ? PERSONALITY_DRAW : 'outlier-shy', schedule: SCHEDULE,
    cultureHash: textDigest(JSON.stringify(culture)), seconds: round(seconds, 1), final,
    joins: joins.map((j) => ({ id: j.id, day: day(j.at), teacher: j.teacher ?? null })),
    village, people,
    check: villageOutcome(w, r.people, culture),
  };
}

const [cmd, a1, a2, a3] = process.argv.slice(2);
if (cmd === 'draws') {
  console.log(JSON.stringify(draws(a1!, a2!)));
} else if (cmd === 'run') {
  console.log(JSON.stringify(run(a1!, a2!, a3!)));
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
} else {
  console.log('使い方: village-turnover.ts draws <base|random> <種> | run <base|random> <watch|teach> <種> | list | sum <out.jsonl> | detail <out.jsonl>');
}

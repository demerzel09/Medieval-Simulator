// 空振りのあとに何を確かめ直すか（docs/NEXT_SESSION.md の D3、latent-state-adaptation の比較案）。
// 使い方: npx tsx packages/tools/revisit.ts [--train 30] [--days 10] [--fruit 4] [--gap 3] [--variants 0:0,1:0,1:1] [--out 出力の場所] > 結果.json
//   穀物の場面（scenarios/novel-grain）で訓練した知識を持つ一人を、同じ場面に戻す。木は初めの --fruit 日だけ実り、
//   stop では以後ずっと実らない。gap では --gap 日の空白のあと、また実る（実る時期の札 seasonPeriod・seasonLength）。
//   どちらも空白が明けるまでは同じ世界なので、同じ初期経験と同じ最初の空振りを持つ。
//   比べる学び方は「affEmptyRevisit:affCheckLearn」の組。affEmptyRevisit は 0 なら空の再訪は増え方の推定に入らない（現行）、1 なら空だと確かめた
//   再訪を推定に入れる。affCheckLearn は 0 なら確かめに行く価値は離れた時間で12時間で満額に戻る（現行）、1 なら続いた空振りの数だけ戻る時間を倍々に延ばす。
// 測るもの（実が止まった時刻より後）: 木に着いた時刻と、そのときの木の実の数・増え方の見込み（aff:h:tree の g.fruit）、空の再訪の数、
//   木へ向かって歩いた時間と距離、実が戻った後に初めて実を採るまでの遅れ（gap）、別の食べ物（粥）を食べた時刻と数、最低の栄養、生死。
//   木へ向かう旅ごとに、心が実際に選んだ選択肢で理由を分ける: expect（実が付いていると見込む選択肢 pick:fruit）、check（種類の無い、確かめに行く
//   選択肢 pick:''）、ほかは心の選び方の種類（rest・follow・explore）。心の点数は AffordanceMind.explain で読む。判断の直前の写し（物の状態は
//   いまのままで、意図だけを前の刻みの値に戻したもの。心が書くのは意図だけなので、判断のときの入力と同じになる）から読み、
//   読んだ意図が実際の意図と一致したかを数える（consistent）。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { DAY, DT, HOUR, buildFromConfig, expandKnowledge, extractKnowledge, finalOf, registryOf, runConfig, type KnowledgeFile, type Recording, type ScenarioConfig } from '../skeleton/index.js';
import { AffordanceMind } from '../skeleton/affordance.js';

const args = process.argv.slice(2);
const valueOf = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const trainDays = Number(valueOf('train') ?? 30);
const days = Number(valueOf('days') ?? 10);
const fruitDays = Number(valueOf('fruit') ?? 4);
const gapDays = Number(valueOf('gap') ?? 3);
const variants = (valueOf('variants') ?? '0:0,1:0,1:1').split(',').map((v) => {
  const [emptyRevisit, checkLearn] = v.split(':').map(Number);
  return { emptyRevisit: emptyRevisit ?? 0, checkLearn: checkLearn ?? 0 };
});
type Variant = (typeof variants)[number];
const tag = (v: Variant) => `e${v.emptyRevisit}c${v.checkLearn}`;
const out = valueOf('out');
if (out) mkdirSync(out, { recursive: true });

const PERSON = 'P1';
const TREE = 'tree';
const scene = (name: string) => JSON.parse(readFileSync(new URL(`../../scenarios/${name}.json`, import.meta.url), 'utf8')) as ScenarioConfig;
const save = (file: string, data: unknown, gz = false) => {
  if (!out) return;
  const text = JSON.stringify(data, null, gz ? 0 : 1);
  writeFileSync(join(out, file), gz ? gzipSync(text) : text);
};
const round = (x: number, d = 2) => Number(x.toFixed(d));
const files = new Map<string, KnowledgeFile>();

// 訓練: 穀物の場面を trainDays 日。果実と穀物の型を知る人にする。
const trainConfig: ScenarioConfig = { ...scene('novel-grain'), name: 'revisit-train' };
save('revisit-train.json', trainConfig);
const train = runConfig(trainConfig, trainDays);
save('revisit-train.recording.json.gz', train.recording, true);
const knowledge = extractKnowledge(train.recording, PERSON);
files.set('revisit-train.knowledge.json', knowledge);
save('revisit-train.knowledge.json', knowledge);

/** 木の実る時期と、人の学び方を決めた設定。 */
function configOf(supply: 'stop' | 'gap', variant: Variant): ScenarioConfig {
  const base = scene('novel-grain');
  const season = { seasonPeriod: (supply === 'stop' ? 10000 : fruitDays + gapDays) * DAY, seasonStart: 0, seasonLength: fruitDays * DAY };
  return {
    ...base,
    name: `revisit-${supply}-${tag(variant)}`,
    description: `木は初めの ${fruitDays} 日だけ実り、${supply === 'stop' ? '以後ずっと実らない' : `${gapDays} 日の空白のあと、また実る`}。人は穀物の場面で ${trainDays} 日学んだ知識を持ち、空の再訪を推定に${variant.emptyRevisit > 0 ? '入れる' : '入れない（現行）'}。確かめに行く価値は${variant.checkLearn > 0 ? '続いた空振りの数だけ戻るのが遅れる' : '離れた時間で戻る（現行）'}。`,
    things: base.things.map((t) => {
      if (t.id === TREE) return { ...t, attr: { ...(t.attr ?? {}), ...season } };
      if (t.id === PERSON) return { ...t, attr: { ...(t.attr ?? {}), affEmptyRevisit: variant.emptyRevisit, affCheckLearn: variant.checkLearn }, knowledge: ['revisit-train.knowledge.json'] };
      return t;
    }),
  };
}

function runCondition(supply: 'stop' | 'gap', variant: Variant) {
  const config = configOf(supply, variant);
  save(`${config.name}.json`, config);
  const expanded = expandKnowledge(config, (f) => files.get(f));
  const w = buildFromConfig(expanded);
  const initial = w.save();
  const assigned = w.assignedMinds();
  const stopAt = fruitDays * DAY;
  const backAt = supply === 'gap' ? (fruitDays + gapDays) * DAY : Number.POSITIVE_INFINITY;
  const until = days * DAY;
  const arrivals: { day: number; fruit: number; g: number | null }[] = [];
  let wasAtTree = false;
  let towardTreeMinutes = 0;
  let towardTreeMeters = 0;
  let minNutrition = Number.POSITIVE_INFINITY;
  // 前の刻みの位置と意図（写しの値。物の状態は書き換わるので、数と文字列で持つ）。
  const posOf = () => {
    const t = w.thing(PERSON)!;
    const s = t.state;
    return { x: Number(s['x']), y: Number(s['y']), intent: String(s['intent'] ?? ''), target: String(s['target'] ?? ''), targetX: s['targetX'], targetY: s['targetY'] };
  };
  let last = posOf();
  const mind = new AffordanceMind();
  const trips: { day: number; reason: string; score: number; info: number; value: number; empties: number }[] = [];
  let consistent = 0;
  let firstSeenAfterBack: number | undefined;
  while (w.now + 1e-9 < until) {
    const step = Math.min(DT, until - w.now);
    w.tick(step);
    const p = w.thing(PERSON)!;
    const now = posOf();
    const atTree = w.distance(PERSON, TREE) <= Number(p.attr['reach'] ?? 0);
    if (w.now > stopAt && now.intent === 'move' && now.target === TREE && !(last.intent === 'move' && last.target === TREE)) {
      const before = { ...p, state: { ...p.state, intent: last.intent, target: last.target, targetX: last.targetX ?? 0, targetY: last.targetY ?? 0 } };
      const choice = mind.explain(before, w.now - step);
      if (choice.intent.intent === now.intent && (choice.intent.target ?? '') === now.target && (choice.intent.targetX ?? 0) === now.targetX && (choice.intent.targetY ?? 0) === now.targetY) consistent += 1;
      const b = choice.mode === 'option' ? choice.best : undefined;
      const reason = b ? (b.obj === 'fruit' ? 'expect' : b.obj === '' ? 'check' : `option:${b.act}:${b.obj}`) : choice.mode;
      trips.push({ day: round(w.now / DAY, 3), reason, score: round(choice.bestScore, 4), info: round(b?.info ?? 0, 4), value: round((b?.ready ?? 0) + (b?.raw ?? 0), 4), empties: Number(p.rel['aff:h:tree']?.['ce.fruit'] ?? 0) });
    }
    // 実が戻った後、本人の心象に木の実が初めて写った時刻（見た時刻。採った時刻とは別）。
    if (firstSeenAfterBack === undefined && w.now >= backAt && Object.values(p.rel).some((e) => e['attachedTo'] === TREE && e['kind'] === 'fruit')) firstSeenAfterBack = w.now;
    if (w.now > stopAt) {
      minNutrition = Math.min(minNutrition, Number(p.res['nutrition'] ?? 0));
      if (atTree && !wasAtTree) {
        const g = p.rel['aff:h:tree']?.['g.fruit'];
        arrivals.push({ day: round(w.now / DAY, 3), fruit: w.attached(TREE).filter((t) => t.kind === 'fruit').length, g: typeof g === 'number' ? round(g, 6) : null });
      }
      if (last.target === TREE && last.intent === 'move') {
        towardTreeMinutes += DT;
        towardTreeMeters += Math.hypot(now.x - last.x, now.y - last.y);
      }
    }
    wasAtTree = atTree;
    last = now;
    if (p.state['alive'] !== 'yes') break;
  }
  save(`${config.name}.recording.json.gz`, { format: 'skeleton-recording/2', scenario: expanded, registry: registryOf(expanded), assigned, dt: DT, until: w.now, initial, ledger: w.ledger.slice(), final: finalOf(w) } satisfies Recording, true);
  const kindOf = new Map(w.query(() => true).map((t) => [t.id, t.kind]));
  for (const e of w.ledger) if ('law' in e && e.effect.kind === 'spawn' && e.effect.id !== undefined) kindOf.set(e.effect.id, e.effect.def);
  const mine = w.ledger.filter((e) => 'law' in e && e.a === PERSON) as Extract<(typeof w.ledger)[number], { law: string }>[];
  const after = mine.filter((e) => e.at > stopAt);
  const eats = after.filter((e) => e.law === 'eat' && e.effect.kind === 'despawn').map((e) => ({ at: e.at, kind: kindOf.get((e.effect as { thing: string }).thing) }));
  const fruitPicks = mine.filter((e) => e.law === 'pick' && e.effect.kind === 'reassign' && kindOf.get((e.effect as { thing: string }).thing) === 'fruit').map((e) => e.at);
  const firstPickAfterBack = fruitPicks.find((at) => at >= backAt);
  const died = w.ledger.find((e) => 'law' in e && e.law === 'starve' && e.effect.kind === 'die' && e.effect.thing === PERSON)?.at;
  const emptyArrivals = arrivals.filter((a) => a.fruit === 0);
  return {
    supply,
    variant: tag(variant),
    alive: died === undefined,
    diedDay: died === undefined ? null : round(died / DAY),
    tripsToTreeAfterStop: trips.reduce<Record<string, number>>((m, t) => ({ ...m, [t.reason]: (m[t.reason] ?? 0) + 1 }), {}),
    tripsExplainedConsistently: `${consistent}/${trips.length}`,
    tripsDuringGapOrAfterStop: trips.filter((t) => t.day * DAY < backAt).reduce<Record<string, number>>((m, t) => ({ ...m, [t.reason]: (m[t.reason] ?? 0) + 1 }), {}),
    arrivalsAfterStop: arrivals.length,
    emptyArrivals: emptyArrivals.length,
    emptyArrivalsDuringGapOrAfterStop: arrivals.filter((a) => a.fruit === 0 && a.day * DAY < backAt).length,
    lastArrivalDay: arrivals.at(-1)?.day ?? null,
    towardTreeHours: round(towardTreeMinutes / HOUR, 1),
    towardTreeMeters: Math.round(towardTreeMeters),
    firstFruitSeenAfterReturnHours: supply === 'gap' ? (firstSeenAfterBack === undefined ? null : round((firstSeenAfterBack - backAt) / HOUR, 1)) : undefined,
    firstFruitPickAfterReturnHours: supply === 'gap' ? (firstPickAfterBack === undefined ? null : round((firstPickAfterBack - backAt) / HOUR, 1)) : undefined,
    checkIntervalsHours: arrivals.slice(1).map((a, i) => round(((a.day - arrivals[i]!.day) * DAY) / HOUR, 1)),
    maxEmptiesAtDeparture: trips.reduce((m, t) => Math.max(m, t.empties), 0),
    fruitPickedAfterReturn: supply === 'gap' ? fruitPicks.filter((at) => at >= backAt).length : undefined,
    eatenAfterStop: eats.reduce<Record<string, number>>((m, e) => ({ ...m, [e.kind ?? '?']: (m[e.kind ?? '?'] ?? 0) + 1 }), {}),
    firstGruelEatenAfterStopHours: (() => {
      const g = eats.find((e) => e.kind === 'gruel');
      return g ? round((g.at - stopAt) / HOUR, 1) : null;
    })(),
    minNutritionAfterStop: round(minNutrition),
    arrivals,
    trips,
  };
}

const conditions = [];
for (const supply of ['stop', 'gap'] as const)
  for (const variant of variants) {
    const r = runCondition(supply, variant);
    conditions.push(r);
    process.stderr.write(
      `${supply} ${tag(variant)}: alive ${r.alive} | trips before supply returns ${JSON.stringify(r.tripsDuringGapOrAfterStop)} (explained ${r.tripsExplainedConsistently}, max empties ${r.maxEmptiesAtDeparture}) | arrivals after stop ${r.arrivalsAfterStop} (empty ${r.emptyArrivals}, last day ${r.lastArrivalDay}) | toward tree ${r.towardTreeHours} h ${r.towardTreeMeters} m | ${supply === 'gap' ? `after return: first seen ${r.firstFruitSeenAfterReturnHours} h, first picked ${r.firstFruitPickAfterReturnHours} h (picked ${r.fruitPickedAfterReturn}) | ` : ''}eaten ${JSON.stringify(r.eatenAfterStop)} | min nutrition ${r.minNutritionAfterStop}\n`,
    );
  }
console.log(JSON.stringify({ trainDays, days, fruitDays, gapDays, knowledgeSource: knowledge.source, conditions }, null, 1));

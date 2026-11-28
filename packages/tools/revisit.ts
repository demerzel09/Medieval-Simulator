// 空振りのあとに何を確かめ直すか（docs/NEXT_SESSION.md の D3、latent-state-adaptation の比較案）。
// 使い方: npx tsx packages/tools/revisit.ts [--train 30] [--days 10] [--fruit 4] [--gap 3] [--variants 0,1] [--out 出力の場所] > 結果.json
//   穀物の場面（scenarios/novel-grain）で訓練した知識を持つ一人を、同じ場面に戻す。木は初めの --fruit 日だけ実り、
//   stop では以後ずっと実らない。gap では --gap 日の空白のあと、また実る（実る時期の札 seasonPeriod・seasonLength）。
//   どちらも空白が明けるまでは同じ世界なので、同じ初期経験と同じ最初の空振りを持つ。
//   比べる学び方は、人の札 affEmptyRevisit（0: 空の再訪は増え方の推定に入らない（現行）、1: 空だと確かめた再訪を推定に入れる）。
// 測るもの（実が止まった時刻より後）: 木に着いた時刻と、そのときの木の実の数・増え方の見込み（aff:h:tree の g.fruit）、空の再訪の数、
//   木へ向かって歩いた時間と距離、実が戻った後に初めて実を採るまでの遅れ（gap）、別の食べ物（粥）を食べた時刻と数、最低の栄養、生死。
//   木へ向かう旅ごとに、出発の刻みの表出に何があったかで理由を分ける: expect（実が付いていると見込む選択肢 pick:fruit に値がある）、
//   check（種類の無い、確かめに行く選択肢 pick:'' だけ）、other（ほか。付いて行く、探すなど）。心は表出から最も点数の高いものを選ぶので、
//   expect の選択肢があれば、それが選ばれたとは限らないが、見込みが木へ向かう理由になりえた旅として数える。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { DAY, DT, HOUR, buildFromConfig, expandKnowledge, extractKnowledge, finalOf, registryOf, runConfig, type KnowledgeFile, type Recording, type ScenarioConfig } from '../skeleton/index.js';
import { readOptions } from '../skeleton/affordance.js';

const args = process.argv.slice(2);
const valueOf = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const trainDays = Number(valueOf('train') ?? 30);
const days = Number(valueOf('days') ?? 10);
const fruitDays = Number(valueOf('fruit') ?? 4);
const gapDays = Number(valueOf('gap') ?? 3);
const variants = (valueOf('variants') ?? '0,1').split(',').map(Number);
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
function configOf(supply: 'stop' | 'gap', variant: number): ScenarioConfig {
  const base = scene('novel-grain');
  const season = { seasonPeriod: (supply === 'stop' ? 10000 : fruitDays + gapDays) * DAY, seasonStart: 0, seasonLength: fruitDays * DAY };
  return {
    ...base,
    name: `revisit-${supply}-v${variant}`,
    description: `木は初めの ${fruitDays} 日だけ実り、${supply === 'stop' ? '以後ずっと実らない' : `${gapDays} 日の空白のあと、また実る`}。人は穀物の場面で ${trainDays} 日学んだ知識を持ち、空の再訪を推定に${variant > 0 ? '入れる' : '入れない（現行）'}。`,
    things: base.things.map((t) => {
      if (t.id === TREE) return { ...t, attr: { ...(t.attr ?? {}), ...season } };
      if (t.id === PERSON) return { ...t, attr: { ...(t.attr ?? {}), affEmptyRevisit: variant }, knowledge: ['revisit-train.knowledge.json'] };
      return t;
    }),
  };
}

function runCondition(supply: 'stop' | 'gap', variant: number) {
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
    return { x: Number(t.state['x']), y: Number(t.state['y']), intent: String(t.state['intent'] ?? ''), target: String(t.state['target'] ?? '') };
  };
  let last = posOf();
  const trips: { day: number; reason: 'expect' | 'check' | 'other' }[] = [];
  while (w.now + 1e-9 < until) {
    w.tick(Math.min(DT, until - w.now));
    const p = w.thing(PERSON)!;
    const now = posOf();
    const atTree = w.distance(PERSON, TREE) <= Number(p.attr['reach'] ?? 0);
    if (w.now > stopAt && now.intent === 'move' && now.target === TREE && !(last.intent === 'move' && last.target === TREE)) {
      const opts = readOptions(p.rel).filter((o) => o.target === TREE && o.intent === 'move');
      const reason = opts.some((o) => o.obj === 'fruit' && o.ready + o.raw > 1e-9) ? 'expect' : opts.some((o) => o.obj === '' && o.info > 0) ? 'check' : 'other';
      trips.push({ day: round(w.now / DAY, 3), reason });
    }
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
    variant,
    alive: died === undefined,
    diedDay: died === undefined ? null : round(died / DAY),
    tripsToTreeAfterStop: trips.reduce<Record<string, number>>((m, t) => ({ ...m, [t.reason]: (m[t.reason] ?? 0) + 1 }), {}),
    tripsDuringGapOrAfterStop: trips.filter((t) => t.day * DAY < backAt).reduce<Record<string, number>>((m, t) => ({ ...m, [t.reason]: (m[t.reason] ?? 0) + 1 }), {}),
    arrivalsAfterStop: arrivals.length,
    emptyArrivals: emptyArrivals.length,
    emptyArrivalsDuringGapOrAfterStop: arrivals.filter((a) => a.fruit === 0 && a.day * DAY < backAt).length,
    lastArrivalDay: arrivals.at(-1)?.day ?? null,
    towardTreeHours: round(towardTreeMinutes / HOUR, 1),
    towardTreeMeters: Math.round(towardTreeMeters),
    firstFruitPickAfterReturnHours: supply === 'gap' ? (firstPickAfterBack === undefined ? null : round((firstPickAfterBack - backAt) / HOUR, 1)) : undefined,
    fruitPickedAfterReturn: supply === 'gap' ? fruitPicks.filter((at) => at >= backAt).length : undefined,
    eatenAfterStop: eats.reduce<Record<string, number>>((m, e) => ({ ...m, [e.kind ?? '?']: (m[e.kind ?? '?'] ?? 0) + 1 }), {}),
    firstGruelEatenAfterStopHours: (() => {
      const g = eats.find((e) => e.kind === 'gruel');
      return g ? round((g.at - stopAt) / HOUR, 1) : null;
    })(),
    minNutritionAfterStop: round(minNutrition),
    arrivals,
  };
}

const conditions = [];
for (const supply of ['stop', 'gap'] as const)
  for (const variant of variants) {
    const r = runCondition(supply, variant);
    conditions.push(r);
    process.stderr.write(
      `${supply} v${variant}: alive ${r.alive} | trips before supply returns ${JSON.stringify(r.tripsDuringGapOrAfterStop)} | arrivals after stop ${r.arrivalsAfterStop} (empty ${r.emptyArrivals}, last day ${r.lastArrivalDay}) | toward tree ${r.towardTreeHours} h ${r.towardTreeMeters} m | ${supply === 'gap' ? `first fruit after return ${r.firstFruitPickAfterReturnHours} h (picked ${r.fruitPickedAfterReturn}) | ` : ''}eaten ${JSON.stringify(r.eatenAfterStop)} | min nutrition ${r.minNutritionAfterStop}\n`,
    );
  }
console.log(JSON.stringify({ trainDays, days, fruitDays, gapDays, knowledgeSource: knowledge.source, conditions }, null, 1));

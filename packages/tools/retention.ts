// 一人で技能の転用と保持を測る（docs/NEXT_SESSION.md「個体の転用・保持試験」、docs/DIALOGUE_NEXT_SESSION.md 対話2・3）。
// 使い方: npx tsx packages/tools/retention.ts [--train 30] [--branch 30] [--return 10] [--metas 0,3] [--out 出力の場所] > 結果.json
//   上の層（affMeta）ごとに: 穀物の場面（scenarios/novel-grain）で訓練 → 心象の効き目の型（aff:s:）を知識のファイルに取り出す →
//   追加経験なし・普通の大麦（novel-barley）・速い大麦（novel-barley-fast）で同じ日数 → 知識を取り出す → 果実のない穀物の場面（novel-grain-nofruit）に戻す。
//   各走行は設定と知識のファイルから組む。--out を渡すと、設定（知識のファイルを挙げた形）・知識のファイル・記録（展開した設定を含む）を書き、
//   `npm run scenario -- run 設定` と `verify 記録` で一つずつ再現できる。
// 復帰の走行で測るもの: 段ごとの初めの時刻（穀物を採る、穀物を持って炉のそばに着く、加工を始める、粥ができる、粥を食べる。未到達は null）、
//   加工の続き（加工の意図が続いた区間と、粥ができずに終わった区間）、実りの無い試しの増え、最低の栄養、生死。
//   心の見込みは inspectEstimates（記憶の規則と同じ estimator）で、復帰の始めと終わりに読む: 行為ごとの粘り、型ごとの選ばれた文脈とそれが復帰先にあるか、settled。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { DAY, DT, HOUR, buildFromConfig, expandKnowledge, extractKnowledge, finalOf, registryOf, runConfig, type KnowledgeFile, type Recording, type ScenarioConfig, type World } from '../skeleton/index.js';
import { inspectEstimates, type EstimateReport } from '../skeleton/affordance.js';

const args = process.argv.slice(2);
const valueOf = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const trainDays = Number(valueOf('train') ?? 30);
const branchDays = Number(valueOf('branch') ?? 30);
const returnDays = Number(valueOf('return') ?? 10);
const metas = (valueOf('metas') ?? '0,3').split(',').map(Number);
const out = valueOf('out');
if (out) mkdirSync(out, { recursive: true });

const PERSON = 'P1';
const scene = (name: string) => JSON.parse(readFileSync(new URL(`../../scenarios/${name}.json`, import.meta.url), 'utf8')) as ScenarioConfig;
/** 設定の人に、属性の上書きと知識のファイルを足す。名に条件を添える。 */
const withPerson = (c: ScenarioConfig, name: string, attr: Record<string, number>, knowledge?: string): ScenarioConfig => ({
  ...c,
  name,
  things: c.things.map((t) => (t.id === PERSON ? { ...t, attr: { ...(t.attr ?? {}), ...attr }, ...(knowledge ? { knowledge: [knowledge] } : {}) } : t)),
});
const files = new Map<string, KnowledgeFile>();
const save = (file: string, data: unknown, gz = false) => {
  if (!out) return;
  const text = JSON.stringify(data, null, gz ? 0 : 1);
  writeFileSync(join(out, file), gz ? gzipSync(text) : text);
};
/** 設定を書き（知識のファイルを挙げた形）、展開して走らせ、記録を書く。 */
const run = (config: ScenarioConfig, days: number): { world: World; recording: Recording } => {
  save(`${config.name}.json`, config);
  const r = runConfig(expandKnowledge(config, (f) => files.get(f)), days);
  save(`${config.name}.recording.json.gz`, r.recording, true);
  return r;
};
const keep = (file: string, k: KnowledgeFile) => {
  files.set(file, k);
  save(file, k);
};
const round = (x: number, d = 2) => Number(x.toFixed(d));
const hours = (at: number | undefined, from: number) => (at === undefined ? null : round((at - from) / HOUR, 1));

/** 心象の型の違い: 足された型と、数えが変わった型。 */
function diffKnowledge(a: KnowledgeFile['rel'], b: KnowledgeFile['rel']) {
  const added = Object.keys(b).filter((k) => !(k in a)).sort();
  const changed = Object.keys(b).filter((k) => k in a && JSON.stringify(a[k]) !== JSON.stringify(b[k])).sort();
  return { added, changed };
}

/** 世界にある、または生まれうる種類（置いた物の種類と、その実る物・加工してできる物）。文脈が復帰先にあるかを見るため。 */
function kindsIn(w: World): Set<string> {
  const kinds = new Set(w.query(() => true).map((t) => t.kind));
  for (let i = 0; i < 2; i++)
    for (const k of [...kinds]) {
      const d = w.def(k);
      for (const a of ['bears', 'becomes']) if (typeof d.attr[a] === 'string') kinds.add(d.attr[a] as string);
    }
  return kinds;
}

/** 見込みの読み取りを、結果の形にまとめる（文脈が復帰先にあるか、を添える）。 */
function summarizeEstimates(r: EstimateReport, kinds: Set<string>) {
  const present = (c: string) => (c.startsWith('held:') ? kinds.has(c.slice(5)) : kinds.has(c));
  return {
    patience: Object.fromEntries(Object.entries(r.actions).map(([a, x]) => [a, x.patience])),
    schemas: r.schemas.map((s) => ({
      type: `${s.act}:${s.kind}`,
      n: s.n,
      s: s.s,
      settled: s.settled,
      weight: round(s.weight),
      pHere: round(s.pHere, 3),
      ...(s.context ? { context: s.context.c, pWith: round(s.context.pWith, 3), pWithout: round(s.context.pWithout, 3), contextInReturnScene: present(s.context.c) } : {}),
    })),
  };
}

/** 復帰の走行: 刻みごとに読み、段の時刻と加工の続きを測る。 */
function runReturn(config: ScenarioConfig) {
  save(`${config.name}.json`, config);
  const expanded = expandKnowledge(config, (f) => files.get(f));
  const w = buildFromConfig(expanded);
  const initial = w.save();
  const assigned = w.assignedMinds();
  const kinds = kindsIn(w);
  const start = summarizeEstimates(inspectEstimates(w.thing(PERSON)!), kinds);
  const futile = () => Object.entries(w.thing(PERSON)!.rel).reduce((sum, [k, e]) => sum + (k.startsWith('aff:s:') && e['s'] === 0 ? Number(e['n'] ?? 0) : 0), 0);
  const futileStart = futile();
  const hearths = w.query((t) => 'hearth' in t.attr).map((t) => t.id);
  const t0 = w.now;
  const until = t0 + returnDays * DAY;
  let atHearthWithGrain: number | undefined;
  let minNutrition = Number.POSITIVE_INFINITY;
  const bouts: { from: number; to: number }[] = [];
  let bout: { from: number; to: number } | undefined;
  while (w.now + 1e-9 < until) {
    w.tick(Math.min(DT, until - w.now));
    const p = w.thing(PERSON)!;
    minNutrition = Math.min(minNutrition, Number(p.res['nutrition'] ?? 0));
    const holdsGrain = w.attached(PERSON).some((t) => t.kind === 'grain');
    if (atHearthWithGrain === undefined && holdsGrain && hearths.some((h) => w.distance(PERSON, h) <= Number(p.attr['reach'] ?? 0))) atHearthWithGrain = w.now;
    if (p.state['intent'] === 'process') {
      bout ??= { from: w.now, to: w.now };
      bout.to = w.now;
    } else if (bout) {
      bouts.push(bout);
      bout = undefined;
    }
    if (p.state['alive'] !== 'yes') break;
  }
  if (bout) bouts.push(bout);
  // 記録（runConfig と同じ形）。死んで止めたときは、その時刻までの記録になる。
  save(`${config.name}.recording.json.gz`, { format: 'skeleton-recording/2', scenario: expanded, registry: registryOf(expanded), assigned, dt: DT, until: w.now, initial, ledger: w.ledger.slice(), final: finalOf(w) } satisfies Recording, true);
  const kindOf = new Map(w.query(() => true).map((t) => [t.id, t.kind]));
  for (const e of w.ledger) if ('law' in e && e.effect.kind === 'spawn' && e.effect.id !== undefined) kindOf.set(e.effect.id, e.effect.def);
  const mine = w.ledger.filter((e) => 'law' in e && e.a === PERSON && e.at >= t0) as Extract<(typeof w.ledger)[number], { law: string }>[];
  const first = (pred: (e: (typeof mine)[number]) => boolean) => mine.find(pred)?.at;
  const made = mine.filter((e) => e.law === 'process' && e.effect.kind === 'spawn').map((e) => e.at);
  const eaten = mine.filter((e) => e.law === 'eat' && e.effect.kind === 'despawn' && kindOf.get(e.effect.thing) === 'gruel').map((e) => e.at);
  const died = w.ledger.find((e) => 'law' in e && e.law === 'starve' && e.effect.kind === 'die' && e.effect.thing === PERSON)?.at;
  // 加工の区間のうち、その区間の間（終わりの刻みを含む）に粥ができなかったもの。
  const interrupted = bouts.filter((b) => !made.some((at) => at >= b.from - DT - 1e-9 && at <= b.to + DT + 1e-9)).length;
  return {
    alive: died === undefined,
    diedDay: died === undefined ? null : round((died - t0) / DAY),
    stages: {
      pickGrain: hours(first((e) => e.law === 'pick' && e.effect.kind === 'reassign' && kindOf.get(e.effect.thing) === 'grain'), t0),
      atHearthWithGrain: hours(atHearthWithGrain, t0),
      processStart: hours(first((e) => e.law === 'process' && e.effect.kind === 'convert'), t0),
      gruelMade: hours(made[0], t0),
      gruelEaten: hours(eaten[0], t0),
    },
    gruelMade: made.length,
    gruelEaten: eaten.length,
    processBouts: bouts.length,
    processBoutsWithoutGruel: interrupted,
    futileTicksAdded: futile() - futileStart,
    minNutrition: round(minNutrition),
    estimatesAtStart: start,
    estimatesAtEnd: summarizeEstimates(inspectEstimates(w.thing(PERSON)!), kinds),
  };
}

const result: Record<string, unknown> = { trainDays, branchDays, returnDays, metas, conditions: [] as unknown[] };
const started = performance.now();
for (const meta of metas) {
  const train = run(withPerson(scene('novel-grain'), `retention-m${meta}-train`, { affMeta: meta }), trainDays);
  const kTrain = extractKnowledge(train.recording, PERSON);
  keep(`retention-m${meta}-train.knowledge.json`, kTrain);
  for (const [branch, sceneName] of [['none', undefined], ['barley', 'novel-barley'], ['barley-fast', 'novel-barley-fast']] as const) {
    let k = kTrain;
    let kFile = `retention-m${meta}-train.knowledge.json`;
    let branchInfo: Record<string, unknown> | undefined;
    if (sceneName) {
      const b = run(withPerson(scene(sceneName), `retention-m${meta}-${branch}`, { affMeta: meta }, kFile), branchDays);
      k = extractKnowledge(b.recording, PERSON);
      kFile = `retention-m${meta}-${branch}.knowledge.json`;
      keep(kFile, k);
      const made = b.world.ledger.filter((e) => 'law' in e && e.a === PERSON && e.law === 'process' && e.effect.kind === 'spawn');
      branchInfo = {
        alive: b.world.thing(PERSON)?.state['alive'] === 'yes',
        gruelMade: made.length,
        firstGruelHours: made.length ? round(made[0]!.at / HOUR, 1) : null,
        knowledgeChange: diffKnowledge(kTrain.rel, k.rel),
        estimatesAtEnd: summarizeEstimates(inspectEstimates(b.world.thing(PERSON)!), kindsIn(b.world)),
      };
    }
    const back = runReturn(withPerson(scene('novel-grain-nofruit'), `retention-m${meta}-${branch}-return`, { affMeta: meta }, kFile));
    (result['conditions'] as unknown[]).push({ meta, branch, branchRun: branchInfo ?? null, return: back });
    process.stderr.write(
      `m${meta} ${branch.padEnd(11)} return: alive ${back.alive} died ${back.diedDay} | stages ${JSON.stringify(back.stages)} | gruel ${back.gruelMade}/${back.gruelEaten} | bouts ${back.processBouts} (no gruel ${back.processBoutsWithoutGruel}) | futile +${back.futileTicksAdded} | patience ${JSON.stringify(back.estimatesAtStart.patience)}\n`,
    );
  }
}
result['seconds'] = round((performance.now() - started) / 1000, 1);
console.log(JSON.stringify(result, null, 1));

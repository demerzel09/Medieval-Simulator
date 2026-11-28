// 設定のファイルから世界を走らせ、記録のファイルに残し、記録から再現できるかを確かめる。
// 使い方: npm run scenario -- run scenarios/season-forest.json [--days 日] [--record 出力.json.gz]
//           設定から走らせ、付いた心の名と版、記録の内訳、心を持つ物の生死を出す。--record で記録のファイル（設定・部品の名と版・付いた心・初期状態・記録・最後の要約）を書く。
//           札 mind に登録されていない心の名を持つ物があれば、最初の刻みの前に止まる。
//           置く物の knowledge に挙げた知識のファイルは、設定のファイルの場所から読んで心象に展開し、展開した設定を記録に入れる（記録は知識のファイルなしで確かめられる）。
//         npm run scenario -- knowledge 記録.json.gz --person P1 [--at 日] [--prefix aff:s:] > 知識.json
//           記録を時刻（既定は終わり）まで再生し、その人の心象のうち名が prefix で始まる項目を、出所（設定の名・記録の要約・人・時刻）付きの知識のファイルに書き出す。
//         npm run scenario -- expand 設定.json > 展開した設定.json
//           知識のファイルを心象に展開した設定を書き出す（知識の実値を含み、それだけで走らせられる）。
//         npm run scenario -- verify 記録.json.gz
//           部品（法則・感覚・記憶・心）の版がいまのコードと同じか、記録から再生して最後の状態と記録が同じか、設定から走らせ直して記録が同じかを確かめる。
//           心の版を残していない旧形式（skeleton-recording/1）の記録は、心の名だけを比べる。
//         npm run scenario -- export 場面の名 > scenarios/名.json
//           構築関数で作った場面を、設定のファイルに書き出す（fruit-one・fruit-two・placed-village・grain-naive・grain-knows・season-orchard・season-forest・
//           novel-grain・novel-barley・novel-barley-fast・novel-grain-nofruit）。村は village:条件:種（例 village:near_1out_solo:a。条件は packages/skeleton/village.ts の villageConditions）。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { buildFromConfig, buildFruitScenario, buildGrainScenario, buildPlacedScenario, buildSeasonScenario, expandKnowledge, exportConfig, extractKnowledge, finalOf, readRecording, registryMismatch, replayRecording, runConfig, DAY, UNRECORDED } from '../skeleton/index.js';
import type { Recording, ScenarioConfig, World } from '../skeleton/index.js';
import { barleyDef, buildNovel } from '../skeleton/novel.js';
import { buildVillage, villageConditions } from '../skeleton/village.js';

const [command, target, ...rest] = process.argv.slice(2);
const valueOf = (name: string) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : undefined;
};
const readJson = <T>(path: string): T => {
  const bytes = readFileSync(path);
  return JSON.parse((path.endsWith('.gz') ? gunzipSync(bytes) : bytes).toString('utf8')) as T;
};
/** 設定のファイルを読み、知識のファイル（設定のファイルの場所からの道のり）を心象に展開する。 */
const readConfig = (path: string): ScenarioConfig => expandKnowledge(readJson<ScenarioConfig>(path), (file) => readJson(resolve(dirname(path), file)));

/** 構築関数で作った世界を、名・説明・部品の組・日数を添えて設定に書き出す。 */
const fromWorld = (world: World, base: Omit<ScenarioConfig, 'format' | 'things' | 'defs'>): ScenarioConfig => exportConfig(world, base);

/** 書き出せる場面。構築関数の世界を書き出すか、書き出した設定を変える（定義の上書き、物を除く）。 */
const scenes: Record<string, () => ScenarioConfig> = {
  'fruit-one': () => fromWorld(buildFruitScenario().world, { name: 'fruit-one', description: '一本の木（40m 先）と家と採取者一人。', modules: ['fruit'], world: { days: 30 } }),
  'fruit-two': () => fromWorld(buildFruitScenario({ persons: 2 }).world, { name: 'fruit-two', description: '一本の木を採取者二人で使う。', modules: ['fruit'], world: { days: 30 } }),
  'placed-village': () => fromWorld(buildPlacedScenario().world, { name: 'placed-village', description: '家 3・木 3・採取者 5 を任意の座標に置いただけの村。', modules: ['fruit'], world: { days: 30 } }),
  'grain-naive': () => fromWorld(buildGrainScenario().world, { name: 'grain-naive', description: '実の足りない木と穀物の畑と炉。穀物が粥になると知らない人。', modules: ['fruit', 'grain'], world: { days: 30 } }),
  'grain-knows': () => fromWorld(buildGrainScenario({ knows: true }).world, { name: 'grain-knows', description: '同じ場所で、穀物が炉で粥になると知っている人（違いは心象の知識だけ）。', modules: ['fruit', 'grain'], world: { days: 30 } }),
  'season-orchard': () =>
    fromWorld(buildSeasonScenario({ treesPerForest: 1, ripenPerHour: 0.25 }).world, { name: 'season-orchard', description: '実る時期の違う三種の木が森ごとに一本。巡回者 2・採取者 2。', modules: ['fruit', 'season'], world: { days: 72 } }),
  'season-forest': () =>
    fromWorld(buildSeasonScenario({ persons: [{ id: 'P1', def: 'patroller' }, { id: 'P2', def: 'patroller', attr: { kindRate: 0, learnRate: 0.5 } }], spreadDays: 3, lifespanDays: 24, sowPerDay: 2 }).world, {
      name: 'season-forest',
      description: '三種の木の森が六つ（7 本ずつ）。木は種をまき、寿命 24 日（0.5〜1.5 倍）で枯れる。木ごとに毎年同じ時期の違い ±3 日。巡回者は二段で覚える P1 と一本ずつ覚える P2。',
      modules: ['fruit', 'season'],
      world: { days: 72 },
    }),
  'novel-grain': () =>
    fromWorld(buildNovel('grain').world, { name: 'novel-grain', description: '実の少ない木と穀物の畑と炉。加工を知らない試作の心の人（learner）が、試して穀物を炉で粥にすることを見つけるか。', modules: ['novel'], world: { days: 30 } }),
  'novel-barley': () =>
    fromWorld(buildNovel('barley').world, { name: 'novel-barley', description: '穀物の場面の畑が大麦の畑。大麦は穀物と同じく量 1 を 1 時間で粥にできるが、見た目が違う。技能の転用・保持の試験で、穀物の後に挟む経験（普通の大麦）。', modules: ['novel'], world: { days: 30 } }),
  'novel-barley-fast': () => ({
    ...fromWorld(buildNovel('barley').world, { name: 'novel-barley-fast', description: '穀物の場面の畑が大麦の畑。大麦は量 1 を 0.1 時間（約 2 刻み）で粥にできる（穀物は 1 時間）。技能の転用・保持の試験で、穀物の後に挟む経験。', modules: ['novel'], world: { days: 30 } }),
    defs: [{ ...barleyDef, attr: { ...barleyDef.attr, work: 0.1 } }],
  }),
  'novel-grain-nofruit': () => {
    const c = fromWorld(buildNovel('grain').world, { name: 'novel-grain-nofruit', description: '穀物の場面から実の木と実を除いた場面。食べる手段は穀物を炉で粥にすることだけ。技能の転用・保持の試験で、知識を持って戻る場面。', modules: ['novel'], world: { days: 30 } });
    return { ...c, things: c.things.filter((t) => t.id !== 'tree' && t.state?.['attachedTo'] !== 'tree') };
  },
};

/** 村の場面 village:条件:種（例 village:near_1out_solo:a）。設定の名は village-条件-種（_ は -）。 */
function villageScene(target: string): ScenarioConfig | undefined {
  const [, cond, seed] = target.split(':');
  const o = cond ? villageConditions[cond] : undefined;
  if (!o || !seed) return undefined;
  const learn = o.compare ? '見て学び、比べる' : o.social ? '見て学ぶ' : '見ない';
  return fromWorld(buildVillage({ ...o, seed }).world, {
    name: `village-${cond!.replaceAll('_', '-')}-${seed}`,
    description: `4 人の村（${cond}、個性の種 ${seed}）。炉は${o.hearth ? `(${o.hearth.join(', ')})` : '家の脇'}、外れ値 ${o.outliers} 人、学び方は${learn}。果実は 10 日だけ実り、その後は穀物を炉で粥にするしかない。`,
    modules: ['novel', 'social'],
    world: { days: 30 },
  });
}

function summary(w: World) {
  const counts: Record<string, number> = {};
  for (const e of w.ledger) {
    const k = 'law' in e ? `${e.law}:${e.effect.kind}` : `event:${e.event}`;
    counts[k] = (counts[k] ?? 0) + 1;
  }
  const minded = w.query((t) => typeof t.attr['mind'] === 'string');
  const lives = minded.map((t) => {
    const died = w.ledger.find((e) => 'law' in e && e.law === 'starve' && e.a === t.id);
    return `${t.id} (${t.kind}) ${t.state['alive'] === 'yes' ? 'alive' : `died day ${died ? (died.at / DAY).toFixed(1) : '?'}`}`;
  });
  return { counts, lives };
}

// 設定や記録の誤り（登録されていない心の名など）は、スタックではなく一行で知らせる。
try {
  if (command === 'run' && target) {
    const config = readConfig(target);
    const days = valueOf('days') !== undefined ? Number(valueOf('days')) : undefined;
    const started = performance.now();
    const { world: end, recording: rec } = runConfig(config, days);
    const elapsed = performance.now() - started;
    const { counts, lives } = summary(end);
    console.log(`# ${config.name ?? target}: ${config.description ?? ''}`);
    console.log(`days ${rec.until / DAY}, dt ${rec.dt} min, things at end ${rec.final.things}, ledger ${rec.final.ledger}, elapsed ${elapsed.toFixed(0)} ms`);
    console.log(`minds: ${Object.entries(rec.assigned ?? {}).map(([id, m]) => `${id} ${m.mind}@${m.version}`).join(', ') || 'none'}`);
    console.log(`ledger: ${JSON.stringify(counts)}`);
    for (const l of lives) console.log(l);
    const out = valueOf('record');
    if (out) {
      const text = JSON.stringify(rec);
      writeFileSync(out, out.endsWith('.gz') ? gzipSync(text) : text);
      console.log(`recorded ${out} (${(text.length / 1e6).toFixed(1)} MB as JSON)`);
    }
  } else if (command === 'verify' && target) {
    const rec = readRecording(readJson<unknown>(target));
    const mismatch = registryMismatch(rec);
    const mindVersions = rec.registry.minds.some((m) => m.version === UNRECORDED) ? 'mind names only (versions not recorded in this older recording)' : 'mind versions';
    console.log(mismatch.length ? `registry differs: ${mismatch.join(', ')}` : `registry: same laws, senses, memories and ${mindVersions}`);
    const replayed = finalOf(replayRecording(rec));
    const same = (a: Recording['final'], b: Recording['final']) => a.thingsHash === b.thingsHash && a.ledgerHash === b.ledgerHash;
    console.log(`replay from the recording: ${same(replayed, rec.final) ? 'state and ledger identical' : `DIFFERENT ${JSON.stringify(replayed)} vs ${JSON.stringify(rec.final)}`}`);
    const rerun = buildFromConfig(rec.scenario);
    rerun.run(rec.until, rec.dt);
    console.log(`rerun from the scenario: ${same(finalOf(rerun), rec.final) ? 'state and ledger identical' : 'DIFFERENT'}`);
    if (mismatch.length || !same(replayed, rec.final) || !same(finalOf(rerun), rec.final)) process.exit(1);
  } else if (command === 'knowledge' && target && valueOf('person')) {
    const rec = readRecording(readJson<unknown>(target));
    const at = valueOf('at') !== undefined ? Number(valueOf('at')) * DAY : rec.until;
    process.stdout.write(JSON.stringify(extractKnowledge(rec, valueOf('person')!, at, valueOf('prefix') ?? 'aff:s:'), null, 2) + '\n');
  } else if (command === 'expand' && target) {
    process.stdout.write(JSON.stringify(readConfig(target), null, 2) + '\n');
  } else if (command === 'export' && target && (scenes[target] || villageScene(target))) {
    const config = scenes[target]?.() ?? villageScene(target)!;
    process.stdout.write(JSON.stringify(config, null, 2) + '\n');
  } else {
    console.error(`usage: run <scenario.json> [--days N] [--record out.json.gz] | verify <recording.json.gz> | knowledge <recording.json.gz> --person ID [--at days] [--prefix aff:s:] | expand <scenario.json> | export <${Object.keys(scenes).join(' | ')} | village:条件:種>`);
    process.exit(1);
  }
} catch (e) {
  console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}

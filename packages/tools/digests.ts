// 振る舞いが同一かを確かめる要約（コードを組み直す前と後で比べる。docs/STATUS.md 第52回）。
// 要約を JSON で出す: scenarios/ 直下に置いてある設定（2026-11-28 に 10 個。scenarios/village/ は含めない）を全日数走らせた最後の状態・記録・計測の数と、
// その記録からの再生、新しい事物の 7 つの世界 × 上の層 0・3 を 10 日、村を 14 日、人の入れ替わる村を 20 日。事物の値（心象を含む）と記録は要約の文字列で比べる。
// 設定のファイルを足すと項目が増えるので、前後で比べるときは同じ設定の一覧で走らせる。
// 使い方（2 分ほど。npm の見出しが出力に混じるので npx tsx で走らせる）:
//   npx tsx packages/tools/digests.ts > before.json   … 組み直す前
//   npx tsx packages/tools/digests.ts > after.json    … 組み直した後
//   diff before.json after.json                       … 何も出なければ同一
import { readdirSync, readFileSync } from 'node:fs';
import { finalOf, replayRecording, runConfig } from '../skeleton/scenario.js';
import { runNovel, type NovelName } from '../skeleton/novel.js';
import { runVillage, runVillageTurnover } from '../skeleton/village.js';

const out: Record<string, unknown> = {};
const dir = new URL('../../scenarios/', import.meta.url);
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const { world, recording } = runConfig(JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
  out[`scenario ${f}`] = recording.final;
  out[`replay ${f}`] = finalOf(replayRecording(recording));
  out[`stats ${f}`] = world.stats;
}
const novels: NovelName[] = ['fruit', 'grain', 'grainApart', 'barley', 'oak', 'nut', 'gall'];
for (const name of novels) for (const meta of [0, 3]) out[`novel ${name} m${meta}`] = finalOf(runNovel(name, 10, { attr: { affMeta: meta } }).world);
out['village'] = finalOf(runVillage({ n: 4, outliers: 1, need: 1, social: 0.5, compare: 1, walk: 5, net: 1, follow: 1 }, 14).world);
out['turnover'] = finalOf(runVillageTurnover({ n: 3, outliers: 1, need: 1, social: 0.5 }, { start: 12, life: 6, days: 20, teach: 1, teachPlaces: true }).world);
console.log(JSON.stringify(out, null, 1));

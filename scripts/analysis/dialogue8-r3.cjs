// 対話8 第3往復の集計（docs/DIALOGUE_NEXT_SESSION.md#dialogue-8-3-implementation、docs/STATUS.md#action-duration-prototype）。
// 12 組の対照: 今の数え方（刻みごと = turnover/v4 の none）と、終わる条件つきの一回ごと（affBout 2 = bout/r3 の bout2）。
// 入力の記録は artifacts/recordings/ の下にあり、git には入らない。リポジトリのルートで次のように作り直してから、
// `node scripts/analysis/dialogue8-r3.cjs` を実行する（1 走行あたり約 6 分）。
//   for comp in base random; do for ch in watch teach; do for s in a b c; do
//     npx tsx packages/tools/village-turnover.ts run $comp $ch $s none tick  > artifacts/recordings/turnover/v4/run-$comp-$ch-$s-none.json
//     npx tsx packages/tools/village-turnover.ts run $comp $ch $s none bout2 > artifacts/recordings/bout/r3/run-$comp-$ch-$s-bout2.json
//   done; done; done
// 試作の 2 組（base watch b、random watch c）は、第2往復で走らせた artifacts/recordings/bout/run-<組>-bout2.json と
// 記録の要約（ledgerHash）が一致するかも確かめる。この 2 本は上の r3 の 2 本を写せば足りる。
const fs = require('fs');
const V4 = 'artifacts/recordings/turnover/v4', R3 = 'artifacts/recordings/bout/r3', R2 = 'artifacts/recordings/bout';
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const PILOT = new Set(['base watch b', 'random watch c']);
const stats = (r) => {
  const nc = r.people.filter((p) => p.id.startsWith('N'));
  const own = nc.filter((p) => p.firstOwnGruelMeal !== null);
  const kept = own.filter((p) => p.endReason !== 'starved');
  const marks = r.village.intervals.map((i) => (i.ownGruelEaters.length ? '○' : '×')).join('');
  let rediscover = 0;
  for (let i = 1; i < marks.length; i++) if (marks[i] === '○' && marks.slice(0, i).includes('×')) { if (marks[i - 1] === '×') rediscover++; }
  let flip = 0;
  for (const p of r.people) {
    let open = null;
    for (const e of p.readout.events) {
      if (e.ev === 'processStart') open = e;
      else if ((e.ev === 'processQuit' || e.ev === 'processDone') && open) {
        if (open.atHearth && e.ev === 'processQuit' && !(e.estimate && e.estimate.context && e.estimate.context.c === 'hearth')) { flip++; break; }
        open = null;
      }
    }
  }
  const away = nc.map((p) => p.processTicks.away);
  const be = { doneBefore: 0, doneAfter: 0, quitBefore: 0, quitAfter: 0, quitBeforeTicks: 0, quitBeforeHearthTicks: 0 };
  for (const p of r.people) if (p.boutEnds) for (const k of Object.keys(be)) be[k] += p.boutEnds[k];
  return { own: own.length, kept: kept.length, marks, on: [...marks].filter((m) => m === '○').length, last: marks.at(-1) === '○', rediscover, starved: r.village.starved, flip, awayMin: Math.min(...away), awayMax: Math.max(...away), be };
};
const rows = [];
for (const comp of ['base', 'random']) for (const ch of ['watch', 'teach']) for (const s of ['a', 'b', 'c']) {
  const key = `${comp} ${ch} ${s}`;
  const tick = load(`${V4}/run-${comp}-${ch}-${s}-none.json`);
  const bout = load(`${R3}/run-${comp}-${ch}-${s}-bout2.json`);
  let pilotSame = null;
  if (PILOT.has(key)) pilotSame = load(`${R2}/run-${comp}-${ch}-${s}-bout2.json`).final.ledgerHash === bout.final.ledgerHash;
  rows.push({ key, pilot: PILOT.has(key), pilotSame, tick: stats(tick), bout: stats(bout) });
}
for (const r of rows) {
  const t = r.tick, b = r.bout;
  console.log(`${r.key.padEnd(15)}${r.pilot ? ' *' : '  '} own ${t.own}→${b.own} kept ${t.kept}→${b.kept} | ${t.marks}→${b.marks} (○ ${t.on}→${b.on}, last ${t.last ? 'y' : 'n'}→${b.last ? 'y' : 'n'}, rediscover ${t.rediscover}→${b.rediscover}) | starved ${t.starved}→${b.starved} | flip ${t.flip}→${b.flip} | away/newcomer ${t.awayMin}-${t.awayMax}→${b.awayMin}-${b.awayMax} | bout2 ends ${JSON.stringify(b.be)}${r.pilotSame === null ? '' : ` | pilot ledger same ${r.pilotSame}`}`);
}
const sum = (sel, side, f) => rows.filter(sel).reduce((a, r) => a + f(r[side]), 0);
for (const [label, sel] of [['watch all', (r) => r.key.includes('watch')], ['watch new (no pilot)', (r) => r.key.includes('watch') && !r.pilot], ['teach all', (r) => r.key.includes('teach')], ['base teach', (r) => r.key.startsWith('base teach')], ['random teach', (r) => r.key.startsWith('random teach')], ['base watch', (r) => r.key.startsWith('base watch')], ['random watch', (r) => r.key.startsWith('random watch')]]) {
  console.log(`${label.padEnd(22)} own ${sum(sel, 'tick', (x) => x.own)}→${sum(sel, 'bout', (x) => x.own)} kept ${sum(sel, 'tick', (x) => x.kept)}→${sum(sel, 'bout', (x) => x.kept)} ○ ${sum(sel, 'tick', (x) => x.on)}→${sum(sel, 'bout', (x) => x.on)} last ${sum(sel, 'tick', (x) => (x.last ? 1 : 0))}→${sum(sel, 'bout', (x) => (x.last ? 1 : 0))} starved ${sum(sel, 'tick', (x) => x.starved)}→${sum(sel, 'bout', (x) => x.starved)} flip ${sum(sel, 'tick', (x) => x.flip)}→${sum(sel, 'bout', (x) => x.flip)}`);
}
const tot = { doneBefore: 0, doneAfter: 0, quitBefore: 0, quitAfter: 0, quitBeforeTicks: 0, quitBeforeHearthTicks: 0 };
for (const r of rows) for (const k of Object.keys(tot)) tot[k] += r.bout.be[k];
console.log('bout2 ends total', JSON.stringify(tot));

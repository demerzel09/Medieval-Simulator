// 経験の量が選択に届くかの一場面（docs/DIALOGUE_NEXT_SESSION.md 対話7 第4往復で事前に決めた作りと値）。
// 使う: npx tsx packages/tools/category-choice.ts [--json 出力.json]
//   訓練: 台本の棚 rack1 の A を 8 回加工する（行為は方式によらない）。選択: 棚 rackA・rackM・rackZ（A・M・Z を 4 個ずつ）から、選ぶ心（ChoiceMind）が
//   表出だけを読んで選ぶ。変換は全方式で共通（categories.ts の judge。K = 1、β = 0.1、τ = 0.5 と 1.0）。やめた素材は脇置き bin へしまう。
//   読むもの: 訓練の直後の各棚の次の個体の d・w・q・D・L・点数と最初に選んだ棚、選んだ順と一回ごとの結果、食べた数、やめた回数と費やした刻み。
//   確かめ: 訓練の終わりまでの出来事の列（選び始めた刻みの意図を除く）が全方式で一致すること。
import { writeFileSync } from 'node:fs';
import { DT, buildFromConfig, textDigest, type PlacedThing, type ScenarioConfig } from '../skeleton/index.js';
import { inspectCategories, judge, type Judgement } from '../skeleton/categories.js';
import { METHODS, placeMaterial, type MethodSpec } from './categories.js';

export const CHOICE_METHODS: MethodSpec[] = [...METHODS.slice(0, 3), { label: 'split 途中判定', method: 'split', attr: { catEarly: true } }, ...METHODS.slice(3)];
export const TAUS = [0.5, 1.0];
const RACKS: [rack: string, material: string, prefix: string][] = [
  ['rackA', 'matA', 'a'],
  ['rackM', 'matB2', 'm'],
  ['rackZ', 'matZ', 'z'],
];
const SHORT: Record<string, string> = { matA: 'A', matB2: 'M', matZ: 'Z' };

export function choiceConfig(spec: MethodSpec, tau: number): ScenarioConfig {
  const things: PlacedThing[] = [
    { id: 'nature', def: 'nature' },
    { id: 'hearth', def: 'hearth', x: 0, y: 1 },
    { id: 'rack1', def: 'rack', x: 1, y: 0 },
    { id: 'rackA', def: 'rack', x: -1, y: 0 },
    { id: 'rackM', def: 'rack', x: 0, y: -1 },
    { id: 'rackZ', def: 'rack', x: -1, y: -1 },
    { id: 'bin', def: 'bin', x: 1, y: -1 },
    {
      id: 'P1',
      def: 'tester',
      x: 0,
      y: 0,
      attr: { mind: 'choose', catMethod: spec.method, scriptFrom: 'rack1', chooseFrom: RACKS.map(([r]) => r).join('|'), chooseBin: 'bin', chooseTol: tau, ...(spec.attr ?? {}) },
    },
  ];
  for (let i = 1; i <= 8; i++) things.push(placeMaterial(`s${String(i).padStart(3, '0')}`, 'matA', 'rack1'));
  for (const [rack, material, prefix] of RACKS) for (let i = 1; i <= 4; i++) things.push(placeMaterial(`${prefix}${String(i).padStart(3, '0')}`, material, rack));
  return { format: 'skeleton-scenario/1', name: `category-choice-${spec.method}`, modules: ['categories'], world: { dt: DT, days: 6 }, things };
}

export interface ChoiceBout {
  at: number;
  id: string;
  material: string;
  outcome: 'done' | 'quit' | 'lost';
  ticks: number;
}
export interface ChoiceResult {
  trainingLedger: string;
  choiceAt: number;
  atStart: Record<string, Judgement & { id: string }>;
  firstRack: string;
  bouts: ChoiceBout[];
  eaten: number;
  quits: number;
  quitTicks: number;
  endAt: number;
  finished: boolean;
}

export function runChoice(spec: MethodSpec, tau: number): ChoiceResult {
  const config = choiceConfig(spec, tau);
  const materialOf = new Map(config.things.filter((t) => t.def.startsWith('mat')).map((t) => [t.id, t.def]));
  const w = buildFromConfig(config);
  const racks = RACKS.map(([r]) => r);
  const seen = new Map<string, { n: number; sum: number; inc: number; part: number }>();
  const bouts: ChoiceBout[] = [];
  let choiceAt = -1;
  let trainingLedger = '';
  let firstRack = '';
  const atStart: ChoiceResult['atStart'] = {};
  let finished = false;
  let scanned = 0;
  for (let i = 0; i < 6 * 144; i++) {
    w.tick(DT);
    const p = w.thing('P1')!;
    const rep = inspectCategories(p);
    for (const r of rep.individuals) {
      const b = seen.get(r.id) ?? { n: 0, sum: 0, inc: 0, part: 0 };
      if (r.n > b.n) bouts.push({ at: w.now, id: r.id, material: materialOf.get(r.id) ?? '?', outcome: 'done', ticks: r.sum - b.sum });
      if (r.inc > b.inc) bouts.push({ at: w.now, id: r.id, material: materialOf.get(r.id) ?? '?', outcome: w.thing(r.id)?.state['attachedTo'] === 'bin' ? 'quit' : 'lost', ticks: r.part - b.part });
      seen.set(r.id, { n: r.n, sum: r.sum, inc: r.inc, part: r.part });
    }
    const intent = p.state['intent'];
    // 最初の選択: 出来事の列で、選ぶ棚を相手にした最初の意図（この刻みの心が出したもの。人の状態に現れるのは次の刻み）。
    for (; choiceAt < 0 && scanned < w.ledger.length; scanned++) {
      const e = w.ledger[scanned]!;
      if (!('event' in e) || e.event !== 'intend' || e.person !== 'P1' || !racks.includes(String(e.target ?? ''))) continue;
      choiceAt = e.at;
      // それより前の出来事の列（方式で変わる最初のものを含まない）。
      trainingLedger = textDigest(JSON.stringify(w.ledger.slice(0, scanned)));
      firstRack = String(e.target);
      for (const rack of racks) {
        const first = Object.entries(p.rel)
          .filter(([id, e]) => !id.startsWith('cat:') && e['attachedTo'] === rack)
          .map(([id]) => id)
          .sort()[0];
        if (first) atStart[rack] = { id: first, ...judge(p, first) };
      }
    }
    if (choiceAt >= 0 && w.now - choiceAt > 4 * 24 * 60) break;
    const left = w.query((t) => racks.includes(String(t.state['attachedTo'])) || t.state['attachedTo'] === 'P1').length;
    if (choiceAt >= 0 && left === 0 && intent === 'idle') {
      finished = true;
      break;
    }
  }
  const choice = bouts.filter((b) => choiceAt >= 0 && b.at > choiceAt);
  const quits = choice.filter((b) => b.outcome === 'quit');
  return {
    trainingLedger,
    choiceAt,
    atStart,
    firstRack,
    bouts: choice,
    eaten: choice.filter((b) => b.outcome === 'done').length,
    quits: quits.length,
    quitTicks: quits.reduce((s, b) => s + b.ticks, 0),
    endAt: w.now,
    finished,
  };
}

// ---- 走らせて表にする ----

const f1 = (v: number) => (Number.isFinite(v) ? (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1)) : '—');
const f2 = (v: number) => (!Number.isFinite(v) ? '—' : v > 0 && v < 0.05 ? v.toExponential(0) : v.toFixed(2));
/** 選んだ順を、続く同じ結果をまとめて書く（A7 は完了 7 刻み、M✕11 は 11 刻みでやめた）。 */
function order(bouts: ChoiceBout[]): string {
  const items = bouts.map((b) => `${SHORT[b.material] ?? b.material}${b.outcome === 'done' ? '' : b.outcome === 'quit' ? '✕' : '?'}${b.ticks}`);
  const out: string[] = [];
  for (let i = 0; i < items.length; ) {
    let j = i;
    while (j < items.length && items[j] === items[i]) j++;
    out.push(j - i > 1 ? `${items[i]}×${j - i}` : items[i]!);
    i = j;
  }
  return out.join(' ');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const jsonAt = args.indexOf('--json');
  const all: Record<string, Record<string, ChoiceResult>> = {};
  const lines: string[] = [];
  for (const tau of TAUS) {
    const results = new Map<string, ChoiceResult>();
    for (const spec of CHOICE_METHODS) results.set(spec.label, runChoice(spec, tau));
    all[`tau=${tau}`] = Object.fromEntries(results);
    const ledgers = new Set([...results.values()].map((r) => r.trainingLedger));
    lines.push(`## τ = ${tau}`);
    lines.push(`訓練の終わりまでの出来事の列: ${ledgers.size === 1 ? '全方式で一致' : `不一致（${ledgers.size}通り）`}。選び始めた時刻: ${[...new Set([...results.values()].map((r) => r.choiceAt))].join('/')} 分`);
    lines.push('');
    lines.push('訓練の直後、各棚の次の個体（d 見込み / w 経験の量 / q / L 続ける上限 / 点数）:');
    lines.push('');
    lines.push('| 方式 | A | M | Z | 最初の棚 |');
    lines.push('|---|---|---|---|---|');
    for (const [label, r] of results) {
      const cell = (rack: string) => {
        const j = r.atStart[rack];
        return j ? `${f1(j.d)} / ${f2(j.w)} / ${f2(j.q)} / ${f1(j.limit)} / ${f2(j.score)}` : '—';
      };
      lines.push(`| ${label} | ${cell('rackA')} | ${cell('rackM')} | ${cell('rackZ')} | ${r.firstRack} |`);
    }
    lines.push('');
    lines.push('| 方式 | 選んだ順（数は刻み、✕はやめた） | 食べた数 | やめた回数（刻み） | 棚が空くまで |');
    lines.push('|---|---|---|---|---|');
    for (const [label, r] of results) lines.push(`| ${label} | ${order(r.bouts)} | ${r.eaten} | ${r.quits}（${r.quitTicks}） | ${r.finished ? `${((r.endAt - r.choiceAt) / 60).toFixed(1)} 時間` : 'いいえ'} |`);
    lines.push('');
  }
  console.log(lines.join('\n'));
  if (jsonAt >= 0) writeFileSync(args[jsonAt + 1]!, JSON.stringify(all, null, 1));
}

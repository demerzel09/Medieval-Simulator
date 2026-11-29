// 似た物をどこまで同じに扱い、いつ区別し直すかの比較（docs/DIALOGUE_NEXT_SESSION.md 対話7 第3往復で事前に決めた作りと値）。
// 使い方: npx tsx packages/tools/categories.ts [--json 出力.json]
//   急変（A×8 → Z×8 → A×4）と段階（A×8 → B1×4 → B2×4 → B3×4 → Z×8 → A×4）の二つの系列を、台本の心で、記憶の方式だけを替えて走らせる。
//   方式: 参照 kind（種類の名で数える）、対照 fixed（見たときのまとまりを固定）、候補2 split（確かめた外れで分ける）、候補1 mix（c = 10・30・100）。
//   読むもの: 試験用の個体 A′・Z′（台本は触れない）の見込みを、加工の一回が終わるごとに。まとまりの数。素材ごとの観測回数と実際の刻みの数。
//   対話7 E4 の一つ目で足したもの: 中間の特徴の試験個体 M′（素材 B2 と同じ定義、色合い 0.36。急変の系列では一度も経験しない特徴）と、見込みを支える経験の量。
//   確かめ: 方式の間で世界の出来事の列（ledgerHash）と本人に届いた知覚の列が一致すること。定義の名と識別子を意味の無い名に替えても見込みが変わらないこと。
import { writeFileSync } from 'node:fs';
import { DT, buildFromConfig, finalOf, textDigest, unitHash, type PlacedThing, type ScenarioConfig, type ThingDef } from '../skeleton/index.js';
import { CAT, inspectCategories, mashDef, materialDefs, rackDef, type CatMethod } from '../skeleton/categories.js';

export type Sequence = [material: string, count: number][];
export const SEQUENCES: Record<string, Sequence> = {
  abrupt: [['matA', 8], ['matZ', 8], ['matA', 4]],
  gradual: [['matA', 8], ['matB1', 4], ['matB2', 4], ['matB3', 4], ['matZ', 8], ['matA', 4]],
};
export interface MethodSpec {
  label: string;
  method: CatMethod;
  attr?: Record<string, number | boolean>;
}
export const METHODS: MethodSpec[] = [
  { label: 'kind（参照）', method: 'kind', attr: { catNamed: true } },
  { label: 'fixed（対照）', method: 'fixed' },
  { label: 'split（候補2）', method: 'split' },
  { label: 'mix c=10', method: 'mix', attr: { catSharp: 10 } },
  { label: 'mix c=30', method: 'mix', attr: { catSharp: 30 } },
  { label: 'mix c=100', method: 'mix', attr: { catSharp: 100 } },
];
const FEATURES = ['f.hue', 'f.size', 'f.sheen'];
const PROBES: [id: string, material: string][] = [['t-A', 'matA'], ['t-M', 'matB2'], ['t-Z', 'matZ']];

/** 名の付け替え（定義の名と識別子を意味の無い名にする確かめ）。既定は付け替えない。 */
export interface Naming {
  def(name: string): string;
  id(id: string): string;
}
const plain: Naming = { def: (n) => n, id: (i) => i };
export const opaque: Naming = {
  def: (n) => (n === 'mash' ? 'd-out' : n === 'rack' ? 'd-holder' : n.startsWith('mat') ? `d-${n.slice(3).toLowerCase()}` : n),
  id: (i) => (i.startsWith('s') ? `o${i.slice(1)}` : i.startsWith('t-') ? `p-${i.slice(2)}` : i === 'rack1' ? 'b1' : i === 'rack2' ? 'b2' : i),
};

/** 素材の個体を置く。各特徴に ±0.01 の決まった揺らぎ（識別子から）を足す。 */
export function placeMaterial(id: string, material: string, holder: string): PlacedThing {
  const d = materialDefs.find((m) => m.name === material)!;
  const attr: Record<string, number> = {};
  for (const f of FEATURES) attr[f] = (d.attr![f] as number) + 0.02 * unitHash(`${id}:${f}`, 0) - 0.01;
  return { id, def: material, attr, state: { attachedTo: holder } };
}

/** 系列と方式から設定を作る。素材の個体は、各特徴に ±0.01 の決まった揺らぎ（識別子から）を足して、棚 rack1 に出す順に置く。 */
export function sequenceConfig(seq: Sequence, spec: MethodSpec, naming: Naming = plain): { config: ScenarioConfig; materialOf: Map<string, string> } {
  const materialOf = new Map<string, string>();
  const item = (id: string, material: string, holder: string): PlacedThing => {
    const t = placeMaterial(id, material, holder);
    materialOf.set(naming.id(id), material);
    return { ...t, id: naming.id(id), def: naming.def(material), state: { attachedTo: naming.id(holder) } };
  };
  const things: PlacedThing[] = [
    { id: 'nature', def: 'nature' },
    { id: 'hearth', def: 'hearth', x: 0, y: 1 },
    { id: naming.id('rack1'), def: naming.def('rack'), x: 1, y: 0 },
    { id: naming.id('rack2'), def: naming.def('rack'), x: -1, y: 0 },
    { id: 'P1', def: 'tester', x: 0, y: 0, attr: { catMethod: spec.method, scriptFrom: naming.id('rack1'), ...(spec.attr ?? {}) } },
  ];
  let k = 0;
  for (const [material, count] of seq) for (let i = 0; i < count; i++) things.push(item(`s${String(++k).padStart(3, '0')}`, material, 'rack1'));
  for (const [id, material] of PROBES) things.push(item(id, material, 'rack2'));
  // 名を付け替えるときは、同じ中身の定義を新しい名で足す（できた物の名も付け替え、素材の becomes をそれに向ける）。
  const defs: ThingDef[] = [];
  if (naming !== plain) {
    defs.push({ ...rackDef, name: naming.def('rack') }, { ...mashDef, name: naming.def('mash') });
    for (const d of materialDefs) defs.push({ ...d, name: naming.def(d.name), attr: { ...d.attr, becomes: naming.def('mash') } });
  }
  return { config: { format: 'skeleton-scenario/1', name: `categories-${spec.method}`, modules: ['categories'], ...(defs.length ? { defs } : {}), world: { dt: DT, days: 5 }, things }, materialOf };
}

/** 加工の一回が終わるごとの記録。 */
export interface BoutLog {
  at: number;
  id: string;
  material: string;
  ticks: number;
  /** 試験用の個体の見込み（刻みの数。経験が無ければ null）と、経験の量。 */
  probes: Record<string, { ticks: number | null; evidence: number }>;
  groups: number;
}
export interface RunResult {
  ledgerHash: string;
  perceptionHash: string;
  bouts: BoutLog[];
  interrupted: number;
  groupsAtEnd: number;
  /** 終わりに試験用の個体が属するまとまりの、創始の個体の素材（まとまりを持たない方式は null）。 */
  probeFounders: Record<string, string | null>;
}

/** 一つの系列を一つの方式で、台本が終わるまで（最大 5 日）一刻みずつ走らせる。 */
export function runSequence(seq: Sequence, spec: MethodSpec, naming: Naming = plain): RunResult {
  const { config, materialOf } = sequenceConfig(seq, spec, naming);
  const w = buildFromConfig(config);
  const probeIds = PROBES.map(([id]) => naming.id(id));
  let perceptionHash = '';
  const bouts: BoutLog[] = [];
  const seen = new Map<string, { n: number; sum: number }>();
  for (let i = 0; i < 5 * 144; i++) {
    w.tick(DT);
    const p = w.thing('P1')!;
    const perceived = Object.entries(p.rel)
      .filter(([k]) => !k.startsWith(CAT))
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    perceptionHash = textDigest(perceptionHash + JSON.stringify(perceived));
    const rep = inspectCategories(p);
    for (const r of rep.individuals) {
      const before = seen.get(r.id) ?? { n: 0, sum: 0 };
      if (r.n > before.n) {
        const probes: BoutLog['probes'] = {};
        for (const [j, id] of probeIds.entries()) {
          const ex = rep.expect(id);
          probes[PROBES[j]![0]] = { ticks: Number.isFinite(ex.ticks) ? ex.ticks : null, evidence: ex.evidence };
        }
        bouts.push({ at: w.now, id: r.id, material: materialOf.get(r.id) ?? '?', ticks: r.sum - before.sum, probes, groups: rep.groups.length });
      }
      seen.set(r.id, { n: r.n, sum: r.sum });
    }
    const done = p.state['intent'] === 'idle' && !Object.values(p.rel).some((e) => e['attachedTo'] === naming.id('rack1') || e['attachedTo'] === 'P1');
    if (done) break;
  }
  const rep = inspectCategories(w.thing('P1')!);
  const probeFounders: RunResult['probeFounders'] = {};
  for (const [j, id] of probeIds.entries()) {
    const g = rep.groups.find((x) => x.n === rep.groupOf(id));
    probeFounders[PROBES[j]![0]] = g ? (materialOf.get(g.founder) ?? g.founder) : null;
  }
  return { ledgerHash: finalOf(w).ledgerHash, perceptionHash, bouts, interrupted: rep.individuals.reduce((s, r) => s + r.inc, 0), groupsAtEnd: rep.groups.length, probeFounders };
}

// ---- 走らせて表にする ----

const fmt = (v: number | null | undefined) => (v === null || v === undefined || !Number.isFinite(v) ? '—' : v.toFixed(1));
/** 見込み（経験の量）。 */
const fmtEx = (p: { ticks: number | null; evidence: number } | undefined) => (p ? `${fmt(p.ticks)}（${p.evidence < 0.05 && p.evidence > 0 ? p.evidence.toExponential(0) : p.evidence.toFixed(1)}）` : '—');

function summarize(seqName: string, results: Map<string, RunResult>) {
  const first = [...results.values()][0]!;
  const truth = new Map<string, number[]>();
  for (const b of first.bouts) truth.set(b.material, [...(truth.get(b.material) ?? []), b.ticks]);
  const lines: string[] = [];
  lines.push(`## ${seqName}`);
  lines.push(`素材ごとの観測回数と実際の刻みの数: ${[...truth].map(([m, ts]) => `${m} ${ts.length}回・${[...new Set(ts)].join('/')}刻み`).join('、')}`);
  const ledger = new Set([...results.values()].map((r) => r.ledgerHash));
  const perception = new Set([...results.entries()].filter(([l]) => !l.startsWith('kind')).map(([, r]) => r.perceptionHash));
  lines.push(`出来事の列: ${ledger.size === 1 ? '全方式で一致' : `不一致（${ledger.size}通り）`}。名を写さない方式の知覚の列: ${perception.size === 1 ? '一致' : `不一致（${perception.size}通り）`}。中断: ${[...new Set([...results.values()].map((r) => r.interrupted))].join('/')}`);
  lines.push('');
  lines.push('| 方式 | Z′ Z1回後 | Z′ 2回後 | Z′ 4回後 | Z′ 8回後 | A′ Zの終わり | A′ 最後 | まとまり（棚・できた物を含む） |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const [label, r] of results) {
    const zBouts = r.bouts.filter((b) => b.material === 'matZ');
    const zAt = (n: number) => zBouts[n - 1]?.probes['t-Z']?.ticks;
    const lastZ = zBouts[zBouts.length - 1];
    const last = r.bouts[r.bouts.length - 1];
    lines.push(`| ${label} | ${fmt(zAt(1))} | ${fmt(zAt(2))} | ${fmt(zAt(4))} | ${fmt(zAt(8))} | ${fmt(lastZ?.probes['t-A']?.ticks)} | ${fmt(last?.probes['t-A']?.ticks)} | ${label.startsWith('fixed') || label.startsWith('split') ? r.groupsAtEnd : '—'} |`);
  }
  // まだ試していない中間の個体 M′ の見込みと、各見込みを支える経験の量（重みつきの回数）。M′ を加工すれば 13 刻みかかる（素材 B2）。
  lines.push('');
  lines.push('| 方式 | M′ Aの終わり | M′ Zの終わり | M′ 最後 | Z′ 最後 | A′ 最後 | M′ のまとまりの創始 |');
  lines.push('|---|---|---|---|---|---|---|');
  for (const [label, r] of results) {
    const endA = r.bouts[r.bouts.findIndex((b) => b.material !== 'matA') - 1];
    const lastZ = r.bouts.filter((b) => b.material === 'matZ').at(-1);
    const last = r.bouts.at(-1);
    lines.push(`| ${label} | ${fmtEx(endA?.probes['t-M'])} | ${fmtEx(lastZ?.probes['t-M'])} | ${fmtEx(last?.probes['t-M'])} | ${fmtEx(last?.probes['t-Z'])} | ${fmtEx(last?.probes['t-A'])} | ${r.probeFounders['t-M'] ?? '—'} |`);
  }
  return lines.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const jsonAt = args.indexOf('--json');
  const all: Record<string, Record<string, RunResult>> = {};
  const texts: string[] = [];
  for (const [name, seq] of Object.entries(SEQUENCES)) {
    const results = new Map<string, RunResult>();
    for (const spec of METHODS) results.set(spec.label, runSequence(seq, spec));
    all[name] = Object.fromEntries(results);
    texts.push(summarize(name, results));
  }
  // 名の付け替えの確かめ（急変の系列、名を写さない方式）。
  const renamed: string[] = [];
  for (const spec of METHODS.filter((m) => m.method !== 'kind')) {
    const a = all['abrupt']![spec.label]!.bouts.map((b) => [b.material, b.ticks, b.probes, b.groups]);
    const b = runSequence(SEQUENCES['abrupt']!, spec, opaque).bouts.map((x) => [x.material, x.ticks, x.probes, x.groups]);
    renamed.push(`${spec.label} ${JSON.stringify(a) === JSON.stringify(b) ? '同じ' : '違う'}`);
  }
  texts.push(`定義の名と識別子を付け替えた急変の系列: ${renamed.join('、')}`);
  console.log(texts.join('\n\n'));
  if (jsonAt >= 0) writeFileSync(args[jsonAt + 1]!, JSON.stringify(all, null, 1));
}

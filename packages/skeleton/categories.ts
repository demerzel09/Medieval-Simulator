// 似た物をどこまで同じに扱い、いつ区別し直すかの比較（docs/RESEARCH.md 10.11、docs/NEXT_SESSION.md「未知の物」、docs/DIALOGUE_NEXT_SESSION.md 対話7）。
// 学習者（affordance.ts）とは別の記憶の規則で、同じ観測の列から、方式ごとの見込みだけを比べる。
//   知覚 featureSight: 物の種類の名を写さず、見た特徴（札 f.名 の数）と、何に付いているか、見える範囲だけを写す。参照の人（札 catNamed）にだけ名も写す。
//   心 ScriptMind: 台本の心。棚から一つ採り、手から消えるまで加工し、できた物を食べ、次を採る。自分の意図と手の物だけから決める（記憶を持たない）。
//   記憶 categories: 個体ごとに、加工の一回（始めてから、その物が手から消えるまで）にかかった刻みの数を数える。数え方は全方式で共通で、
//     方式の違いは、ある個体の見込みを作るときに、経験した個体たちの数えへ掛ける重みだけである。
//       kind（参照）: 種類の名が同じなら 1。      fixed（対照）: 初めて見たときに決めたまとまりが同じなら 1。
//       split（候補2）: いま最も近いまとまりが同じなら 1。確かめたまとまりの見込みから大きく外れた一回で、その個体の所に新しいまとまりを作る。
//       mix（候補1）: 特徴の距離 d に対して exp(−c·d)。まとまりを作らない。
//     表出は、個体ごとの見込み（刻みの数）と、それを支える経験の量（重みの和）と、その個体に続けた刻みの数。
//     自分でやめた一回は「完成までに b 刻みより長い」という下限として記録する（対話7 第5往復）。札 catCensor を持つ人だけが、下限を見込みに使う:
//     同じ重みで広げ、b より長くかかった完成の記録へ割り振り、説明できない分は表出の u として残す。
//   心 ChoiceMind（対話7 第4往復）: 台本の棚に物があれば台本と同じく採り、無ければ選ぶ棚の中から、表出だけを読んで選ぶ。
//     変換は全方式で共通（judge）: 自分の経験の割合、使う見込み、棚の点数、続ける上限。上限に達した加工はやめ、脇置きへしまう。
//     説明できない下限の重み u は、経験の無い分と同じに扱う（u = 0 なら第4往復の変換と同じ）。
// 読むのは自分の写し（意図・相手・知覚した物）だけで、世界の真実は読まない。値はすべて仮の比較条件である。

import type { Memory, Mind, Module, Relation, Relations, Sense, ThingDef, ThingId, ThingSnapshot } from './types.js';
import { attr, num, str } from './base.js';
import { fruitDefs, fruitLaws, sight } from './fruit.js';
import { grainDefs, processLaw } from './grain.js';

// ---- 知覚: 見た特徴だけを写す ----

/** 特徴の札の頭。 */
export const FEATURE = 'f.';
const featureNames = (o: ThingSnapshot): string[] => Object.keys(o.attr).filter((a) => a.startsWith(FEATURE)).sort();

/**
 * 特徴の知覚。視界（fruit.ts の sight）と同じ範囲で、見た特徴、何に付いているか、見える範囲を写す。種類の名と、法則が読む札は写さない。
 * 観測者が札 catNamed を持つときだけ、種類の名（kind）も写す（種類の名で数える参照のため）。
 */
export const featureSight: Sense = {
  id: 'feature-sight',
  version: 'cat-1',
  observe: (observer, object, w) => {
    if (!sight.observe(observer, object, w)) return null;
    return [...(observer.attr['catNamed'] === true ? ['kind'] : []), 'attachedTo', 'visibility', ...featureNames(object)];
  },
  expected: (observer, remembered, w) => sight.expected(observer, remembered, w),
};

// ---- 心: 台本 ----

/** 自分の手にある物の id（識別子の順）。 */
const heldBy = (self: ThingSnapshot): ThingId[] =>
  Object.entries(self.rel)
    .filter(([id, e]) => !id.startsWith(CAT) && e['attachedTo'] === self.id)
    .map(([id]) => id)
    .sort();

/**
 * 台本の心。札 scriptFrom の物（棚）から一つ採り、それが手から消えるまで加工し、手に残った物（できた物）を食べ、手が空いたら次を採る。
 * 棚から採れる順は採る法則が決める（同じ力なら識別子の順）ので、置く物の識別子の順が出す順になる。
 * 自分の意図と手の物だけから決め、記憶の規則が書いた項目は読まない（記憶の方式を替えても、行為の列は変わらない）。
 */
export class ScriptMind implements Mind {
  readonly version = 'script-1';
  decide(self: ThingSnapshot) {
    const held = heldBy(self);
    const intent = str(self.state as Relation, 'intent');
    const target = str(self.state as Relation, 'target');
    const from = typeof self.attr['scriptFrom'] === 'string' ? (self.attr['scriptFrom'] as string) : '';
    const next = () => (Object.values(self.rel).some((e) => e['attachedTo'] === from) ? { intent: 'pick', target: from } : { intent: 'idle' });
    if (intent === 'process' && held.includes(target)) return { intent: 'process', target };
    if (intent === 'process' || intent === 'eat') return held.length ? { intent: 'eat' } : next();
    return held.length ? { intent: 'process', target: held[0]! } : next();
  }
}

/** 物の id（記憶の項目を除く）のうち、holder に付いている物（識別子の順）。 */
const attachedIn = (self: ThingSnapshot, holder: string): ThingId[] =>
  Object.entries(self.rel)
    .filter(([id, e]) => !id.startsWith(CAT) && holder !== '' && e['attachedTo'] === holder)
    .map(([id]) => id)
    .sort();

/**
 * 共通の変換の結果: 表出の見込み d（無ければ NaN）、経験の量 w、説明できない下限の重み u、続けた刻み e、自分の経験の割合 q、使う見込み D、
 * 棚の点数、続ける上限（刻み）。
 */
export interface Judgement {
  d: number;
  w: number;
  u: number;
  e: number;
  q: number;
  D: number;
  score: number;
  limit: number;
}

/**
 * 共通の変換（心の側。全方式で同じ。対話7 第4往復で事前に決めた形に、第5往復で u を足した）。記憶が書いた表出（見込み d、経験の量 w、
 * 説明できない下限の重み u、続けた刻み e）と、完了した加工すべての平均 d₀ だけを読む。u は経験の無い分（K）と同じに扱う。
 *   q = w / (w + K + u)（当たる確率ではなく、見込みのうち自分の経験が占める割合）。D = (w·d + (K + u)·d₀) / (w + K + u)（経験が無ければ d₀）。
 *   棚の点数 = 1/D + β·(1 − q)（一刻みあたりの食べ物と、確かめる価値）。続ける上限 L = D·(1 + τ/q)（q = 0 なら上限なし、安全のため cap で打ち切る）。
 * 値は人の札: chooseK（K、既定 1）、chooseInfo（β、0.1）、chooseTol（τ、0.5）、chooseCap（打ち切りの刻み、144 = 1 日）。
 */
export function judge(self: ThingSnapshot, id: ThingId): Judgement {
  const K = attr(self, 'chooseK', 1);
  const beta = attr(self, 'chooseInfo', 0.1);
  const tau = attr(self, 'chooseTol', 0.5);
  const cap = attr(self, 'chooseCap', 144);
  const x = self.rel[viewKey(id)];
  const dRaw = num(x, 'd', -1);
  const d = dRaw >= 0 ? dRaw : Number.NaN;
  const w = num(x, 'w');
  const u = num(x, 'u');
  const e = num(x, 'e');
  const d0Raw = num(self.rel[PRIOR], 'd', -1);
  const d0 = d0Raw >= 0 ? d0Raw : Number.NaN;
  const unknown = K + u;
  const q = w > 0 ? w / (w + unknown) : 0;
  const D = w > 0 && Number.isFinite(d) ? (Number.isFinite(d0) ? (w * d + unknown * d0) / (w + unknown) : d) : d0;
  const score = (Number.isFinite(D) && D > 0 ? 1 / D : 0) + beta * (1 - q);
  const limit = q > 0 && Number.isFinite(D) ? Math.min(cap, D * (1 + tau / q)) : cap;
  return { d, w, u, e, q, D, score, limit };
}

/**
 * 選ぶ心（対話7 第4往復の一場面）。台本の心と同じ順で動き、違いは三つだけ。
 *   1. 次を採るとき: 台本の棚（札 scriptFrom）に物があればそこから。無ければ、選ぶ棚（札 chooseFrom、| 区切り）のうち、次に出る個体（識別子の順で最初）の
 *      点数が最も高い棚から採る（同点は棚の識別子の順）。
 *   2. 加工を続けるのは、続けた刻み e が上限 L に達するまで。達したら、脇置き（札 chooseBin）へしまう（やめる）。
 *   3. しまっている間は、手が空くまでしまう。
 * 読むのは、自分の意図と手の物、棚に付いた物、記憶の規則 categories が書いた表出（judge）だけである。
 */
export class ChoiceMind implements Mind {
  readonly version = 'choose-1';
  decide(self: ThingSnapshot) {
    const held = heldBy(self);
    const intent = str(self.state as Relation, 'intent');
    const target = str(self.state as Relation, 'target');
    const from = typeof self.attr['scriptFrom'] === 'string' ? (self.attr['scriptFrom'] as string) : '';
    const racks = (typeof self.attr['chooseFrom'] === 'string' ? (self.attr['chooseFrom'] as string) : '').split('|').filter(Boolean).sort();
    const bin = typeof self.attr['chooseBin'] === 'string' ? (self.attr['chooseBin'] as string) : '';
    const next = () => {
      if (attachedIn(self, from).length) return { intent: 'pick', target: from };
      let best: { rack: string; score: number } | undefined;
      for (const rack of racks) {
        const first = attachedIn(self, rack)[0];
        if (!first) continue;
        const score = judge(self, first).score;
        if (!best || score > best.score + 1e-12) best = { rack, score };
      }
      return best ? { intent: 'pick', target: best.rack } : { intent: 'idle' };
    };
    if (intent === 'process' && held.includes(target)) {
      const j = judge(self, target);
      return bin !== '' && j.e >= j.limit ? { intent: 'stow', target: bin } : { intent: 'process', target };
    }
    if (intent === 'stow') return held.length ? { intent: 'stow', target } : next();
    if (intent === 'process' || intent === 'eat') return held.length ? { intent: 'eat' } : next();
    return held.length ? { intent: 'process', target: held[0]! } : next();
  }
}

// ---- 記憶: 個体ごとの加工の数えと、方式ごとの重み ----

/** 記憶の項目の頭。物の識別子と重ならないよう、心象の物の項目には使わない名にする。x・y・attachedTo は書かない（知覚が物の記憶とみなすので）。 */
export const CAT = 'cat:';
const recKey = (id: ThingId) => `${CAT}i:${id}`;
const groupKey = (n: number) => `${CAT}g:${n}`;
const viewKey = (id: ThingId) => `${CAT}x:${id}`;
const META = `${CAT}meta`;
const BOUT = `${CAT}bout`;
/** 事前の見込み: どの物かを問わない、完了した加工すべての平均（d）と回数（w）。方式によらない。 */
const PRIOR = `${CAT}prior`;

export type CatMethod = 'kind' | 'fixed' | 'split' | 'mix';

/** 方式と値（人の札）。 */
const settings = (self: ThingSnapshot) => ({
  method: str(self.attr as unknown as Relation, 'catMethod') as CatMethod,
  /** 見た目でまとめる距離（固定の分類と候補2の最初のまとまり）。 */
  sightRadius: attr(self, 'catSight', 0.15),
  /** 候補2: 外れとみなす差（見込みに対する比）。 */
  tolerance: attr(self, 'catTol', 0.5),
  /** 候補2: 外れを判定するのに要る、まとまりの完了した加工の数。 */
  minBouts: attr(self, 'catMin', 3),
  /** 候補1: 似ている度合いの重みが落ちる鋭さ c。 */
  sharpness: attr(self, 'catSharp', 30),
  /** 候補2の途中判定（札 catEarly）: 続いている一回の刻みが、見込みの (1 + 外れの幅) 倍を超えた時点で外れとみなす。既定は終わった一回だけで判定する。 */
  early: self.attr['catEarly'] === true,
  /** 下限を見込みに使う（札 catCensor。対話7 第5往復の案2）。記録は札によらず同じ。 */
  censor: self.attr['catCensor'] === true,
});

/**
 * 個体の記録: 初めて見たときの特徴、完了した加工の数・刻みの和・二乗の和、終わらなかった一回の数と、その経過（刻みの和。完了したら 0 に戻し、
 * 完了した一回の刻みに含める）、下限 lb（自分でやめた時点の経過。完成までにこれより長くかかる。0 は無し。完了したら 0 に戻す）、
 * 見たときに決めたまとまり、種類の名（参照だけ）。
 */
export interface Individual {
  id: ThingId;
  f: Record<string, number>;
  n: number;
  sum: number;
  sq: number;
  inc: number;
  part: number;
  lb: number;
  sightGroup: number;
  kind: string;
}
/** まとまり: 創始の個体と、その特徴（位置。動かさない）、作られた時刻と理由。 */
export interface Group {
  n: number;
  founder: ThingId;
  f: Record<string, number>;
  at: number;
  by: 'sight' | 'split';
}

const featuresOf = (e: Relation | undefined): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(e ?? {})) if (k.startsWith(FEATURE) && typeof v === 'number') out[k] = v;
  return out;
};
const distance = (p: Record<string, number>, q: Record<string, number>): number => {
  let s = 0;
  for (const k of new Set([...Object.keys(p), ...Object.keys(q)])) s += ((p[k] ?? 0) - (q[k] ?? 0)) ** 2;
  return Math.sqrt(s);
};

const readIndividual = (id: ThingId, e: Relation): Individual => ({
  id,
  f: featuresOf(e),
  n: num(e, 'n'),
  sum: num(e, 'sum'),
  sq: num(e, 'sq'),
  inc: num(e, 'inc'),
  part: num(e, 'part'),
  lb: num(e, 'lb'),
  sightGroup: num(e, 'g', -1),
  kind: str(e, 'kind'),
});
const writeIndividual = (r: Individual): Relation => ({ ...r.f, n: r.n, sum: r.sum, sq: r.sq, inc: r.inc, part: r.part, lb: r.lb, g: r.sightGroup, kind: r.kind });
const readGroup = (n: number, e: Relation): Group => ({ n, founder: str(e, 'founder'), f: featuresOf(e), at: num(e, 'at'), by: str(e, 'by') === 'split' ? 'split' : 'sight' });
const writeGroup = (g: Group): Relation => ({ ...g.f, founder: g.founder, at: g.at, by: g.by });

/** 心象から、個体の記録とまとまりを読む（識別子の順、まとまりの番号の順）。 */
function readState(rel: Readonly<Relations>): { individuals: Map<ThingId, Individual>; groups: Group[] } {
  const individuals = new Map<ThingId, Individual>();
  const groups: Group[] = [];
  for (const [key, e] of Object.entries(rel)) {
    if (key.startsWith(`${CAT}i:`)) individuals.set(key.slice(`${CAT}i:`.length), readIndividual(key.slice(`${CAT}i:`.length), e));
    else if (key.startsWith(`${CAT}g:`)) groups.push(readGroup(Number(key.slice(`${CAT}g:`.length)), e));
  }
  groups.sort((a, b) => a.n - b.n);
  return { individuals: new Map([...individuals].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))), groups };
}

/** 創始の個体が最も近いまとまり（同じ距離なら番号の小さい方）。 */
const nearestGroup = (f: Record<string, number>, groups: Group[]): Group | undefined => {
  let best: Group | undefined;
  let bestD = Number.POSITIVE_INFINITY;
  for (const g of groups) {
    const d = distance(f, g.f);
    if (d < bestD - 1e-12) {
      best = g;
      bestD = d;
    }
  }
  return best;
};

/** 方式ごとの重み: 個体 i の見込みを作るときに、個体 j の数えに掛ける重み。 */
function weightFn(method: CatMethod, groups: Group[], sharpness: number): (i: Individual, j: Individual) => number {
  switch (method) {
    case 'kind':
      return (i, j) => (i.kind !== '' && i.kind === j.kind ? 1 : 0);
    case 'fixed':
      return (i, j) => (i.sightGroup >= 0 && i.sightGroup === j.sightGroup ? 1 : 0);
    case 'split': {
      const cache = new Map<ThingId, number>();
      const groupOf = (r: Individual) => {
        if (!cache.has(r.id)) cache.set(r.id, nearestGroup(r.f, groups)?.n ?? -1);
        return cache.get(r.id)!;
      };
      return (i, j) => (groupOf(i) >= 0 && groupOf(i) === groupOf(j) ? 1 : 0);
    }
    case 'mix':
      return (i, j) => Math.exp(-sharpness * distance(i.f, j.f));
  }
}

/** 見込み: 重みつきの、完了した加工一回あたりの刻みの数（経験が無ければ NaN）と、経験の量（重みつきの回数）。 */
export interface Expectation {
  ticks: number;
  evidence: number;
}
/** 見込みの中身: 見込みと経験の量（下限を割り振った分を含む）、完了だけの重みつきの回数、説明できない下限の重み。 */
interface Pooled extends Expectation {
  completed: number;
  unexplained: number;
}
/**
 * 個体 i の見込み。方式の重みを、完了の記録に掛けて平均する。censor のときは下限にも同じ重みを掛け、その下限より長くかかった完了の記録へ、
 * それぞれの重みの比で割り振る（打ち切りのある観測の、右への再配分と同じ形）。割り振る先が無い下限の重みは unexplained に残す。
 */
function expectationFor(i: Individual, all: Iterable<Individual>, weight: (i: Individual, j: Individual) => number, censor = false): Pooled {
  let sum = 0;
  let n = 0;
  const done: { t: number; w: number }[] = [];
  const bounds: { b: number; w: number }[] = [];
  for (const j of all) {
    if (j.n <= 0 && !(censor && j.lb > 0)) continue;
    const w = weight(i, j);
    if (w <= 0) continue;
    if (j.n > 0) {
      sum += w * j.sum;
      n += w * j.n;
      done.push({ t: j.sum / j.n, w: w * j.n });
    }
    if (censor && j.lb > 0) bounds.push({ b: j.lb, w });
  }
  const completed = n;
  let unexplained = 0;
  for (const { b, w } of bounds) {
    let over = 0;
    let overSum = 0;
    for (const d of done) {
      if (d.t <= b) continue;
      over += d.w;
      overSum += d.w * d.t;
    }
    if (over > 0) {
      sum += (w * overSum) / over;
      n += w;
    } else unexplained += w;
  }
  return { ticks: n > 0 ? sum / n : Number.NaN, evidence: n, completed, unexplained };
}

/**
 * 記憶の規則 categories（札 catMethod を持つ人に、一刻みに一度働く）。順は、
 *   1. 見たときの記録: 特徴を持つ物を初めて見たら、個体の記録を作り、見た目でまとめる（創始の個体まで catSight 未満の最も近いまとまりへ。無ければ新しいまとまり）。
 *   2. 加工の一回の数え: いまの意図が加工で、相手を手に持っていれば続き。前の刻みに加工していた相手が手を離れたら、一回が終わった。
 *      相手が心象から消え、前の刻みに無かった物が手に現れていれば完成（経過と合わせた刻みの数を個体に足し、下限を消す）。そうでなければ
 *      結果が見えなかった一回として、経過を残す。意図か相手が変わったら中断で、これも経過を残す。中断の時点で相手がまだ見えていれば、
 *      自分でやめた一回として、経過を下限にする。
 *   3. 候補2の外れ: 終わった一回を足す前に、その個体が属するまとまりの見込みと比べ、確かめたまとまり（完了 catMin 回以上）から catTol を超えて外れていれば、
 *      その個体の特徴の所に新しいまとまりを作る。途中判定（札 catEarly）では、続いている一回の経過が見込みの (1 + catTol) 倍を超えた時点でも作る。
 *      下限を使う人（札 catCensor）では、自分でやめた一回の下限が見込みの (1 + catTol) 倍を超えたときも作る。
 *   4. 表出: 心象に写っているか記録のある個体ごとに、見込み、経験の量、説明できない下限の重み、その個体に続けた刻みの数を書く。
 *      どの物かを問わない完了の平均も書く（下限は入れない）。
 */
export const categoryMemory: Memory = {
  id: 'categories',
  // cat-2（対話7 第4往復）: 完成をできた物が手に現れたことで確かめ、終わらなかった一回の経過を残し、表出に続けた刻みと事前の見込みを足した。
  // 候補2の途中判定（札 catEarly）を足した。台本の比較の見込みは cat-1 と同じ。
  // cat-3（対話7 第5往復）: 自分でやめた一回の下限を記録し、札 catCensor の人だけが見込みに使う。札が無ければ表出の d・w は cat-2 と同じで、u は 0。
  version: 'cat-3',
  recognize: (self, clock) => {
    const s = settings(self);
    if (!(['kind', 'fixed', 'split', 'mix'] as string[]).includes(s.method)) return null;
    const out: Relations = {};
    const { individuals, groups } = readState(self.rel);
    let groupCount = num(self.rel[META], 'groups');
    const addGroup = (founder: Individual, by: Group['by']): Group => {
      const g: Group = { n: groupCount++, founder: founder.id, f: founder.f, at: clock.now, by };
      groups.push(g);
      out[groupKey(g.n)] = writeGroup(g);
      return g;
    };

    // 1. 見たときの記録（識別子の順）。
    for (const id of Object.keys(self.rel).filter((k) => !k.startsWith(CAT)).sort()) {
      const e = self.rel[id]!;
      const f = featuresOf(e);
      if (individuals.has(id) || Object.keys(f).length === 0) continue;
      const r: Individual = { id, f, n: 0, sum: 0, sq: 0, inc: 0, part: 0, lb: 0, sightGroup: -1, kind: str(e, 'kind') };
      const near = nearestGroup(f, groups);
      r.sightGroup = near && distance(f, near.f) < s.sightRadius ? near.n : addGroup(r, 'sight').n;
      individuals.set(id, r);
      out[recKey(id)] = writeIndividual(r);
    }

    // 2〜3. 加工の一回の数え。
    const intent = str(self.state as Relation, 'intent');
    const target = str(self.state as Relation, 'target');
    const bout = self.rel[BOUT];
    const boutTarget = str(bout, 't');
    const boutTicks = num(bout, 'n');
    const heldBefore = new Set(str(bout, 'h').split('|').filter(Boolean));
    const heldNow = Object.entries(self.rel)
      .filter(([id, e]) => !id.startsWith(CAT) && e['attachedTo'] === self.id)
      .map(([id]) => id)
      .sort();
    const holding = (id: ThingId) => self.rel[id]?.['attachedTo'] === self.id;
    const expectationOfGroup = (r: Individual): Pooled | undefined => {
      const g = nearestGroup(r.f, groups);
      if (!g) return undefined;
      const members = [...individuals.values()].filter((j) => nearestGroup(j.f, groups)?.n === g.n);
      return expectationFor(r, members, () => 1, s.censor);
    };
    const sameBout = boutTarget !== '' && intent === 'process' && target === boutTarget;
    const prev = boutTarget !== '' ? individuals.get(boutTarget) : undefined;
    if (prev && sameBout && !holding(boutTarget)) {
      // 一回が終わった: 前の刻みに加工していた相手が手を離れた。
      const made = !(boutTarget in self.rel) && heldNow.some((id) => !heldBefore.has(id));
      if (made) {
        const t = prev.part + boutTicks + 1;
        if (s.method === 'split') {
          const ex = expectationOfGroup(prev);
          if (ex && ex.completed >= s.minBouts && Math.abs(t - ex.ticks) > s.tolerance * ex.ticks) addGroup(prev, 'split');
        }
        prev.n += 1;
        prev.sum += t;
        prev.sq += t * t;
        prev.part = 0;
        prev.lb = 0;
      } else {
        // 結果が見えなかった（手放した、取られた、見えなくなった）。経過を残す。
        prev.inc += 1;
        prev.part += boutTicks;
      }
      out[recKey(boutTarget)] = writeIndividual(prev);
    } else if (prev && !sameBout) {
      // 中断: 意図か相手が変わった。経過を残す。相手がまだ見えていれば、自分でやめた一回として、経過を下限にする。
      prev.inc += 1;
      prev.part += boutTicks;
      if (boutTarget in self.rel) {
        if (s.method === 'split' && s.censor) {
          const ex = expectationOfGroup(prev);
          if (ex && ex.completed >= s.minBouts && prev.part > (1 + s.tolerance) * ex.ticks) addGroup(prev, 'split');
        }
        prev.lb = prev.part;
      }
      out[recKey(boutTarget)] = writeIndividual(prev);
    }
    let nextBout: Relation = { t: '', n: 0, h: heldNow.join('|') };
    if (intent === 'process' && target !== '' && individuals.has(target) && holding(target)) {
      const n = (sameBout ? boutTicks : 0) + 1;
      nextBout = { t: target, n, h: heldNow.join('|') };
      if (s.method === 'split' && s.early) {
        const r = individuals.get(target)!;
        const ex = expectationOfGroup(r);
        if (ex && ex.completed >= s.minBouts && r.part + n > (1 + s.tolerance) * ex.ticks) addGroup(r, 'split');
      }
    }
    out[BOUT] = nextBout;
    out[META] = { groups: groupCount };

    // 4. 表出。
    const weight = weightFn(s.method, groups, s.sharpness);
    let allSum = 0;
    let allN = 0;
    for (const r of individuals.values()) {
      const ex = expectationFor(r, individuals.values(), weight, s.censor);
      const e = r.part + (nextBout['t'] === r.id ? num(nextBout, 'n') : 0);
      out[viewKey(r.id)] = { d: Number.isFinite(ex.ticks) ? ex.ticks : -1, w: ex.evidence, u: ex.unexplained, e };
      allSum += r.sum;
      allN += r.n;
    }
    out[PRIOR] = { d: allN > 0 ? allSum / allN : -1, w: allN };
    return out;
  },
};

/** 心象から読む、方式の中身（道具と検査のため。記憶の規則と同じ読み方）。 */
export interface CategoryReport {
  method: CatMethod;
  individuals: Individual[];
  groups: Group[];
  /** 個体ごとの見込み（表出に書いたもの）。経験が無ければ ticks は NaN。 */
  expect(id: ThingId): Expectation;
  /** いまのまとまり（split は最も近いまとまり、fixed は見たときのまとまり、ほかは -1）。 */
  groupOf(id: ThingId): number;
}
export function inspectCategories(self: ThingSnapshot): CategoryReport {
  const s = settings(self);
  const { individuals, groups } = readState(self.rel);
  return {
    method: s.method,
    individuals: [...individuals.values()],
    groups,
    expect: (id) => {
      const e = self.rel[viewKey(id)];
      const d = num(e, 'd', -1);
      return { ticks: d < 0 ? Number.NaN : d, evidence: num(e, 'w') };
    },
    groupOf: (id) => {
      const r = individuals.get(id);
      if (!r) return -1;
      if (s.method === 'fixed') return r.sightGroup;
      if (s.method === 'split') return nearestGroup(r.f, groups)?.n ?? -1;
      return -1;
    },
  };
}

// ---- 定義と部品の組 ----

/** 棚。物を付けておく所で、台本の心はここから採る。 */
export const rackDef: ThingDef = { name: 'rack', attr: { visibility: 100, 'f.hue': 0.1, 'f.size': 0.9, 'f.sheen': 0.1 }, state: { x: 1, y: 0 } };
/** できた物（粥と同じく食べられ、腐る。特徴を持つ）。 */
export const mashDef: ThingDef = { name: 'mash', parent: 'gruel', attr: { 'f.hue': 0.8, 'f.size': 0.4, 'f.sheen': 0.8 } };
/** 素材。穀物と同じく炉で加工する。work は量 1 あたりの加工の時間（時）。特徴の色合いと加工の時間だけが素材ごとに違う。 */
const material = (name: string, hue: number, work: number): ThingDef => ({
  name,
  parent: 'grain',
  attr: { becomes: 'mash', work, 'f.hue': hue, 'f.size': 0.5, 'f.sheen': 0.5 },
  res: { processed: 0, quantity: 1 },
});
export const materialDefs: ThingDef[] = [material('matA', 0.3, 1), material('matB1', 0.33, 1.5), material('matB2', 0.36, 2), material('matB3', 0.39, 2.5), material('matZ', 0.42, 3)];
/** 試す人: 台本の心で、記憶の規則 categories が働く（方式は札 catMethod。設定で上書きする）。 */
export const testerDef: ThingDef = { name: 'tester', parent: 'person', attr: { mind: 'script', scriptFrom: 'rack1', catMethod: 'fixed' } };
/** 脇置き: やめた素材をしまう所（選ぶ心が使う。札 stores を持つので、しまう法則の相手になる）。特徴は持たない。 */
export const binDef: ThingDef = { name: 'bin', attr: { visibility: 100, stores: true }, state: { x: 1, y: -1 } };
export const categoryDefs: ThingDef[] = [rackDef, mashDef, ...materialDefs, testerDef, binDef];

/**
 * 分類の比較の部品の組（設定の modules の categories）: 果実と穀物の定義・法則に、棚・素材・できた物・試す人の定義、特徴の知覚、
 * 個体の数えの記憶、台本の心と選ぶ心を足した一揃い。視覚の代わりに特徴の知覚を使うので、果実の組（fruit）とは重ねない。
 */
export const categoryModule: Module = {
  defs: [...fruitDefs, ...grainDefs, ...categoryDefs],
  laws: [...fruitLaws, processLaw],
  senses: [featureSight],
  memories: [categoryMemory],
  minds: { script: () => new ScriptMind(), choose: () => new ChoiceMind() },
};

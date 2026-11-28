// 設定から世界を作り、走らせ、記録して再現する。設定（JSON）に書くのは、使う部品の組、追加の定義（データ）、世界の設定、置く物の一覧だけ。
// 法則・感覚・記憶の規則・心はコード（世界の物理と、差し替えられる方針）なので、設定からは名前で呼ぶ。記録には使った名と版を残す。
// 置く物どうしのつながりは、配置（位置と、付いている関係 attachedTo）と、置いたときの心象（関係 rel。知識）だけで、構築関数の計算は入らない。

import type { LedgerEntry, Module, Relations, Resources, Scalar, State, ThingDef, ThingId, WorldState } from './types.js';
import { World, type WorldOptions } from './world.js';
import { DAY, DT } from './base.js';
import { fruitModule } from './fruit.js';
import { grainModule } from './grain.js';
import { seasonModule } from './season.js';
import { novelModule } from './novel.js';
import { socialModule } from './village.js';
import { categoryModule } from './categories.js';

/**
 * 目録。組の名 → 部品の組（各段のファイルが書き出す）。設定の modules で名前を挙げると、その組を挙げた順に世界に登録する。
 *   fruit: 果実の段。 grain: 穀物の段（fruit に重ねる）。 season: 季節の段（fruit に重ねる）。
 *   novel: 新しい事物の段。果実と穀物の定義・法則に、新しい種類の定義、見た目の知覚（視覚の代わり）、効き目の記憶、試作の心を足した一揃い（fruit とは重ねない）。
 *   social: 村。他の人の振る舞いを写す知覚だけ（novel に重ねる）。
 *   categories: 似た物をどこまで同じに扱うかの比較。特徴の知覚、個体の数えの記憶、台本の心と、棚・素材の定義（fruit とは重ねない）。
 */
export const catalog: Record<string, Module> = { fruit: fruitModule, grain: grainModule, season: seasonModule, novel: novelModule, social: socialModule, categories: categoryModule };

/** 置く物。定義の名と、定義の既定値への上書き。位置は x・y（状態に入る）。 */
export interface PlacedThing {
  id: ThingId;
  def: string;
  x?: number;
  y?: number;
  attr?: Record<string, Scalar>;
  state?: State;
  res?: Resources;
  rel?: Relations;
  /**
   * 置いたときの心象に足す知識のファイル（設定のファイルからの道のり。skeleton-knowledge/1）。組み立ての前に expandKnowledge で rel に展開する。
   * 展開すると消え、出所が knowledgeFrom に残る。
   */
  knowledge?: string[];
  /** 展開した知識の出所（ファイルの名と、どの走行のどの人の、いつの心象か）。組み立てには使わず、記録で追うために残す。 */
  knowledgeFrom?: { file: string; source: KnowledgeSource }[];
}

/** 知識の出所: 元の設定の名、元の走行の記録の要約（finalOf の ledgerHash）、人、取り出した時刻（分）、取り出した心象の項目の名の頭。 */
export interface KnowledgeSource {
  scenario: string;
  ledgerHash: string;
  person: ThingId;
  at: number;
  prefix: string;
}

/** 知識のファイル: 記録の途中から取り出した、一人の心象の項目と、その出所。別の設定の人に、置いたときの心象として渡す。 */
export interface KnowledgeFile {
  format: 'skeleton-knowledge/1';
  source: KnowledgeSource;
  rel: Relations;
}

/** 設定。world.days は走らせる日数、world.dt は一刻みの長さ（分）。 */
export interface ScenarioConfig {
  format: 'skeleton-scenario/1';
  name?: string;
  description?: string;
  modules: string[];
  defs?: ThingDef[];
  world?: { dt?: number; days?: number; pairOrder?: WorldOptions['pairOrder']; rangeAttrs?: string[]; allPairs?: boolean };
  things: PlacedThing[];
}

/** 記録に残す、使った部品の名と版。心は登録した種類の名（札 mind の値）と、その実装の版。 */
export interface Registry {
  modules: string[];
  laws: { id: string; version: string }[];
  senses: { id: string; version: string }[];
  memories: { id: string; version: string }[];
  minds: { id: string; version: string }[];
}

/** 版を残していなかった旧形式（skeleton-recording/1）の記録の、心の版。比べるときは名だけを見る。 */
export const UNRECORDED = 'unrecorded';

const modulesOf = (config: ScenarioConfig): Module[] =>
  config.modules.map((name) => {
    const m = catalog[name];
    if (!m) throw new Error(`unknown module ${name} (known: ${Object.keys(catalog).join(', ')})`);
    return m;
  });

/** 設定が使う部品の名と版。 */
export function registryOf(config: ScenarioConfig): Registry {
  const ms = modulesOf(config);
  return {
    modules: [...config.modules],
    laws: ms.flatMap((m) => m.laws.map((l) => ({ id: l.id, version: l.version }))),
    senses: ms.flatMap((m) => m.senses.map((s) => ({ id: s.id, version: s.version }))),
    memories: ms.flatMap((m) => m.memories.map((s) => ({ id: s.id, version: s.version }))),
    minds: ms.flatMap((m) => Object.entries(m.minds).map(([id, make]) => ({ id, version: make().version }))),
  };
}

/** 定義を、親が先に来る順に並べる。同じ名は後に挙げた方（設定の defs）で置き換える。 */
function orderedDefs(defs: ThingDef[]): ThingDef[] {
  const byName = new Map<string, ThingDef>();
  for (const d of defs) byName.set(d.name, d);
  const out: ThingDef[] = [];
  const done = new Set<string>();
  const visit = (d: ThingDef, depth = 0) => {
    if (done.has(d.name)) return;
    if (depth > 32) throw new Error(`def cycle at ${d.name}`);
    if (d.parent !== undefined) {
      const p = byName.get(d.parent);
      if (!p) throw new Error(`def ${d.name}: unknown parent ${d.parent}`);
      visit(p, depth + 1);
    }
    done.add(d.name);
    out.push(d);
  };
  for (const d of byName.values()) visit(d);
  return out;
}

/**
 * 設定の知識のファイルを、置く物の心象に展開する。read は道のりから知識のファイルを読む関数（Node ではファイル、画面では取り寄せ）。
 * 心象は、定義の rel、知識のファイル（挙げた順）、置く物の rel の順に重ねる（後のものが勝つ）。展開した設定は知識のファイルが無くても組み立てられ、
 * 記録に入れれば、その走行が知識のファイルなしで再生・再実行できる。出所は knowledgeFrom に残る。
 */
export function expandKnowledge(config: ScenarioConfig, read: (path: string) => unknown): ScenarioConfig {
  const things = config.things.map((t): PlacedThing => {
    if (!t.knowledge?.length) return t;
    const files = t.knowledge.map((file) => {
      const k = read(file) as KnowledgeFile;
      if (k?.format !== 'skeleton-knowledge/1') throw new Error(`${t.id}: ${file} is not a knowledge file (skeleton-knowledge/1)`);
      return { file, k };
    });
    const { knowledge: _files, ...rest } = t;
    void _files;
    return { ...rest, rel: Object.assign({}, ...files.map((f) => f.k.rel), t.rel ?? {}), knowledgeFrom: [...(t.knowledgeFrom ?? []), ...files.map((f) => ({ file: f.file, source: f.k.source }))] };
  });
  return { ...config, things };
}

/**
 * 記録から、人 person の時刻 at（分）の心象のうち、名が prefix で始まる項目を知識のファイルとして取り出す。
 * 心象は記録の再生で作り直す（知覚と記憶は再生でも計算し直すので、走らせたときと同じになる）。既定の prefix は効き目の型（aff:s:。行為と種類ごとの数え）。
 */
export function extractKnowledge(rec: Recording, person: ThingId, at = rec.until, prefix = 'aff:s:'): KnowledgeFile {
  if (at > rec.until + 1e-9) throw new Error(`at ${at} is after the end of the recording (${rec.until})`);
  const p = replayRecording(rec, at).thing(person);
  if (!p) throw new Error(`no thing ${person} at ${at}`);
  const rel = Object.fromEntries(Object.entries(p.rel).filter(([k]) => k.startsWith(prefix)));
  return { format: 'skeleton-knowledge/1', source: { scenario: rec.scenario.name ?? '', ledgerHash: rec.final.ledgerHash, person, at, prefix }, rel: JSON.parse(JSON.stringify(rel)) as Relations };
}

/** 設定から世界を作る。部品を登録し、物を一覧の順に定義から置く。心は札 mind で付く。知識のファイルは先に expandKnowledge で展開しておく。 */
export function buildFromConfig(config: ScenarioConfig): World {
  if (config.format !== 'skeleton-scenario/1') throw new Error(`unknown scenario format ${String(config.format)}`);
  const unexpanded = config.things.find((t) => t.knowledge?.length);
  if (unexpanded) throw new Error(`${unexpanded.id}: knowledge files ${unexpanded.knowledge!.join(', ')} are not expanded (use expandKnowledge before building)`);
  const ms = modulesOf(config);
  const w = new World({ rangeAttrs: config.world?.rangeAttrs ?? ['sight', 'reach', 'smell'], allPairs: config.world?.allPairs ?? false, pairOrder: config.world?.pairOrder ?? 'sorted' });
  for (const d of orderedDefs([...ms.flatMap((m) => m.defs), ...(config.defs ?? [])])) w.addDef(d);
  for (const m of ms) {
    for (const l of m.laws) w.addLaw(l);
    for (const s of m.senses) w.addSense(s);
    for (const s of m.memories) w.addMemory(s);
    for (const [name, make] of Object.entries(m.minds)) w.addMind(name, make);
  }
  for (const t of config.things) {
    const state = { ...(t.state ?? {}), ...(t.x !== undefined ? { x: t.x } : {}), ...(t.y !== undefined ? { y: t.y } : {}) };
    w.addFromDef(t.id, t.def, { attr: t.attr, state, res: t.res, rel: t.rel });
  }
  return w;
}

const stepOf = (config: ScenarioConfig) => config.world?.dt ?? DT;
const untilOf = (config: ScenarioConfig, days?: number) => (days ?? config.world?.days ?? 30) * DAY;

/**
 * 記録のファイル。設定、使った部品の名と版、走らせ始めたときに人物に付いていた心、初期状態、記録、最後の状態の要約。
 * 途中で生まれる・加わる人物の心は、その定義の札 mind と registry.minds の版で決まる（付かなければ走らせる途中で止まる）。
 */
export interface Recording {
  format: 'skeleton-recording/2';
  scenario: ScenarioConfig;
  registry: Registry;
  /** 走らせ始めたときに心が付いていた事物 → 心の種類の名と版。旧形式の記録には無い。 */
  assigned?: Record<ThingId, { mind: string; version: string }>;
  dt: number;
  until: number;
  initial: WorldState;
  ledger: LedgerEntry[];
  final: { now: number; things: number; ledger: number; thingsHash: string; ledgerHash: string };
}

/** 決定的な文字列の要約（cyrb53）。同じ値かを確かめるためだけに使う。 */
export function textDigest(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/** 最後の状態の要約。事物の値（id の順）と記録の要約。 */
export function finalOf(w: World): Recording['final'] {
  const things = w.query(() => true).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return { now: w.now, things: things.length, ledger: w.ledger.length, thingsHash: textDigest(JSON.stringify(things)), ledgerHash: textDigest(JSON.stringify(w.ledger)) };
}

/** 設定から走らせ、走らせた世界と記録を返す。days を渡せば設定の日数の代わりに使う。onDay は一日走らせるごとに、そこまでの時刻（分）で呼ぶ（画面の進み具合）。 */
export function runConfig(config: ScenarioConfig, days?: number, onDay?: (now: number, until: number) => void): { world: World; recording: Recording } {
  const w = buildFromConfig(config);
  const initial = w.save();
  const assigned = w.assignedMinds();
  const dt = stepOf(config);
  const until = untilOf(config, days);
  for (let t = Math.min(DAY, until); ; t = Math.min(t + DAY, until)) {
    w.run(t, dt);
    onDay?.(w.now, until);
    if (t >= until) break;
  }
  return { world: w, recording: { format: 'skeleton-recording/2', scenario: config, registry: registryOf(config), assigned, dt, until, initial, ledger: w.ledger.slice(), final: finalOf(w) } };
}

/** 設定から走らせて記録する。 */
export const record = (config: ScenarioConfig, days?: number): Recording => runConfig(config, days).recording;

/**
 * 読み込んだ記録を、いまの形式にそろえる。旧形式（skeleton-recording/1）は心の版を残していないので、版を UNRECORDED とし、
 * 走らせ始めたときの心の割り当て（assigned）も無いままにする。再生は記録の意図を使うので、心の版が無くてもできる。
 */
export function readRecording(value: unknown): Recording {
  const raw = value as { format?: unknown; registry?: { minds?: unknown[] } };
  if (raw.format === 'skeleton-recording/2') return value as Recording;
  if (raw.format !== 'skeleton-recording/1') throw new Error(`unknown recording format ${String(raw.format)}`);
  const old = value as Omit<Recording, 'format' | 'registry'> & { registry: Omit<Registry, 'minds'> & { minds: string[] } };
  return { ...old, format: 'skeleton-recording/2', registry: { ...old.registry, minds: old.registry.minds.map((id) => ({ id, version: UNRECORDED })) } };
}

/** 記録の部品の版が、いまのコードの版と同じか。違う名を返す（空なら同じ）。心の版を残していない旧形式の記録は、心の名だけを比べる。 */
export function registryMismatch(rec: Recording): string[] {
  const now = registryOf(rec.scenario);
  const key = (xs: { id: string; version: string }[]) => xs.map((x) => `${x.id}@${x.version}`);
  const unrecorded = new Set(rec.registry.minds.filter((m) => m.version === UNRECORDED).map((m) => m.id));
  const mindKey = (xs: { id: string; version: string }[]) => xs.map((x) => (unrecorded.has(x.id) ? x.id : `${x.id}@${x.version}`));
  const want = new Set([...key(rec.registry.laws), ...key(rec.registry.senses), ...key(rec.registry.memories), ...mindKey(rec.registry.minds)]);
  const have = new Set([...key(now.laws), ...key(now.senses), ...key(now.memories), ...mindKey(now.minds)]);
  return [...[...want].filter((x) => !have.has(x)).map((x) => `recorded ${x}`), ...[...have].filter((x) => !want.has(x)).map((x) => `current ${x}`)];
}

/**
 * 記録から時刻 until の世界を再現する（法則と心は使わず、記録の流れと意図を適用する。知覚と記憶は感覚・記憶の規則で計算し直す）。
 * until を省けば記録の終わりまで。from に途中の写し（同じ記録を再生した世界の save）を渡せば、そこから続ける（画面で時刻を動かすときの近道）。
 */
export function replayRecording(rec: Recording, until = rec.until, from: WorldState = rec.initial): World {
  const w = World.load(from, { rangeAttrs: rec.scenario.world?.rangeAttrs ?? ['sight', 'reach', 'smell'], allPairs: rec.scenario.world?.allPairs ?? false, pairOrder: rec.scenario.world?.pairOrder ?? 'sorted' });
  for (const m of modulesOf(rec.scenario)) {
    for (const s of m.senses) w.addSense(s);
    for (const s of m.memories) w.addMemory(s);
  }
  w.replay(rec.ledger, rec.dt, until);
  return w;
}

const sameValue = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const diffOf = <T extends Record<string, unknown>>(value: T, base: Record<string, unknown>): Partial<T> | undefined => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) if (!(k in base) || !sameValue(v, base[k])) out[k] = v;
  return Object.keys(out).length ? (out as Partial<T>) : undefined;
};

/**
 * 組み立て済みの世界を設定に書き出す（構築関数で作った場面を、設定のファイルに移すため）。物ごとに、定義の既定値と違う値だけを残す。
 * 定義は部品の組のものを使う前提で書き出さない。部品に無い定義があれば defs に入れる。初期状態の記録（seed）は、置いた後の値として書き出される。
 */
export function exportConfig(w: World, base: Omit<ScenarioConfig, 'format' | 'things' | 'defs'>): ScenarioConfig {
  const s = w.save();
  const known = new Set(modulesOf({ format: 'skeleton-scenario/1', things: [], ...base }).flatMap((m) => m.defs.map((d) => d.name)));
  const extra = s.defs.filter((d) => !known.has(d.name));
  const things = s.things.map((t): PlacedThing => {
    const d = w.def(t.kind);
    const { x, y, ...rest } = t.state;
    const out: PlacedThing = { id: t.id, def: t.kind };
    if (typeof x === 'number') out.x = x;
    if (typeof y === 'number') out.y = y;
    const attr = diffOf(t.attr, d.attr);
    const state = diffOf(rest, Object.fromEntries(Object.entries(d.state).filter(([k]) => k !== 'x' && k !== 'y')));
    const res = diffOf(t.res, d.res);
    const rel = diffOf(t.rel, d.rel);
    if (attr) out.attr = attr as Record<string, Scalar>;
    if (state) out.state = state as State;
    if (res) out.res = res as Resources;
    if (rel) out.rel = rel as Relations;
    return out;
  });
  return { format: 'skeleton-scenario/1', ...base, ...(extra.length ? { defs: extra } : {}), things };
}

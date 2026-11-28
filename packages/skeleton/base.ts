// 骨格の土台: どの段（果実・穀物・季節・新しい事物・村）も使う小さな道具。時計の単位、事物と心象の値の読み取り、決定的なハッシュ、配置。
// 段の部品（定義・法則・感覚・記憶・心）はここに置かない。世界の進行（world.ts）も、ここに依らない。
// 段の名（自然・果実・蓄えなど）を知らないものだけを置く。

import type { Relation, Scalar, ThingId, ThingSnapshot } from './types.js';
import type { World } from './world.js';

// ---- 時計（分） ----

export const MINUTE = 1;
export const HOUR = 60;
export const DAY = 24 * HOUR;
/** 既定の一刻みの長さ。 */
export const DT = 10 * MINUTE;

// ---- 値の読み取り。無ければ既定値（数は 0、文字列は空）を返し、書かない ----

/** 属性（札と仕様）の数。数でなければ d。 */
export const attr = (t: ThingSnapshot | undefined, a: string, d = 0): number => {
  const v = t?.attr[a];
  return typeof v === 'number' ? v : d;
};
/** 札を持つか（属性の名の有無。値は問わない）。 */
export const has = (t: ThingSnapshot | undefined, a: string): boolean => t !== undefined && a in t.attr;
/** 資源の量。 */
export const res = (t: ThingSnapshot | undefined, r: string): number => t?.res[r] ?? 0;
/** 状態の文字列。 */
export const state = (t: ThingSnapshot | undefined, s: string): string => {
  const v = t?.state[s];
  return typeof v === 'string' ? v : '';
};
/** 状態の数。 */
export const stateNum = (t: ThingSnapshot | undefined, s: string): number => {
  const v = t?.state[s];
  return typeof v === 'number' ? v : 0;
};
/** 生きて行為する事物。状態 alive を持ち、yes であること。 */
export const alive = (t: ThingSnapshot | undefined): boolean => state(t, 'alive') === 'yes';
/** 心象の項目の数。数でなければ d。 */
export const num = (e: Relation | undefined, k: string, d = 0): number => (typeof e?.[k] === 'number' ? (e[k] as number) : d);
/** 心象の項目の文字列。 */
export const str = (e: Relation | undefined, k: string): string => (typeof e?.[k] === 'string' ? (e[k] as string) : '');

// ---- 決定的なハッシュ ----

/**
 * 0 以上 1 未満の決定的な値。文字列と整数から作る（FNV-1a のあと murmur3 の fmix32 で混ぜる）。年ごとのずれや心の気まぐれを、組の順や実行に依らず再現するために使う。
 * FNV-1a だけでは末尾の文字の違いが下位の桁にしか届かず、n が 1 違うだけの値がほぼ同じになる（年ごとのずれが毎年ほぼ同じ、気まぐれが刻みをまたいで続く）ので、最後に混ぜる。
 */
export function unitHash(key: string, n: number): number {
  let h = 2166136261;
  const text = `${key}#${n}`;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

// ---- 配置 ----

/** 配置: 定義の名と位置を並べて置くだけ。事物ごとの設定は位置と、生成時だけ上書きできる属性に限る。 */
export interface Placement {
  id: ThingId;
  def: string;
  x?: number;
  y?: number;
  attr?: Record<string, Scalar>;
}
export function place(w: World, items: Placement[]): void {
  for (const p of items) w.addFromDef(p.id, p.def, { attr: p.attr, state: p.x !== undefined || p.y !== undefined ? { x: p.x ?? 0, y: p.y ?? 0 } : undefined });
}

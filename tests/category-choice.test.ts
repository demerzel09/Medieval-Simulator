// 経験の量が選択に届くかの一場面（packages/tools/category-choice.ts）の検査。docs/DIALOGUE_NEXT_SESSION.md 対話7 第4往復・第5往復で事前に決めた作りと見込み。
import { describe, expect, it } from 'vitest';
import { BOUND_METHODS, CHOICE_METHODS, runChoice } from '../packages/tools/category-choice.js';
import { SEQUENCES, runSequence } from '../packages/tools/categories.js';

const spec = (label: string) => CHOICE_METHODS.find((m) => m.label === label || m.label.startsWith(`${label}（`))!;

describe('category-choice: 訓練は台本、選択は表出だけを読む共通の変換', () => {
  it('訓練の終わりまでの出来事の列は全方式で一致し、直後の M の見込みは同じ 7 で、経験の量だけが違う', () => {
    const runs = ['kind', 'fixed', 'split', 'split 途中判定', 'mix c=10', 'mix c=100'].map((l) => runChoice(spec(l), 0.5));
    expect(new Set(runs.map((r) => r.trainingLedger)).size).toBe(1);
    const [, fixed, , , , mix100] = runs;
    expect(fixed!.atStart['rackM']!.d).toBeCloseTo(7, 6);
    expect(mix100!.atStart['rackM']!.d).toBeCloseTo(7, 6);
    expect(fixed!.atStart['rackM']!.w).toBeCloseTo(8, 6);
    expect(mix100!.atStart['rackM']!.w).toBeLessThan(0.01);
  });

  it('τ = 0.5: 経験の多い方式は M と Z を途中でやめて見込みを直せず、途中判定の候補2と鋭い候補1は最後まで加工する', () => {
    const fixed = runChoice(spec('fixed'), 0.5);
    expect(fixed.quits).toBe(8);
    expect(fixed.eaten).toBe(4);
    const split = runChoice(spec('split'), 0.5);
    expect(split.eaten).toBe(4);
    for (const l of ['split 途中判定', 'mix c=100', 'kind']) {
      const r = runChoice(spec(l), 0.5);
      expect(r.quits).toBe(0);
      expect(r.eaten).toBe(12);
    }
  });

  it('下限も使う版（対話7 第5往復）: 固定の分類は抜けず A′ の確かさも下がる。候補2は最初の一回を失ってから分けて抜け、A′ は保つ', () => {
    const bound = (l: string) => BOUND_METHODS.find((m) => m.label.startsWith(l))!;
    const fixed = runChoice(bound('fixed'), 0.5);
    const split = runChoice(bound('split'), 0.5);
    expect(new Set([fixed, split, runChoice(spec('fixed'), 0.5)].map((r) => r.trainingLedger)).size).toBe(1);
    // 固定の分類: 下限 11 を説明できる完成の記録が無く、u が一つ増えるだけ。食べるのは A の 4 個のまま
    expect(fixed.firstQuit!.after['rackM']!.u).toBeCloseTo(1, 6);
    expect(fixed.firstQuit!.after['rackM']!.d).toBeCloseTo(7, 6);
    expect(fixed.eaten).toBe(4);
    expect(fixed.probeEnd.q).toBeLessThan(0.6);
    // 候補2: 下限で分け、次の M は経験の無いまとまりに入り（q = 0）、最後まで加工する
    expect(split.firstQuit!.after['rackM']!.q).toBe(0);
    expect(split.quits).toBe(1);
    expect(split.eaten).toBe(11);
    expect(split.probeEnd.d).toBeCloseTo(7, 6);
    expect(split.probeEnd.u).toBe(0);
    // 完成だけの版は、やめた直後も見込みと確かさが変わらない
    const plain = runChoice(spec('fixed'), 0.5);
    expect(plain.firstQuit!.after['rackM']!.u).toBe(0);
    expect(plain.firstQuit!.after['rackM']!.q).toBeCloseTo(12 / 13, 6);
  });

  it('途中判定の候補2は、台本の系列では登録どおりの候補2と同じ見込みとまとまりを出す', () => {
    for (const seq of Object.values(SEQUENCES)) {
      const strip = (r: ReturnType<typeof runSequence>) => JSON.stringify(r.bouts.map((b) => [b.material, b.ticks, b.probes, b.groups]));
      expect(strip(runSequence(seq, { label: 'early', method: 'split', attr: { catEarly: true } }))).toBe(strip(runSequence(seq, { label: 'split', method: 'split' })));
    }
  });
});

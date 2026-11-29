// 経験の量が選択に届くかの一場面（packages/tools/category-choice.ts）の検査。docs/DIALOGUE_NEXT_SESSION.md 対話7 第4往復で事前に決めた作りと見込み。
import { describe, expect, it } from 'vitest';
import { CHOICE_METHODS, runChoice } from '../packages/tools/category-choice.js';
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

  it('途中判定の候補2は、台本の系列では登録どおりの候補2と同じ見込みとまとまりを出す', () => {
    for (const seq of Object.values(SEQUENCES)) {
      const strip = (r: ReturnType<typeof runSequence>) => JSON.stringify(r.bouts.map((b) => [b.material, b.ticks, b.probes, b.groups]));
      expect(strip(runSequence(seq, { label: 'early', method: 'split', attr: { catEarly: true } }))).toBe(strip(runSequence(seq, { label: 'split', method: 'split' })));
    }
  });
});

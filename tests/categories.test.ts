// 似た物をどこまで同じに扱うかの比較（packages/skeleton/categories.ts、packages/tools/categories.ts）の検査。
// docs/DIALOGUE_NEXT_SESSION.md 対話7 第3往復で決めた確かめ: 方式を替えても世界の出来事の列と本人に届く知覚の列は同じ。名を付け替えても見込みは同じ。
import { describe, expect, it } from 'vitest';
import { METHODS, SEQUENCES, opaque, runSequence } from '../packages/tools/categories.js';

const spec = (label: string) => METHODS.find((m) => m.label.startsWith(label))!;

describe('categories: 台本の心で、記憶の方式だけを替える', () => {
  it('方式を替えても、出来事の列と、名を写さない知覚の列は同じ。加工の一回の数えも同じ', () => {
    const runs = ['fixed', 'split', 'mix c=30'].map((l) => runSequence(SEQUENCES['abrupt']!, spec(l)));
    expect(new Set(runs.map((r) => r.ledgerHash)).size).toBe(1);
    expect(new Set(runs.map((r) => r.perceptionHash)).size).toBe(1);
    expect(new Set(runs.map((r) => JSON.stringify(r.bouts.map((b) => [b.id, b.ticks])))).size).toBe(1);
    // 名も写す参照は、知覚の列だけが違い、出来事の列は同じ
    const named = runSequence(SEQUENCES['abrupt']!, spec('kind'));
    expect(named.ledgerHash).toBe(runs[0]!.ledgerHash);
    expect(named.perceptionHash).not.toBe(runs[0]!.perceptionHash);
    // 素材ごとの観測回数（A は戻りの 4 回を含めて 12、Z は 8）と、加工の刻みの数（1 時間なら 7、3 時間なら 19）
    const byMaterial = (m: string) => runs[0]!.bouts.filter((b) => b.material === m).map((b) => b.ticks);
    expect(byMaterial('matA')).toEqual(Array(12).fill(7));
    expect(byMaterial('matZ')).toEqual(Array(8).fill(19));
    expect(runs[0]!.interrupted).toBe(0);
  });

  it('定義の名と識別子を意味の無い名に替えても、見込みとまとまりは同じ', () => {
    for (const l of ['fixed', 'split', 'mix c=10']) {
      const strip = (r: ReturnType<typeof runSequence>) => JSON.stringify(r.bouts.map((b) => [b.material, b.ticks, b.probes, b.groups]));
      expect(strip(runSequence(SEQUENCES['abrupt']!, spec(l), opaque))).toBe(strip(runSequence(SEQUENCES['abrupt']!, spec(l))));
    }
  });

  it('急変では、候補2は最初の Z の一回で分け、元の A の見込みを守る。固定の分類は A と Z を混ぜる', () => {
    const split = runSequence(SEQUENCES['abrupt']!, spec('split'));
    const firstZ = split.bouts.findIndex((b) => b.material === 'matZ');
    expect(split.bouts[firstZ]!.groups).toBe(split.bouts[firstZ - 1]!.groups + 1);
    expect(split.bouts[firstZ]!.probes['t-Z']!.ticks).toBe(19);
    expect(split.bouts[split.bouts.length - 1]!.probes['t-A']!.ticks).toBe(7);
    const fixed = runSequence(SEQUENCES['abrupt']!, spec('fixed'));
    expect(fixed.groupsAtEnd).toBe(fixed.bouts[0]!.groups);
    expect(fixed.bouts[fixed.bouts.length - 1]!.probes['t-A']!.ticks).toBeGreaterThan(7);
  });

  it('まだ試していない中間の個体 M′: 候補2は一つのまとまりに丸ごと入れ、鋭い候補1は経験の量の小さい見込みを出す（対話7 E4）', () => {
    const last = (l: string) => runSequence(SEQUENCES['abrupt']!, spec(l)).bouts.at(-1)!.probes;
    const split = last('split');
    // 候補2: M′ の見込みと経験の量は、A′ か Z′ のどちらかと同じ（どちらかのまとまりに丸ごと入る）
    expect([split['t-A'], split['t-Z']].map((p) => JSON.stringify(p))).toContain(JSON.stringify(split['t-M']));
    // 鋭い候補1: 見込みは A と Z の間にあり、それを支える経験の量は、どちらの試験個体よりもずっと小さい
    const mix = last('mix c=100');
    expect(mix['t-M']!.ticks!).toBeGreaterThan(7);
    expect(mix['t-M']!.ticks!).toBeLessThan(19);
    expect(mix['t-M']!.evidence).toBeLessThan(0.1 * Math.min(mix['t-A']!.evidence, mix['t-Z']!.evidence));
  });
});

// 村の実験の検査（study/new-things。docs/RESEARCH.md 10.10「他人から学び、他人と比べる」）。
import { describe, expect, it } from 'vitest';
import { DAY, DT, World, textDigest } from '../packages/skeleton/index.js';
import { buildNovel } from '../packages/skeleton/novel.js';
import { buildVillage, drawPersonality } from '../packages/skeleton/village.js';
import { affordanceMemory, appearance, behaviour } from '../packages/skeleton/affordance.js';

describe('他人から学び、他人と比べる（村の試作）', () => {
  it('他人がいなければ、振る舞いの知覚と、見る・比べる値を足しても、一人の世界の記録は変わらない', () => {
    const digest = (social: boolean) => {
      const { world } = buildNovel('grain', social ? { attr: { affSocial: 0.5, affCompare: 1, affOptions: 8 } } : {});
      if (social) world.addSense(behaviour);
      world.run(3 * DAY, DT);
      return textDigest(JSON.stringify(world.ledger));
    };
    expect(digest(true)).toBe(digest(false));
  }, 60_000);

  it('見て学ぶ人は、他人が炉で穀物を粥にするのを見た数えを、炉のある文脈つきで持つ。見ない人は持たない', () => {
    const seen = (social: number) => {
      const { world } = buildVillage({ n: 2, outliers: 1, need: 1, social });
      world.run(2 * DAY, DT);
      return world.thing('P2')!.rel['aff:s:process:grain'];
    };
    const watcher = seen(0.5);
    expect(watcher?.['os']).toBeGreaterThan(0);
    expect(watcher?.['ocs.hearth']).toBeGreaterThan(0);
    expect(seen(0)?.['os']).toBeUndefined();
  }, 120_000);

  it('見た数えと比べる基準も心象にあるので、初期状態と記録から再生すると心象まで同じになる', () => {
    const { world } = buildVillage({ n: 3, outliers: 1, need: 1, social: 0.5, compare: 1 });
    const initial = world.save();
    world.run(1 * DAY, DT);
    const w = World.load(initial);
    w.addSense(appearance);
    w.addSense(behaviour);
    w.addMemory(affordanceMemory);
    w.replay(world.ledger, DT, world.now);
    const dump = (x: World) => JSON.stringify(x.query(() => true));
    expect(dump(w)).toBe(dump(world));
  }, 120_000);

  it('無作為の顔ぶれ（対話7 第7往復）: 個性は今の作りと同じ一様数から引き、範囲に収まり、上書きは住民の札に載る', () => {
    const o = { n: 4, outliers: 0, social: 0.5, follow: 1, seed: 'a' };
    const draw = drawPersonality(o);
    for (const id of ['P1', 'P2', 'P3', 'P4', 'N1', 'N8']) {
      const p = draw(id);
      expect(p['affCuriosity']).toBeGreaterThanOrEqual(0.025);
      expect(p['affCuriosity']).toBeLessThan(0.9);
      expect(p['affSocial']).toBeGreaterThanOrEqual(0);
      expect(p['affSocial']).toBeLessThan(1);
      expect([0, 1]).toContain(p['affFollow']);
    }
    // 好奇心の順位は、今の保守的な人の引き方（0.05 ×（0.5 + u））と同じ一様数 u で決まる
    const { world } = buildVillage({ ...o, personality: draw });
    const base = buildVillage(o).world;
    const order = (w: World) => ['P1', 'P2', 'P3', 'P4'].sort((x, y) => Number(w.thing(x)!.attr['affCuriosity']) - Number(w.thing(y)!.attr['affCuriosity']));
    expect(order(world)).toEqual(order(base));
    expect(world.thing('P1')!.attr['affSocial']).toBeCloseTo(draw('P1')['affSocial']!, 12);
  }, 60_000);
});

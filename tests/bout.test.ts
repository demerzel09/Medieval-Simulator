// 時間をまたぐ行為の試作の検査（docs/DIALOGUE_NEXT_SESSION.md 対話8 第2往復）。札 affBout（加工の学びを一回の単位で入れる）と affGoal（行き先を残す）。
import { describe, expect, it } from 'vitest';
import { DT, textDigest } from '../packages/skeleton/index.js';
import { runNovel } from '../packages/skeleton/novel.js';
import { build } from '../packages/tools/detour.js';

const made = (r: ReturnType<typeof runNovel>) => r.world.ledger.filter((e) => 'law' in e && e.law === 'process' && e.effect.kind === 'spawn').length;

describe('時間をまたぐ行為の試作', () => {
  it('札が 0 のときは、札を付けないときと同じ記録になる', () => {
    const digest = (attr: Record<string, number>) => textDigest(JSON.stringify(runNovel('grain', 3, { attr }).world.ledger));
    expect(digest({ affBout: 0, affGoal: 0 })).toBe(digest({}));
  }, 60_000);

  it('終わる条件つきの一回ごとの数え（affBout 2）でも、穀物が炉で粥になると自分で覚えて粥を作り続ける', () => {
    const r = runNovel('grain', 10, { attr: { affBout: 2 } });
    expect(r.outcome.alive).toBe(true);
    expect(made(r)).toBeGreaterThan(10);
    // 続けている一回は、学びに入れる前の数えとして持つ（完成か、見込みの完成時間に届くまで）。
    expect(r.world.thing(r.person)!.rel['aff:pb']).toBeDefined();
  }, 60_000);

  it('行き先を残す（affGoal 1）: 実を採りに木へ歩く間は行き先が残り、木で採り始めると消える', () => {
    const { world: w, person } = build('near', 1);
    const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      w.tick(DT);
      const p = w.thing(person)!;
      seen.push(`${p.state['intent']}/${String(p.rel['aff:goal']?.['a0'] ?? '')}`);
    }
    expect(seen).toContain('move/pick');
    expect(seen.some((s) => s.startsWith('pick/') && s.endsWith('/'))).toBe(true);
  });
});

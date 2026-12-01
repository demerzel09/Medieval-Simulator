// 寄り道と復帰の場面（docs/DIALOGUE_NEXT_SESSION.md 対話8 第2往復）。畑の上で穀物を 2 個持つ人が、炉へ加工しに行く途中に木があるとき、
// 寄り道して実を採り、炉へ戻って粥を作るかを、行き先を残す部品（札 affGoal）の有無で比べる。世界にも心にも、この場面だけの規則は無い。
// 使い方:
//   npx tsx packages/tools/detour.ts              … 5 通りの木 × affGoal 0・1 の表（1 日ずつ。第2往復で決めた作り）
//   npx tsx packages/tools/detour.ts trace near 1 … 一走行の意図の列（同じ意図が続く区間をまとめる）
//   npx tsx packages/tools/detour.ts onway        … 作り直した場面（第2往復の補足）: 半日暮らした後、穀物を持って畑から炉へ向かい始めた刻みに、道の脇へ木を置く
//   npx tsx packages/tools/detour.ts onway-trace near 1
//   npx tsx packages/tools/detour.ts trip         … 二度目の作り直し（第3往復）: 穀物を加工しに炉へ歩く旅が始まったことを本人の選択肢で確かめてから、旅の中点の脇に木を出す
//   npx tsx packages/tools/detour.ts trip-trace near 1
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { DAY, DT, place, textDigest, type Placement, type ThingId } from '../skeleton/index.js';
import { novelWorld, seedOn } from '../skeleton/novel.js';
import { readOptions } from '../skeleton/affordance.js';
import type { World } from '../skeleton/world.js';
import type { KnowledgeFile } from '../skeleton/scenario.js';

/** 木の置き方（第2往復で走らせる前に決めた五通り）。d は道（y = 0）からの距離、bond は実の結びつき（手の力 1 を超えると刃物が要る）。 */
const LAYOUTS: Record<string, { d: number; fruit: number; bond: number } | undefined> = {
  none: undefined,
  near: { d: 5, fruit: 3, bond: 0 },
  far: { d: 25, fruit: 3, bond: 0 },
  bonded: { d: 5, fruit: 3, bond: 5 },
  empty: { d: 5, fruit: 0, bond: 0 },
};
/** 無作為・見るの種 b の N5（技を一人で見つけた人）の個性と、44 日目の型の記憶。身体と心の札は村と同じ。 */
const KNOWLEDGE = new URL('../../scenarios/knowledge/turnover-random-watch-b-N5.json', import.meta.url);
const PERSON = { affCuriosity: 0.6163, affRest: 0.021, affSocial: 0.1589, affFollow: 0, affNeed: 1, walkCostPerMeter: 0.0025, affOptions: 16, affNet: 1 };

export function build(layout: string, goal: number): { world: World; person: ThingId } {
  if (!(layout in LAYOUTS)) throw new Error(`unknown layout ${layout}`);
  const t = LAYOUTS[layout];
  const w = novelWorld();
  const items: Placement[] = [
    { id: 'home', def: 'home', x: 0, y: 0 },
    { id: 'hearth', def: 'hearth', x: 0, y: 1 },
    // 畑に穀物は置かない（手の 2 個で行き先を炉に絞る）。木は実を増やさない（置いた実だけ）。
    { id: 'field', def: 'field', x: -40, y: 0, attr: { ripenPerHour: 0 } },
    ...(t ? [{ id: 'tree', def: 'tree', x: -20, y: t.d, attr: { ripenPerHour: 0 } }] : []),
  ];
  place(w, items);
  const k = JSON.parse(readFileSync(KNOWLEDGE, 'utf8')) as KnowledgeFile;
  w.addFromDef('P1', 'learner', { attr: { ...PERSON, affGoal: goal }, state: { x: -40, y: 0 }, rel: k.rel });
  seedOn(w, 'P1', 'grain', 2);
  if (t) for (let i = 0; i < t.fruit; i++) w.seed({ kind: 'spawn', id: w.nextSpawnId('tree/fruit'), def: 'fruit', ...(t.bond ? { attr: { bond: t.bond } } : {}), state: { attachedTo: 'tree' }, from: 'nature', fromRes: 'fruitStock', amount: 1 });
  return { world: w, person: 'P1' };
}

const round = (x: number, d = 2) => Number(x.toFixed(d));

export function run(layout: string, goal: number) {
  const { world: w, person } = build(layout, goal);
  const reach = Number(w.thing(person)!.attr['reach'] ?? 1.5);
  const steps: { at: number; intent: string; target: string; x: number; y: number }[] = [];
  let atTree: number | null = null;
  let atHearthWithGrain: number | null = null;
  let walked = 0;
  let prev = { x: -40, y: 0 };
  for (let t = 0; t < DAY - 1e-9; t += DT) {
    w.tick(DT);
    const p = w.thing(person)!;
    const x = Number(p.state['x']);
    const y = Number(p.state['y']);
    walked += Math.hypot(x - prev.x, y - prev.y);
    prev = { x, y };
    const target = String(p.state['target'] ?? '');
    steps.push({ at: w.now, intent: String(p.state['intent']), target: w.thing(target)?.kind ?? (target ? '?' : ''), x: round(x, 1), y: round(y, 1) });
    if (atTree === null && w.thing('tree') && w.distance(person, 'tree') <= reach + 1e-9) atTree = w.now;
    if (atHearthWithGrain === null && w.attached(person).some((h) => h.kind === 'grain') && w.distance(person, 'hearth') <= reach + 1e-9) atHearthWithGrain = w.now;
  }
  const kindOf = new Map<string, string>();
  for (const e of w.ledger) if ('law' in e && e.effect.kind === 'spawn' && e.effect.id !== undefined) kindOf.set(e.effect.id, e.effect.def);
  let picked = 0;
  let pickTries = 0;
  let gruel: number | null = null;
  let eatenFruit = 0;
  for (const e of w.ledger) {
    if (!('law' in e)) continue;
    if (e.law === 'pick' && e.effect.kind === 'reassign' && kindOf.get(e.effect.thing) === 'fruit') picked += 1;
    if (e.law === 'process' && e.effect.kind === 'spawn' && gruel === null) gruel = e.at;
    if (e.law === 'eat' && e.effect.kind === 'despawn' && kindOf.get(e.effect.thing) === 'fruit') eatenFruit += 1;
  }
  for (const s of steps) if (s.intent === 'pick' && s.target === 'fruit') pickTries += 1;
  const hours = (at: number | null) => (at === null ? null : round(at / 60, 2));
  return {
    layout,
    goal,
    atTreeHour: hours(atTree),
    fruitPicked: picked,
    pickTicksAtFruit: pickTries,
    fruitEaten: eatenFruit,
    atHearthWithGrainHour: hours(atHearthWithGrain),
    gruelHour: hours(gruel),
    walkedM: round(walked, 1),
    ledgerHash: textDigest(JSON.stringify(w.ledger)),
    steps,
  };
}

/**
 * 作り直した場面（第2往復の補足）。家・炉・畑（穀物 6 個、実り 0.25/時）のある所で、人は家から始め、何も持たない。
 * 6 時間たった後、穀物を持って畑の近く（x ≤ −30）から東へ歩き始めた刻みに、木を (−20, d) に置く（置き方は LAYOUTS と同じ）。
 * 置いた刻みに、炉で加工する行き先が残っていたかも記録する。置いてから 12 時間を見る。
 */
export function runOnWay(layout: string, goal: number) {
  if (!(layout in LAYOUTS)) throw new Error(`unknown layout ${layout}`);
  const t = LAYOUTS[layout];
  const w = novelWorld();
  place(w, [
    { id: 'home', def: 'home', x: 0, y: 0 },
    { id: 'hearth', def: 'hearth', x: 0, y: 1 },
    { id: 'field', def: 'field', x: -40, y: 0, attr: { ripenPerHour: 0.25, cap: 12 } },
  ]);
  const k = JSON.parse(readFileSync(KNOWLEDGE, 'utf8')) as KnowledgeFile;
  w.addFromDef('P1', 'learner', { attr: { ...PERSON, affGoal: goal }, rel: k.rel });
  seedOn(w, 'field', 'grain', 6);
  const reach = Number(w.thing('P1')!.attr['reach'] ?? 1.5);
  let placedAt: number | null = null;
  let goalAtPlace = '';
  const steps: { at: number; intent: string; target: string; x: number; y: number }[] = [];
  let atTree: number | null = null;
  let atHearthWithGrain: number | null = null;
  let px = 0;
  for (let i = 0; i < 6 * 6 + 2 * 6 * 24 && (placedAt === null || w.now < placedAt + 12 * 60 - 1e-9); i++) {
    w.tick(DT);
    const p = w.thing('P1')!;
    const x = Number(p.state['x']);
    const y = Number(p.state['y']);
    const holdsGrain = w.attached('P1').some((h) => h.kind === 'grain');
    if (placedAt === null && w.now >= 6 * 60 && holdsGrain && x <= -30 && x > px + 1e-9 && p.state['intent'] === 'move') {
      placedAt = w.now;
      const g = p.rel['aff:goal'];
      goalAtPlace = g ? `${g['a0']}:${g['o0']}` : '';
      if (t) {
        w.addFromDef('tree', 'tree', { attr: { ripenPerHour: 0 }, state: { x: -20, y: t.d } });
        for (let j = 0; j < t.fruit; j++) w.seed({ kind: 'spawn', id: w.nextSpawnId('tree/fruit'), def: 'fruit', ...(t.bond ? { attr: { bond: t.bond } } : {}), state: { attachedTo: 'tree' }, from: 'nature', fromRes: 'fruitStock', amount: 1 });
      }
    }
    px = x;
    if (placedAt === null) continue;
    const target = String(p.state['target'] ?? '');
    steps.push({ at: w.now, intent: String(p.state['intent']), target: w.thing(target)?.kind ?? (target ? '?' : ''), x: round(x, 1), y: round(y, 1) });
    if (atTree === null && w.thing('tree') && w.distance('P1', 'tree') <= reach + 1e-9) atTree = w.now;
    if (atHearthWithGrain === null && holdsGrain && w.distance('P1', 'hearth') <= reach + 1e-9) atHearthWithGrain = w.now;
  }
  const kindOf = new Map<string, string>();
  for (const e of w.ledger) if ('law' in e && e.effect.kind === 'spawn' && e.effect.id !== undefined) kindOf.set(e.effect.id, e.effect.def);
  let picked = 0;
  let gruel: number | null = null;
  for (const e of w.ledger) {
    if (!('law' in e) || placedAt === null || e.at < placedAt) continue;
    if (e.law === 'pick' && e.effect.kind === 'reassign' && kindOf.get(e.effect.thing) === 'fruit') picked += 1;
    if (e.law === 'process' && e.effect.kind === 'spawn' && gruel === null) gruel = e.at;
  }
  const since = (at: number | null) => (at === null || placedAt === null ? null : round((at - placedAt) / 60, 2));
  return { layout, goal, placedHour: placedAt === null ? null : round(placedAt / 60, 2), goalAtPlace, atTreeAfterH: since(atTree), fruitPicked: picked, atHearthWithGrainAfterH: since(atHearthWithGrain), gruelAfterH: since(gruel), ledgerHash: textDigest(JSON.stringify(w.ledger)), steps };
}

/** 二度目の作り直し（第3往復）の条件。tree は木の置き方（LAYOUTS の名。null は木を出さない）、fireOut は旅の始まりに炉を取り除く。 */
const TRIPS: Record<string, { tree: string | null; fireOut: boolean }> = {
  none: { tree: null, fireOut: false },
  near: { tree: 'near', fireOut: false },
  bonded: { tree: 'bonded', fireOut: false },
  fireOut: { tree: null, fireOut: true },
};

/**
 * 二度目の作り直し（第3往復）。作り直した場面と同じ所で、6 時間たった後、人の前の刻みの選択が「ある場所で穀物を加工するために歩く選択肢」で、
 * その場所が炉の手の届く範囲にあり、まだ 15 m 以上あるときの最初の刻みに、人とその場所の中点から、進む向きの左 5 m に木を出す（または炉を取り除く）。
 * 選択は本人の選択肢の記録（心象の表出）と状態の意図・行き先で確かめる。そこから 12 時間を見る。
 */
export function runTrip(cond: string, goal: number, onTick?: (w: World, afterTrigger: boolean) => void) {
  if (!(cond in TRIPS)) throw new Error(`unknown trip condition ${cond}`);
  const c = TRIPS[cond]!;
  const t = c.tree ? LAYOUTS[c.tree] : undefined;
  const w = novelWorld();
  place(w, [
    { id: 'home', def: 'home', x: 0, y: 0 },
    { id: 'hearth', def: 'hearth', x: 0, y: 1 },
    { id: 'field', def: 'field', x: -40, y: 0, attr: { ripenPerHour: 0.25, cap: 12 } },
  ]);
  const k = JSON.parse(readFileSync(KNOWLEDGE, 'utf8')) as KnowledgeFile;
  w.addFromDef('P1', 'learner', { attr: { ...PERSON, affGoal: goal }, rel: k.rel });
  seedOn(w, 'field', 'grain', 6);
  const reach = Number(w.thing('P1')!.attr['reach'] ?? 1.5);
  const hearthAt = { x: 0, y: 1 };
  let trigger: { at: number; x: number; y: number; spotX: number; spotY: number; goal: string; treeX: number; treeY: number } | null = null;
  const steps: { at: number; intent: string; target: string; x: number; y: number }[] = [];
  let atTree: number | null = null;
  let processAtHearth: number | null = null;
  let nearOldHearth: number | null = null;
  // 木を出した後の刻みごとの、残っている行き先（読み取り。新しい順に二つまで）。
  const goals: string[] = [];
  for (let i = 0; i < 3 * 6 * 24 && (trigger === null || w.now < trigger.at + 12 * 60 - 1e-9); i++) {
    w.tick(DT);
    onTick?.(w, trigger !== null);
    const p = w.thing('P1')!;
    const x = Number(p.state['x']);
    const y = Number(p.state['y']);
    if (trigger === null) {
      if (w.now < 6 * 60 || p.state['intent'] !== 'move') continue;
      const tx = Number(p.state['targetX']);
      const ty = Number(p.state['targetY']);
      const chosen = readOptions(p.rel).find((o) => o.intent === 'move' && o.act === 'process' && o.obj === 'grain' && o.target === p.state['target'] && Math.abs(o.tx - tx) < 1e-6 && Math.abs(o.ty - ty) < 1e-6);
      if (!chosen || Math.hypot(tx - hearthAt.x, ty - hearthAt.y) > reach + 1e-9 || Math.hypot(tx - x, ty - y) < 15) continue;
      const len = Math.hypot(tx - x, ty - y);
      const [dx, dy] = [(tx - x) / len, (ty - y) / len];
      const treeX = (x + tx) / 2 - dy * 5;
      const treeY = (y + ty) / 2 + dx * 5;
      const g = p.rel['aff:goal'];
      trigger = { at: w.now, x: round(x, 1), y: round(y, 1), spotX: tx, spotY: ty, goal: g ? `${g['a0']}:${g['o0']}` : '', treeX: round(treeX, 2), treeY: round(treeY, 2) };
      if (t) {
        w.addFromDef('tree', 'tree', { attr: { ripenPerHour: 0 }, state: { x: treeX, y: treeY } });
        for (let j = 0; j < t.fruit; j++) w.seed({ kind: 'spawn', id: w.nextSpawnId('tree/fruit'), def: 'fruit', ...(t.bond ? { attr: { bond: t.bond } } : {}), state: { attachedTo: 'tree' }, from: 'nature', fromRes: 'fruitStock', amount: 1 });
      }
      if (c.fireOut) w.seed({ kind: 'despawn', thing: 'hearth', to: 'nature', toRes: 'waste', produced: 0, lossTo: 'nature', lossRes: 'waste' });
      continue;
    }
    const target = String(p.state['target'] ?? '');
    const g = p.rel['aff:goal'];
    goals.push(g && g['a0'] ? `${g['a0']}:${g['o0']}${g['a1'] ? `+${g['a1']}:${g['o1']}` : ''}` : '');
    steps.push({ at: w.now, intent: String(p.state['intent']), target: w.thing(target)?.kind ?? (target ? '?' : ''), x: round(x, 1), y: round(y, 1) });
    if (atTree === null && w.thing('tree') && w.distance('P1', 'tree') <= reach + 1e-9) atTree = w.now;
    if (processAtHearth === null && w.thing('hearth') && p.state['intent'] === 'process' && w.thing(target)?.kind === 'grain' && w.distance('P1', 'hearth') <= reach + 1e-9) processAtHearth = w.now;
    if (nearOldHearth === null && c.fireOut && Math.hypot(x - hearthAt.x, y - hearthAt.y) <= 2) nearOldHearth = w.now;
  }
  const kindOf = new Map<string, string>();
  for (const e of w.ledger) if ('law' in e && e.effect.kind === 'spawn' && e.effect.id !== undefined) kindOf.set(e.effect.id, e.effect.def);
  let picked = 0;
  for (const e of w.ledger) if ('law' in e && trigger !== null && e.at >= trigger.at && e.law === 'pick' && e.effect.kind === 'reassign' && kindOf.get(e.effect.thing) === 'fruit') picked += 1;
  const since = (at: number | null) => (at === null || trigger === null ? null : round((at - trigger.at) / 60, 2));
  return {
    cond,
    goal,
    trigger: trigger && { ...trigger, at: round(trigger.at / 60, 2) },
    atTreeAfterH: since(atTree),
    fruitPicked: picked,
    processAtHearthAfterH: since(processAtHearth),
    nearOldHearthAfterH: since(nearOldHearth),
    // 行き先が残っていた刻みの数（木を出した後）と、最初の 16 刻みの行き先の列。
    goalTicks: goals.filter(Boolean).length,
    goalsFirst: goals.slice(0, 16),
    ledgerHash: textDigest(JSON.stringify(w.ledger)),
    steps,
  };
}

/** 同じ意図・相手が続く区間をまとめる（時・意図・相手の種類・終わりの位置）。 */
function segments(steps: ReturnType<typeof run>['steps']) {
  const out: string[] = [];
  let i = 0;
  while (i < steps.length) {
    let j = i;
    while (j + 1 < steps.length && steps[j + 1]!.intent === steps[i]!.intent && steps[j + 1]!.target === steps[i]!.target) j++;
    const a = steps[i]!;
    const b = steps[j]!;
    out.push(`${round(a.at / 60, 2)}h-${round(b.at / 60, 2)}h ${a.intent}${a.target ? `:${a.target}` : ''} → (${b.x}, ${b.y})`);
    i = j + 1;
  }
  return out;
}

const [cmd, a1, a2] = process.argv.slice(2);
const main = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (!main) {
  // 読み込まれただけのときは何もしない。
} else if (cmd === 'trip-trace') {
  const r = runTrip(a1!, Number(a2 ?? 0));
  for (const l of segments(r.steps)) console.log(l);
} else if (cmd === 'trip') {
  for (const cond of Object.keys(TRIPS)) {
    for (const goal of [0, 1]) {
      const { steps, ...r } = runTrip(cond, goal);
      console.log(JSON.stringify(r));
      console.log(`   ${segments(steps).slice(0, 8).join(' | ')}`);
    }
  }
} else if (cmd === 'onway-trace') {
  const r = runOnWay(a1!, Number(a2 ?? 0));
  for (const l of segments(r.steps)) console.log(l);
} else if (cmd === 'onway') {
  for (const layout of Object.keys(LAYOUTS)) {
    for (const goal of [0, 1]) {
      const { steps, ...r } = runOnWay(layout, goal);
      console.log(JSON.stringify(r));
      console.log(`   ${segments(steps).slice(0, 8).join(' | ')}`);
    }
  }
} else if (cmd === 'trace') {
  const r = run(a1!, Number(a2 ?? 0));
  for (const l of segments(r.steps)) console.log(l);
} else if (cmd === undefined || cmd === 'table') {
  for (const layout of Object.keys(LAYOUTS)) {
    for (const goal of [0, 1]) {
      const { steps, ...r } = run(layout, goal);
      const first = segments(steps).slice(0, 8).join(' | ');
      console.log(JSON.stringify(r));
      console.log(`   ${first}`);
    }
  }
}

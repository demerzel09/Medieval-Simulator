# 設定のファイル（骨格の場面）

ここにあるのは、骨格（`packages/skeleton/`）の世界を作る設定のファイルです。書くのは、使う部品の組、追加の定義、世界の設定、置く物の一覧だけです。法則・感覚・記憶の規則・心はコードにあり、設定からは名前で呼びます。

## 走らせる・記録する・確かめる

```
npm run scenario -- run scenarios/season-forest.json                     # 走らせて、付いた心の名と版、記録の内訳と生死を出す
npm run scenario -- run scenarios/season-forest.json --days 10 --record out.json.gz   # 記録のファイルを書く
npm run scenario -- verify out.json.gz                                    # 記録から再生・設定から走らせ直しで同じになるか
npm run scenario -- export season-forest > scenarios/season-forest.json  # 構築関数の場面を設定に書き出す
npm run scenario -- export village:near_1out_solo:a > scenarios/village/near-1out-solo-a.json   # 村の条件と個性の種を書き出す
npm run scenario -- knowledge out.json.gz --person P1 [--at 日] > k.json # 記録の途中の心象を、出所付きの知識のファイルに取り出す
npm run scenario -- expand branch.json > branch-expanded.json           # 知識のファイルを心象に展開した設定を書き出す
```

画面で見るには、`npm run dev` のあと `http://127.0.0.1:5173/?skeleton=season-forest` を開きます（launch.json「骨格: 記録の画面（季節の森）」）。画面では設定のファイルを選んで走らせるか、記録のファイルを開いて再生します。

物の札 `mind`（定義から継いだ値と、置くときの上書き）に登録されていない心の名があると、最初の刻みの前に、物のIDと心の名を示して止まります。途中で置いた物や法則で生まれた物も、最初に選ぶ前に同じように確かめます。

記録のファイル（`skeleton-recording/2`）には、設定そのもの、使った法則・感覚・記憶の規則・心の名と版、走らせ始めたときに人物ごとに付いていた心の名と版（`assigned`）、初期状態、記録（ledger）、最後の状態の要約が入ります。`verify` は三つを確かめます。
- 部品の版が、いまのコードと同じか（心の版を残していない旧形式 `skeleton-recording/1` の記録は、心は名だけを比べる）
- 記録から再生すると、最後の状態と記録が同じになるか
- 設定から走らせ直すと、同じになるか

## 書き方（`skeleton-scenario/1`）

```json
{
  "format": "skeleton-scenario/1",
  "name": "例",
  "description": "説明",
  "modules": ["fruit", "season"],
  "defs": [{ "name": "bigTree", "parent": "treeA", "attr": { "cap": 24 } }],
  "world": { "days": 72, "dt": 10, "pairOrder": "sorted" },
  "things": [
    { "id": "nature", "def": "nature" },
    { "id": "wood", "def": "forest", "x": 0, "y": 0 },
    { "id": "T", "def": "bigTree", "x": 0, "y": 0, "attr": { "ripenPerHour": 0.5, "sowPerDay": 2, "lifespan": 34560 } },
    { "id": "home", "def": "home", "x": 60, "y": 0 },
    { "id": "P1", "def": "patroller", "x": 61, "y": 0, "attr": { "appetite": 7 } }
  ]
}
```

- **`modules`**: 部品の組の名です。
  - `fruit`: 自然・木・実・刃物・人・家と、その法則、視覚、採取者の心
  - `grain`: 穀物の畑・穀物・粥・炉と、加工の法則
  - `season`: 時期のある木・森・巡回者と、枯れる・まく法則、見込みの記憶の規則、巡回者の心
  - `novel`: 新しい事物の段の一揃い。果実と穀物の定義と法則に、新しい種類（大麦・新しい木・堅い実・似た物）と試作の心の人（`learner`）の定義、見た目の知覚、効き目の記憶、試作の心と採取者の心を足したもの。視覚の代わりに見た目の知覚を使うので、`fruit`・`grain` とは重ねずに単独で使います
  - `social`: 村。他の人の振る舞いを写す知覚だけで、`novel` に重ねます
  - 組は挙げた順に登録します。同じ法則・感覚・記憶・心を持つ組を重ねると、登録のときに止まります
- **`defs`**: 追加の定義（データ）です。同じ名の定義があれば置き換えます。親の定義から既定値を継ぎます。
- **`things`**: 一覧の順に、定義から置きます。
  - `x`・`y` は位置です。`attr`・`state`・`res`・`rel` は、定義の既定値への上書きです。
  - 心は札 `mind` で付きます。家への所属は法則「住む」で得るので、書く必要はありません。木がどの森に属するかも、位置で決まります。
  - 物どうしのつながりとして書けるのは、位置と、付いている関係（`state.attachedTo`。木に付いた実、人の持ち物）と、置いたときの心象（`rel`。例えば穀物を加工すると食べ物になるという知識）だけです。
  - `knowledge` には、置いたときの心象に足す知識のファイル（設定のファイルからの道のり）を挙げられます。`run` と `expand` は、組み立ての前にそれを `rel` に展開し、出所を `knowledgeFrom` に残します。展開した設定は記録に入るので、記録は知識のファイルなしで `verify` できます。展開していない設定は組み立てで止まります
- **自然（札 `grows`・`sink` を持つ `nature`）**: 実り・腐り・種まきの相手なので、果実の段では一つ置きます。
- **時間**: 時間は分で書きます（1 日 = 1440、季節の一年 = 24 日 = 34560）。
- **id の番号**: `頭#番号` の形の id を置くと、その番号までは、後で生まれる物の id に使われません。

## 置いてあるファイル
いまのファイルは、構築関数の場面（`packages/skeleton/`）を `export` で書き出したものです。初期の実を木に付ける記録（`seed`）を除いて、構築関数の場面と同じ記録・同じ状態になります（テスト）。
- `fruit-one`・`fruit-two`: 一本の木と採取者一人・二人
- `placed-village`: 置くだけの村
- `grain-naive`・`grain-knows`: 穀物の段（違いは心象の知識だけ）
- `season-orchard`: 時期の違う三種の木が森ごとに一本、巡回者 2・採取者 2
- `season-forest`: 森が六つで、木は種をまき、寿命で枯れる。二段で覚える巡回者と、一本ずつ覚える巡回者

- `novel-grain`: 実の少ない木と穀物の畑と炉。加工を知らない試作の心の人が、試して粥を見つけるか
- `novel-barley`: 畑が大麦の畑。大麦は穀物と同じく量 1 を 1 時間で粥にできるが、見た目が違う。技能の転用・保持の試験で、穀物の後に挟む経験（普通の大麦）
- `novel-barley-fast`: 畑が大麦の畑で、大麦は量 1 を 0.1 時間（約 2 刻み）で粥にできる（定義 `barley` の `work` を上書き）。技能の転用・保持の試験で、穀物の後に挟む経験
- `novel-grain-nofruit`: `novel-grain` から実の木と実を除いた場面。食べる手段は穀物を炉で粥にすることだけ。技能の転用・保持の試験で、知識を持って戻る場面

構築関数の計算で決めていた値（森の木の位置、家の周りの人の位置、場面の選択から写した属性、村の個性の値と、皆が初めから持つ果実の知識）は、ここでは書き出した結果の数値になっています。

`village/` には 4 人の村を置いています（30 日を走らせると 1 分半ほどかかるので、画面の一覧と `digests.ts` の対象から外しています）。名は `条件-種` で、条件は `packages/skeleton/village.ts` の `villageConditions` です。
- `near-1out-solo-a`: 炉が家の脇、外れ値 1 人、見て学ばない（加工を覚えた人の食事が途切れる理由を調べる場面）
- `apart-1out-watch-a`: 炉が (25,25)、外れ値 1 人、見て学ぶ（観察距離を変えて比べる場面の基準）

## 知識のファイル（`skeleton-knowledge/1`）

記録の途中から取り出した、一人の心象の項目と、その出所です。出所は、元の設定の名、元の記録の要約（`final.ledgerHash`）、人、取り出した時刻（分）、項目の名の頭（既定は効き目の型 `aff:s:`）です。心象は記録を再生して作り直すので、走らせたときの心象と同じになります（テスト）。次の例は `novel-grain` を 30 日走らせた P1 のもので、`rel` は一項目の一部だけを示しています。

```json
{ "format": "skeleton-knowledge/1",
  "source": { "scenario": "novel-grain", "ledgerHash": "12dd32b4a5b295", "person": "P1", "at": 43200, "prefix": "aff:s:" },
  "rel": { "aff:s:process:grain": { "n": 411, "s": 53 } } }
```

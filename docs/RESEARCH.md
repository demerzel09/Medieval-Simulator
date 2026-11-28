# 生活・学習の社会シミュレーターで検証する問い

<a id="central-question"></a>

## 部分が学び続ける知性をどう作るか

研究全体の問いは「全体を毎回作り直さずに、部分が働き、学び、変わり続けられる知性をどう作るか」である。中心仮説である「多階層の分散自律系」では、各部分が局所的な情報で働き、上位や他の部分との限られたやり取りを通じて協調する。難所は、一部が新しい条件を学んだときにも、以前の技能や他の部分との協調が保たれるかである。[仮説を整理した対話記録](archive/distributed-autonomous-intelligence-summary.md)

生活世界でこの仮説を評価するには、環境変化の前後で、何を学び直したか、何をそのまま使えたか、その結果どの行動が可能になったかを追う。たとえば炉の場所を変える実験なら、新しい場所を見つけるまでの経験と、見つけた後に以前の手順で粥を作って食べられるかを分けて見る。村ではさらに、本人の発見を、仲間がどの場面を観察できたかと結びつけて調べられる。現在の村で実測したのは、炉の初期配置や観察距離が違う条件での習得と生存である。[村の対照実験](STATUS.md#comparison-check)

<a id="learned-categories-question"></a>

### 似た物をどう扱い、いつ区別し直すか

人間や他の動物は、未経験の物に出会ったとき、何を手がかりに以前の経験を使い、どんな経験が重なると物の区別を変えるのか。見た目が似た物でも、食べられるか、加工に時間がかかるかで、行動に必要な区別は変わりうる。この生活世界でも、見えた特徴や試した行為の結果から役立つ区別を学び、別の個体に経験を使いながら、以前の技能を保てる仕組みがあるかを調べる。

既存の調査を足場に、人間や他の動物にどんな経験を与え、何を観測したかを原著で確かめる。その実験結果から導ける予測と、それを説明するモデルの仮定を記す。次に、区別を学ぶ仕組みの候補を少数に絞り、同じ観測と行為の条件で比較する。別個体への最初の予測、外れた後の行動、元の技能の保持を追い、どの条件でどの仮説が役立ったかを見る。[認識と記憶形成の調査](#recognition-memory)・[新しい事物の試作と限界](#new-things)・[次の試験計画](NEXT_SESSION.md#learned-categories)

**世代を通じて形成される行動の傾向と、個体が経験から調整する部分。** ユーザーの仮説は、動物が生活環境に応じた限られた行動の手持ちを発達の中で備え、個体は状況に応じてそれらを選び、組み合わせる、というものだ。近縁なマウスの研究では、養育行動の複数に関わる遺伝的な差と、巣作りに選択的に関わる差が見つかった。ミツバチでは、経験個体のダンスを追ったことがない個体も最初のダンスを行ったが、方向や距離の伝え方には経験の有無による差があった。こうした例を手がかりに、行動を可能にする仕組みと、その使い方を個体が経験から調整する過程を検討する。[Bendeskyらの養育行動の実験](https://pmc.ncbi.nlm.nih.gov/articles/PMC5600873/)・[Dongらのミツバチの実験](https://labs.biology.ucsd.edu/nieh/papers/DongScience.pdf)

シミュレーターでの比較案は、採る、運ぶ、加工するといった再利用できる行動の部品を備え、各部品がどんな条件で何をもたらすか、どの順に使うかを経験から調整する方式である。物の名前を与えない場面で、組み合わせた経験のない条件でも、部品を選び直して食事を得られるかを調べる。同じ行動の部品を持つ対照で、選び方を経験から調整したときの試行数と、元の場面へ戻ったときの技能の保持を比べる。これは階層的なモデル選択を生活行動で試す一案である。[予測と制御の部品を選ぶMOSAICの原論文](https://www.sciencedirect.com/science/article/pii/S0893608098000665)

<a id="experiments"></a>

## 三つの研究と生活世界の対応

この環境が受け持つのは、人物に届く情報、身体と資源の制約、他者との接触をそろえて、認知方式の違いがどんな結果を生むか観察できるようにすることである。以下の「比較案」は、この目的に合わせて組み立てた実験候補である。今回確認した実装と記録は[現在の状態](STATUS.md#connections)にまとめている。

| 研究が問うこと | すでに使える材料 | この生活世界での比較案 |
|---|---|---|
| **latent-state-adaptation** は、凍結した言語モデルが予測と観測のずれを手がかりに仮説を調べ、経験をどこまで持続する内部状態に反映できるかを問う。[研究元](https://github.com/demerzel09/latent-state-adaptation) | 旧設計でこの研究を直接参照し、一時的な例外と持続する変化を区別する考えを取り入れた。季節の採取では、予測誤差をどの記憶に割り当てるかを比較している。[当時の設計](baseline/MODULAR_PREDICTION_AND_ACTION_PLAN.md)・[誤差の割り当て](#credit-assignment) | 木に実がないという同じ観測を、一度だけの欠乏と実る時期が変わった条件で与える。次回の見込み、再訪先、その後も修正を保持するかを比べる |
| **minimal-enactive-agent** は、身体と環境が互いに影響する中で、内部状態が行動と生存をどう変えるかを問う。現行の方策は個体の生涯中には重みを更新しない。[研究元](https://github.com/demerzel09/minimal-enactive-agent) | 採る、歩く、加工する、食べると身体や資源の状態が変わり、次に見える物も変わる。供給の異なる世界で採取者の生存を記録できる。[採取の実験記録](archive/SKELETON_DESIGN_NOTES.md#observations) | 視界、食物の供給、初期の栄養を固定し、内部状態を使う方策と使わない対照を比べる。採った量に加え、栄養の余裕と生存期間を見る |
| **scone-hmosaic** は、筋骨格運動の複数条件に共通する予測・制御モジュールを得て、その選択・再結合・局所適応を検証する構想である。[研究元](https://github.com/demerzel09/scone-hmosaic) | 季節の巡回者は種類・個体ごとの見込みを使う。未知の物の試作では、大麦に移った人物が穀物で得た加工経験を使えるかを測った。[階層的な選択](#model-selection)・[新しい物への転用](#new-things) | 一つの採取・加工条件で得たモデルを別の場面で選び直せるかを、作業の成功、無駄な試行、以前の技能の保持で比較する |

### 社会を実験条件にする

一人が加工を発見しても、村全体に技が伝わるには、仲間が何を見て何を覚えるかが効く。4人の村では、炉を休み場から離すと、作業を見た人物が「穀物は加工できる」と覚えても必要な場所を特定できず、家で失敗を繰り返した。個体の初期知識と環境を記録し、観察相手、作業場所、住民の入れ替わりを変えると、個体の発見と集団への伝達を別々に測れる。[村の条件と結果](#social-learning)

一部の学習が他の技能にどう影響するか、既存の部分をどこまで再結合できるかという論点は、三つの研究を横断する評価の候補になる。11月の対話で整理した観点には、更新の局所性、中央への依存、継続的な適応、通信や計算の費用がある。[多階層の分散自律系についての対話記録](archive/distributed-autonomous-intelligence-summary.md)

## 環境設計を支える調査と実験記録

以下は2026年10月の設計調査、各時点の実装、実験結果、当時の提案である。資源と知覚の境界は第1〜8節、採餌の記憶は第9節、モデル選択と村での学習は第10節に根拠を置く。現在の実装との差分は[実装状況](STATUS.md)、着手順は[引き継ぎ](NEXT_SESSION.md)を参照。

問いは、世界と人物を単なる処理の入口にせず、**何が実在し、誰が何を管理し、どの条件で何が変化するか**を、実装に先立って定められるか、である。仕組みの抽象化だけでは、食べ物の実在、保管、競合、身体への作用を説明できない。

出発点として、**資源を管理する世界と人物、両者を拘束する法則、具体的な資源へ作用する過程**を核にするのが妥当である。ただし、これは下記の理論から得た区別を組み合わせた、このプロジェクトの設計判断である。一つの既成理論がこの世界全体を証明・規定しているわけではない。

根拠には役割の違いがある。REAは資源・出来事・主体の関係、Valueflowsは具体的な資源と過程の入出力、DDDは整合性と責任の境界、存在論は実在物・性質・過程の区別を助ける。経済理論は、その上で情報差・権利・約束・利害を持つ人物間の営みを説明する。記録方式やクラス配置は、この構造を実現する段階で選ぶ。

<a id="why-stalled"></a>
### 前回の設計が止まった理由

この調査の出発点は、前回の設計が大枠の構造で失敗して止まったことである。記録は次のとおり。2026-09-25の[適合調査](archive/ARCHITECTURE_FIT_AUDIT.md)は、刺激の受信・解釈・動機・判断がsim内で混ざり、日次処理が仕事・給与・消費を直接更新していると判定した。世界側は資源と過程ではなく、処理の入口で組まれていた。その後の設計は人物内部の判断方式へ集中し、[運用契約](foundations/HMOSAIC_RUNTIME_CONTRACT.md)・[形式仕様](foundations/HMOSAIC_FORMAL_SPEC.md)など5本約1,800行と、[実装前レビュー](foundations/HMOSAIC_IMPLEMENTATION_READINESS_REVIEW.md)の未決12項目を生んだ。接続試作の[v25](baseline/HMOSAIC_RECOVERY_V25_RESULT.md)では、回復の候補に休息がなく初日に疲労死し、修正後も食品取得・食事が接続されず全員が栄養死した。再編直前の[引き継ぎ](archive/NEXT_SESSION_HISTORY_2026-10-24.md)の「次の作業」は遠隔在庫の表示項目の分離であり、90日生存は未達のままだった。

反省は二つある。第一に、変化を起こす仕組みが「過程」として一種類に揃っておらず、食事のような基本の作用が人物内部への特別な配線作業になり、着手されなかった。第二に、動く骨格がないまま判断方式の細部と契約を増やし、要件を実行から抽出できなかった。資源・法則・過程を核にするという本調査の結論は、この二点への答えである。ある程度自律的に動く骨格を先に作り、細かな要件は動かしながら抽出して直す。

## 根拠の読み方

- **一次資料で確認した事実**: 著者・標準化団体・実装元の説明と、対象箇所のソースコード。資料ごとに確認範囲を示す。
- **構造上の類似からの推論**: 理論の採用を著者が明言していない実装にも、比較に使える分離がある。類似だけでREA・DDD実装とは呼ばない。
- **本プロジェクトで採用する制約**: 根拠を参照して[DESIGN](DESIGN.md)に定める。外部理論の権威と、こちらの採用判断を混同しない。

調査は2026-10-24までの公開資料の対象箇所に限る。リンク先全体の通読、標準全文の購入・照合、外部実装のビルド・実行はしていない。「確認範囲に完全な適用例がなかった」は、世界中に存在しないという意味ではない。

<a id="rea"></a>
## 1. REA――何が変わり、誰が関わったか

McCarthyのREAは、経済資源、資源を変化させる経済イベント、関与するエージェントとその関係を中心に置く。会計上の集計値だけでなく、資源の増減や交換の実態を追う出発点になる。[McCarthy, 1982（出版社）](https://doi.org/10.2308/TAR-4487748)

このプロジェクトでは、パンを買ったつもり、代金を払う約束、実際に引き渡されたパンを分ける根拠になる。人物の判断だけから所持量や栄養を増やす構造を避けられる。一方、経済資源という範囲を、そのまま自然界の全存在や身体生理へ拡張することはできない。

### REAを用いたシミュレーション

Laurier・Poelsの *Invariant Conditions in Value System Simulation Models*（2013）は、REAの三公理を供給連鎖・価値連鎖・業務過程の三層に言い換え、ExSpecTの色付き時間付き階層Petri netでBeer Gameの価値系を離散事象シミュレーションとして動かした。資源・出来事・主体の関連を、動作するモデルの整合条件へ進めた直接的な先例である。2026-10-24に公開著者稿の全文（本文30ページ）を読んだ。[大学掲載の論文と公開稿](https://biblio.ugent.be/publication/4087707)

論文の表1が言い換えた不変条件は次のとおり。第一公理: 各経済資源には少なくとも一つの流入事象と流出事象があり、事象は識別できる資源に作用する（供給連鎖では「資源は組織から組織へ流れる」）。第二公理: 資源を消費する事象は、いずれ資源を生産する事象と対になる。著者はこれを業務過程の段階では「物質保存則」と呼ぶ（価値連鎖では「交換に関わる各組織は資源を手放して別の資源を得る」）。第三公理: 各経済事象には組織内の責任者が少なくとも一人いる（供給連鎖では「交換には二つ以上の組織が要る」）。さらに、公理の違反はモデルの境界を示す印として使える。工場モデルで水・麦芽に流入が無く、廃棄物に流出が無いことを、著者は「モデルの境界にいる合図」と読み、拡張の指針にしている。

モデルの構造も参考になる。経済事象はトークン（資源）を消費・生産する遷移、在庫は単一トークンを持つ店（store）、未履行の注文・受注残は約束を表す店、情報の流れは資源の流れを調整する別のトークンである。資源を変えない事象は「業務事象」として経済事象から区別される。モデルファイルは公開されておらず、ExSpecTは入手できない（Bakkenist社の製品で、後にProtosへ統合されたと2005年の文献にある）。

ただし、この論文の公理は「健全な代謝」を前提に置く。資源は永久に貯蔵されず、企業は努力に報われる。こちらでは、支払い不履行、浪費、資源の滅失、飢餓死も成立する必要がある。将来の対価への期待と、実際に得た対価を分け、取引の成功や資源の有効利用を世界の必然にしない。身体・自然過程・変換の速度は扱っておらず、時間は遷移の遅延だけである。

<a id="rea-figure"></a>
### REAの図そのものと、単位・協調空間

2026-10-24、ユーザーの「新しい概念を作らず、調査の中にある適切なものを使え」という指摘を受けて、REAの図そのものを一次資料で確認した。結論は、**大構造の図はREAの基本図と、REAU／ISO 15944-4 の経済単位・協調空間でそのまま表せる**。こちらが言い換えた「資源・行為者・境界」は不要で、REAの語を使う。

**基本REA。** 経済資源、経済事象、経済主体の三つと、四つの関係からなる。stock-flow は資源と事象の関係で、事象が資源の流入か流出かを表す。duality は事象と事象の関係で、資源を得るには別の資源を手放すという対を表す。participation は事象と主体の関係で、from と to の二役を持つ。custody は主体と資源の関係で、保管を表す。定義は、経済資源が「主体の制御下にあり、主体から主体へ移転できる価値あるもの」、経済事象が「資源の制御の主体間の移転」、経済主体が「事象に参加できる者」。知識レベルには経済資源タイプ（資源の型）、経済コミットメント（将来の事象を行う義務。資源タイプを reserves し、事象に fulfils される）、経済契約（コミットメントの入れ物）、業務過程がある。出典は INTEROP プロジェクトの講義資料（[Johannesson 2006](https://people.dsv.su.se/~distans/INTEROP/INTEROPWP10/BMREAIntro.pdf)、教育目的の利用が許可されている。スライド6〜8、12、17、20）。

![図A　REA の基本図](figures/research-figA-rea.svg)
<!-- 図の正本は figures/src/research-figA-rea.mmd。scripts/docs/render-figures.cjs で SVG を再生成する -->

**単位と協調空間。** McCarthy 1982 の control participation は、事象・内部主体・外部主体の三項関係である。Hruby 2006 以降の多くの実装は二項の participation に置き換えた。[Laurier・Kiehn・Polovina 2011](https://research.dial.uclouvain.be/bitstreams/be52fc37-08b2-4c22-a563-9e12650d5679/download) の REAU は、これを**経済単位（unit）**として明示する。経済単位は「経済事象の効果を受ける（一群の）自然人・法人」で、同じ人物が主体と単位の両方を演じられる。stock-flow は「どの単位にとっての流入か流出か」、duality は「どの単位にとって流入事象と流出事象が対になるか」、participation は「どの単位のために参加するか」として、すべて単位に相対的な三項関係になる。企業中心の依存ビューでは単位が暗黙で一つだが、供給連鎖中心の独立ビュー（ISO/IEC 15944-4 の OeBTO）では、単位どうしの**協調空間**で流入・流出を扱い、内部主体は協調空間に現れず、双対性は協調空間に一つだけ存在して全当事者がその存在に合意する。ISO 15944-4 の要旨は、業務取引を「当事者ごとに一つ、二つのREA構成を接合したもの」と述べる（[FDIS 要旨](https://www.jtc1sc32.org/doc/N1501-1550/32N1511A-ABSTRACT_FDIS_15944-4_doc)。本文は委員会草案PDFが破損しており未入手）。

![図B　経済単位と協調空間](figures/research-figB-units.svg)
<!-- 図の正本は figures/src/research-figB-units.mmd。scripts/docs/render-figures.cjs で SVG を再生成する -->

**Valueflows の核。** 公式序文は、主体（Agent）が経済事象（Economic Event）を行って経済資源（Economic Resource）に作用し、事象は資源を produce・modify・consume・use するか、主体間で transfer するか、場所間で transport すると述べる。過程（Process）は流れをつなぎ、交換（Exchange）は合意に基づく二つの相互の流れである。[序文](https://www.valueflo.ws/introduction/core/)

**こちらの言い換えとの対応。** 行為者は経済主体（自然は Valueflows の EcologicalAgent）。境界は経済単位とその custody。所属はどの単位の保管下にあるか。行為は経済事象。境界内の変換は、同じ単位の中で consume・use（減分）と produce（増分）が双対になる変換過程。境界を越える移動は、単位間の交換・移転で、give と take が双対になり、協調空間で両単位が合意する。影響範囲は、事象の stock-flow と from／to を単位ごとに読んだものに他ならない。したがって新しい概念は要らない。残るこちらの追加は、自然を主体に置くこと、身体を資源に置くこと、法則に速度と時間を持たせることの三つで、これはREAもValueflowsも扱わない。

<a id="event-as-action"></a>
### 作用としての出来事：資料に共通するもの

同日、ユーザーは「境界とは、存在単位どうしの資源の取引、さらに言えば相互作用であり、物理現象もその一種で、要するに事物に何らかの作用があるということではないか。資料はどれも同じことを扱っているはずだ」と指摘した。資料と実装を読み直すと、そのとおりである。どの資料も、**事物（作用を受け、状態を持つもの）**と、**事物への作用（参加者を持ち、事物の流入と流出が釣り合う出来事）**の組を原始概念にしている。境界・取引・相互作用・物理現象は、作用の種類か見方であって、別の部品ではない。

| 資料 | 事物 | 作用 | 参加者 | 釣り合い | 境界はどこに現れるか |
|---|---|---|---|---|---|
| REA（McCarthy 1982、Geerts・McCarthy） | 経済資源 | 経済事象。「資源の制御の主体間の移転」 | 経済主体。from と to | duality。資源を得るには別の資源を手放す | 事象そのもの。二主体の間で制御が移る点 |
| Hruby 2006 の整理 | 同上 | 交換過程（give・take）と変換過程（use・consume・produce）の二種。五つの stock-flow | 交換は二主体、変換は一主体 | 交換の双対と変換の双対 | 交換は主体間、変換は主体内。[Laurier・Bernaert・Poels 2010 の統合モデル](https://www.scitepress.org/Papers/2010/28717/28717.pdf) は両者を一つにする |
| REAU、ISO/IEC 15944-4 | 同上 | 同上。単位にとっての流入か流出か | 経済単位 | 協調空間に一つだけ存在する双対性に全当事者が合意 | 協調空間。二つのREA構成の接合面 |
| Laurier・Poels 2013（Petri net） | トークン（店に置かれた資源） | 遷移（processor）。入力トークンを消費し出力トークンを生成 | 遷移を担う系（組織） | 第二公理を「物質保存則」と呼ぶ | 系と系をつなぐ pin。組織間の資源の流れはそこを通る |
| Valueflows、hREA | EconomicResource | EconomicEvent（produce・consume・use・transfer・move）と Process | Agent（Person・Organization・EcologicalAgent）。provider と receiver | action 効果表の増減、Exchange は合意に基づく二つの相互の流れ | transfer 系の action。provider と receiver が異なる事象 |
| BFO | 継続体（物、性質、傾向性） | 過程（occurrent）。時間に展開する変化 | 過程への参加（participation） | 定めない | 定めない。参加者が複数の過程がそれにあたる |
| 経済理論（Williamson 1981） | 財・サービス | 取引。「財やサービスが技術的に分離可能な接面を越えて移転するときに生じる」 | 取引の両当事者 | 契約で定める | 接面（interface）が取引を定義する。[要旨](https://acawiki.org/The_economics_of_organization:_The_transaction_cost_approach) |
| Coad のカラーモデリング | 緑（Party・Place・Thing） | 桃（Moment-Interval。追跡すべき時点・期間の出来事） | 黄（Role を担う Party） | 青（Description）が型を与える | Moment-Interval が複数の Party を結ぶ |
| DDD（Evans、[Fowler の要約](https://martinfowler.com/bliki/DDD_Aggregate.html)） | 集約（単位として扱う対象の塊） | トランザクション。「集約の境界を越えてはならない」 | 外からは集約ルートだけを参照 | 集約内で不変条件を保つ | 集約の境界。集約間の変化は別のトランザクション |
| abcEconomics（確認版） | 主体の在庫（haves）と予約量 | sell・buy の申し出、accept、give | 送り手と受け手 | 申し出で予約し、受諾で両側を更新 | 受け手側は accept で即時更新、送り手側はメッセージ到着時に commit。両側は別の時点で更新される |
| Mars Sim（確認版） | ResourceHolder の在庫（Settlement・Vehicle・Person・Equipment） | retrieve と store の二段。Trade ミッションは交渉、売り荷の降ろし、買い荷の積み込みを別の局面で行う | 移転元と移転先の保持者 | 容量を超えた分は返す | 保持者の切り替わり。両側の確定は同時ではない |

この表から三つが言える。第一に、原始概念は「事物」と「事物への作用」で足りる。参加者（主体）は作用の属性であり、境界は作用の両側に別の保管者がいることの別名である。第二に、作用には釣り合いの規則がある。REAの双対性、Petri netのトークン保存、Laurier・Poelsの「物質保存則」、物理の保存則は、同じ要請を別の語で言っている。こちらが「法則」と呼んだものは、作用の型が持つ釣り合いと速度の規則である。第三に、実装上の分かれ目は「両側を一つの作用として確定するか、二段に分けるか」にある。REA、ISO 15944-4、Valueflows の Exchange は一つの双対性として扱い、abcEconomics と Mars Sim は予約を挟んだ二段で扱う。DDD の「トランザクションは集約の境界を越えない」は、作用そのものを一つの単位にすれば両立する。

したがって大構造の原始概念は、REA/BFO の語で、資源（事物。身体を含む）、出来事（事物への作用。参加者、流入と流出、釣り合い、速度と期間）、主体（参加者。人物と自然）、型（知識レベル。資源タイプ、過程仕様、効果表）の四つに収まる。取引は二主体の交換の双対、物理現象は自然を参加者とする作用、知覚と伝達は複写しても元が減らない情報という事物への作用である。「境界」「行為者」「影響範囲」という言い換えはこの四つから導けるので、本文の語としては使わない。

**ユーザーの定式化（2026-10-24、合意）。** 「事物の属性ごとに、決まる作用が双方向で起こる」と考えると、さらに簡単になる。作用の型は事物の属性（量、鮮度、所在、保管者、栄養、温度、知識）ごとに定まり、作用は関わる二つの事物の双方の属性を同時に変える。資料の対応は次のとおり。REA の stock-flow は資源の量という属性への作用で、duality がその双方向性である。hREA の action 効果表で transfer・move が `DecrementIncrement`（片方を減らし片方を増やす一つの効果）として定義されているのは、この双方向の作用を一語で表したものにあたる。Petri net の遷移は入力の店と出力の店のトークンを同時に変える。物理の相互作用は、関わる属性（質量、電荷、温度）ごとに法則が決まり、作用と反作用が対で起こり、保存則が釣り合いを与える。BFO では、性質と傾向性を持つ継続体が過程に参加する。知覚は、観測対象の可視属性と観測者の知識属性の間の作用で、対象側の変化がゼロに近い双方向の特殊例である。この定式化では、主体・単位・境界は、作用に参加する事物と、その保管者という属性から導かれる派生概念になる。

**ゲームエンジンとの対応と相違（ユーザーの指摘）。** Unity の GameObject・Component・毎フレームの Update と物理ステップは、事物・属性・作用に対応する。公式マニュアルでは、物理ステップ（衝突検出、剛体の積分、OnCollisionEnter 等の呼出し）が FixedUpdate または Update の直後に走る（[実行順](https://docs.unity3d.com/Manual/execution-order.html)）。Unity の ECS では、Entity は識別子、Component はデータ、System がそれを処理する論理で、データと論理を分ける（[Entities の概念](https://docs.unity3d.com/Packages/com.unity.entities@1.0/manual/concepts-intro.html)）。これは「属性ごとに決まる作用」を System として書く形にあたる。際立った相違は、こちらでは資源のやりとりが厳格なことである。ゲームエンジンは Update の中で任意の対象を任意に書き換えられ、何かを無から生成しても止めないが、こちらでは作用だけが属性を変え、作用は双方向で釣り合い、Laurier・Poels の不変条件（流入と流出、消費と生産の対、責任者）を検査に通す。前回の失敗は、この「Update で何でもできる」形に近づいたことでもある。

<a id="attribute-driven-impl"></a>
### 属性が作用を決める実装は、調査の中にあるか

ユーザーの「事物・属性・作用の三つが重要で、属性は事物に属し作用の性質を決める。調査にそういう実装はないか」という問いで、資料と実装を「属性が作用を決めるか」「両側を一度に変えるか」「釣り合うか」「時間を持つか」の四点で見直した（2026-10-24）。Mountaincore のリンクは `rossturner/mountaincore` が正しく、本節で修正した。

| 実装・形式 | 事物と属性 | 属性が作用を決めるか | 両側を一度に変えるか | 釣り合うか | 時間を持つか |
|---|---|---|---|---|---|
| 色付き Petri net（Laurier・Poels の ExSpecT、[CPN の定義](https://en.wikipedia.org/wiki/Coloured_Petri_net)） | トークンが色（データ値）を持ち、店は色集合を持つ | 決める。遷移のガードは色の式で、偽なら発火しない。弧の式がどの色のトークンを消費・生成するか定める | 発火で入力の店と出力の店を同時に変える | 弧の式で消費と生成を対応づければ釣り合う | 時間付き CPN が時刻と遅延を持つ。[CPN Tools](https://cpntools.org/) は無償だが 2015 年の 4.0.1 で開発停止、CPN IDE に置き換え |
| [Mountaincore](https://github.com/rossturner/mountaincore/blob/08afcf6d276f0d4a75c14bf34e02d169a4322ea8/core/src/main/java/technology/rocketjump/mountaincore/entities/model/Entity.java)（Java、MIT） | `Entity` が物理・位置・行動の部品と、クラスをキーにした `EntityComponentMap` を持つ。`update` は行動部品にだけ委譲 | [ConsumeFoodAction](https://github.com/rossturner/mountaincore/blob/08afcf6d276f0d4a75c14bf34e02d169a4322ea8/core/src/main/java/technology/rocketjump/mountaincore/entities/ai/goap/actions/nourishment/ConsumeFoodAction.java) は食品割当て（属性）の有無と経過時間（6秒）で決まる | 食品数量 −1 と需要 +50 を同じ `update` で行う | 釣り合わない。両方とも固定値で、数量と需要の対応は無い。割当ての解放は別の場所 | 経過時間で完了する |
| Rust 版 COLONY（[components.rs](https://github.com/ryankopf/colony/blob/e9a8f2bf621cb745d61a940fa69f9c8ac57a65ba/src/components.rs)、[eat.rs](https://github.com/ryankopf/colony/blob/e9a8f2bf621cb745d61a940fa69f9c8ac57a65ba/src/task_system/eat.rs)、Bevy ECS） | `PhysicalBody`（needs）、`Food`（nutrition・spoilage）などの部品 | System が部品の組（Query）で対象を選ぶ | 需要を上限に設定し食品を despawn する。同じ実行内 | 釣り合わない。`Food` の nutrition は読まれず、フィルタにしか使われていない | 無い |
| Unity ECS（[概念](https://docs.unity3d.com/Packages/com.unity.entities@1.0/manual/concepts-intro.html)、[System](https://docs.unity3d.com/Packages/com.unity.entities@1.0/manual/concepts-systems.html)） | Entity は識別子、Component はデータ | System が部品データを次の状態へ変える論理 | System の書き方次第 | 強制しない | 毎フレーム |
| Unreal Gameplay Ability System（[Attribute](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-attributes-and-attribute-sets-for-the-gameplay-ability-system-in-unreal-engine)、[Gameplay Effect](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-effects-for-the-gameplay-ability-system-in-unreal-engine)） | Actor が AttributeSet（Health 等の浮動小数の属性。基本値と現在値）を Ability System Component に持つ | Gameplay Effect は属性を変える方法だけを記したデータ資産で、修飾子（どの属性をどう変えるか）とタグ要件を持つ | 対象 Actor 一体に適用する。双方向ではない | 強制しない | Instant・Has Duration・Infinite の持続方針、周期、重ね掛け。実行時は Effect Spec という実例 |
| hREA の action 効果表 | EconomicResource の accountingQuantity と onhandQuantity | action ごとに増減が決まる | transfer・move は `DecrementIncrement` で二資源を一度に変える | 増減が対になる | 無い（時刻は事象の属性） |

結論は三つ。第一に、「属性が作用を決める」実装は調査の中に複数ある。形式としては色付き Petri net のガードと弧の式、エンジンとしては ECS の System と Unreal の Gameplay Effect、記録としては hREA の効果表である。第二に、「両側を一度に、釣り合いをもって変える」のは REA/hREA と Petri net だけで、ゲームとエンジンは両側を同じ更新で変えても釣り合いを強制しない。Mountaincore と COLONY の食事は、数量と需要が独立の固定値である。第三に、「属性ごとの作用の型」と「時間を持つ実例」を分けて持つ実装は Unreal の Gameplay Effect（資産）と Effect Spec（実例）、CPN の遷移と発火である。この三点を一つに持つ既存実装は確認できなかったので、基本のオブジェクトは、事物（Entity／Actor）、属性（Component／AttributeSet。保管者を含む）、作用の型（Gameplay Effect の資産に CPN のガードと REA の釣り合いを加えたもの）、作用の実例（Effect Spec と遷移の発火に時刻・期間・再評価を加えたもの）として、既存の語で組み立てる。TypeScript の ECS 基盤として [bitECS](https://github.com/NateTheGreatt/bitECS)（MPL-2.0、型定義あり）と [miniplex](https://github.com/hmans/miniplex)（MIT、型定義あり）があるが、採否は骨格の後に決める。

MAREAは名前と公開要旨でREAの利用を明示する多主体ビジネスシミュレータである。2018年の論文は、商社モデルの実行からイベントログを抽出し、プロセスマイニングへつなぐ実装を報告する。確認できたのは出版社の公開要旨などで、本文全体と対応ソースコードは未確認。2026-10-24に二度検索したが、原著（Vymětal・Schoeller 2012、Silesian University in Opava）を含めソースコードや配布物は見つからなかった。身体を持つ人物の生活世界全体の実装とは確認していない。[Itoほか, 2018](https://link.springer.com/article/10.1007/s10588-018-9268-6)

<a id="value-kinds"></a>
### 事物が持つ値の四区分：属性・状態・関係・資源

2026-10-25、ユーザーの問い「属性と状態（ステータス）は違うのではないか。友人の相性のように、相手との組や向きで変わるものは属性か状態か」から、資料を「値がどこに属し、何がそれを変えるか」で読み直した。結論は、値は四つに分かれ、基準は固定か可変かではなく**更新がそれを書くかどうか**である。「可変属性」という区分は置かない。更新が書くなら状態である。

| 区分 | 定義 | 例 | 資料の対応 |
|---|---|---|---|
| 属性 | 仕様の側の値。どの法則が当たり得るか、どの速さかを決める。更新は書かない。変えるには別の事物に置き換えるか、明示の出来事が要る | 男女、草食・肉食、見える範囲、採る速さ | REA・Valueflows の知識レベル（ResourceSpecification）、CPN の色集合とガード、Unreal GAS のタグ要件、Coad の青（Description）、BFO の傾向性 |
| 状態 | 運用の側の値。更新が書くものはすべて状態。種類のようでも変わる値（子供→大人、新鮮→腐敗、生→死）はここ | 位置、空腹、意図、生死 | Valueflows の EconomicResource の `stage`・`state`（仕様ではなく実物側）、BFO の性質（quality） |
| 関係 | 相手ごとに持つ状態。向きは両側が別に持つ | 友人の相性、好意、親子、所有、雇用。心象もこの形 | BFO 2020 の関係的性質、Valueflows の AgentRelationship と AgentRelationshipRole、Coad の黄（Role）、経済理論の特定相手への依存（ホールドアップ）と委任（プリンシパル＝エージェント） |
| 資源 | 量として保存される状態。釣り合いはここだけに掛かる | 栄養、鮮度、蓄え、廃棄 | REA の stock-flow と duality、hREA の DecrementIncrement、Petri net のトークン保存 |

法則のガードは四つとも読む。空腹（状態）なら食べられる物（属性）に、親（関係）なら自分の子に注意が向く、という規則は三つを一緒に読む。区別は読む側ではなく書く側にある。

確認した一次資料（2026-10-25）。BFO 2020 の公開コア定義（[公式案内](https://bfo-ontology.github.io/bfo-2020.html)、[定義ファイル bfo-core.ofn](https://github.com/BFO-ontology/BFO-2020/blob/master/21838-2/owl/bfo-core.ofn)）は BFO_0000145「relational quality」を「b は性質であり、互いに異なる c と d が存在して、b が c にも d にも特異的に依存する」と定義する。Valueflows の型定義 [`@valueflows/vf-graphql`](https://www.npmjs.com/package/@valueflows/vf-graphql) 0.9.1-alpha.4（`schemas/agent.gql`、`index.d.ts`）には `AgentRelationship`（二主体と `relationship: AgentRelationshipRole`）と `AgentRelationshipRole`（「二つの主体の間に存在する経済的な関係の役割。member、trading partner など」）がある。[流用範囲の表](#rea-reuse)に挙げた EconomicResource の `stage`・`state` は実物側の項目である。Coad の役割と経済理論は[第4節](#other-modeling)・[第6節](#economics)の記録のとおり。

資料に無いもの。相手の属性と自分の状態（空腹、関心、注意）から何に注意を向けるかを選ぶ規則（関心の段）は、どの資料にも無い。候補として Unreal の AI Perception の所属フィルタ、Mountaincore の派閥があるが未確認。対に付く状態を一級の部品として持つ ECS として Flecs の relationship があるが未確認。四区分を一般の法則に落とすには、男女・捕食・親子・友人・所有・雇用を要件として集め、定義が全部に当てはまるかを見る。

<a id="conventions"></a>
### 種類が増えても壊れない書き方の定石

2026-10-25、ユーザーの問い「派生（継承）を使わないと、事物の種類が増えたときフラグと if のお化けにならないか。オブジェクト指向とその後の研究に定石があるのではないか」に答えて、関連する定石を一次資料で確かめた。結論は、分野を越えて同じ形に収束している。**種類は型やクラスではなくデータであり、振る舞いは組に対する規則で、規則は札の組で選ぶ。** 事物の派生クラスにメソッドを持たせる形は、相互作用が二つの事物の間で起こるため片側しか選べず、相手側の分岐（種類 × 種類）が残る。

| 定石 | 内容 | 確認した一次資料 | ここでの対応 |
|---|---|---|---|
| 継承より合成 | 振る舞いは部品の組合せで作り、クラス階層で作らない。Gamma ほか『デザインパターン』（1994）の原則 | [Wikipedia の項](https://en.wikipedia.org/wiki/Composition_over_inheritance)（原典の引用を含む。原典本文は未照合） | 札の重ね合わせ |
| 式の問題 | 新しい型の追加と新しい操作の追加を、既存コードを変えずに両立させる難しさ。OOP は型の追加が易しく操作が難しく、関数型は逆 | [Wadler 1998 の原文](https://homepages.inf.ed.ac.uk/wadler/papers/expression/expression.txt) | 種類はデータなので追加はただ、操作は法則を一つ足す。両方が易しい |
| 多重ディスパッチ | 引数の型の組で処理を選ぶ。単一ディスパッチの相手側分岐を解消する | [Julia のマニュアル](https://docs.julialang.org/en/v1/manual/methods/)（「multiple dispatch … a powerful and convenient paradigm for structuring and organizing programs」） | 法則のガードが (a の札, b の札) で選ぶ |
| ECS とデータ指向 | Entity はデータ、System は「部品 X と Y を持つもの」を問い合わせて処理する | [Unity Entities](https://docs.unity3d.com/Packages/com.unity.entities@1.0/manual/concepts-intro.html)、[Bevy の ECS 入門](https://bevyengine.org/learn/quick-start/getting-started/ecs/)（Query）、[Flecs の Relationships](https://github.com/SanderMertens/flecs/blob/master/docs/Relationships.md)（(Likes, Bob) のような組を一級の部品に持つ） | 法則が札の組で相手を選ぶ。関係（相手ごとの状態）は Flecs の組にあたる |
| データ駆動の種類の定義 | 生物や物の種類を定義ファイルの札で書き、種類を何百足してもコードを変えない。親の定義から既定値を継ぐ | [Dwarf Fortress の生物トークン](https://dwarffortresswiki.org/index.php/Creature_token)（CARNIVORE、GRAZER など）、[RimWorld の Def と ParentName 継承](https://rimworldwiki.com/wiki/Modding_Tutorials/Def_classes)、[Unreal の GameplayTag](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine)（階層つきの札） | 種類の定義 `ThingDef`（parent で既定値を継ぐ）、札の値の階層 |

The Sims の smart object（物が「自分に何ができるか」を広告し、人物は汎用）も同じ系列の定石として知られるが、一次資料（Wright・Forbus の講義資料や GDC 講演）は今回取得できず未確認。

**お化けになる条件と規律。** どちらの書き方でも、札を旗のように読んで一つの法則の中で `if 植物 … else if 肉 …` と分岐し始めればお化けになる。規律は「一法則は一つの相互作用、ガードは札の組の判定だけ。分岐が増えたら法則を割る。法則は種類名（kind）を読まない」。種類の違いは札の値（`eats: plant` と `edible: plant` の一致）で吸収し、歩留まりのような差は札の値で持つ。法則の数は相互作用の種類の数に比例し、事物の種類の数には比例しない。

**派生（継承）が向く場所。** 判断の仕組みだけが違う心（rule・NN・LLM・人間）の実装クラス、法則どうしの共通処理、種類の定義の既定値の継承（RimWorld の ParentName）。いずれも事物そのもののクラス階層ではない。

**生成の位置。** 走っている世界での生成は、法則の効果（spawn）であり、量を源泉の資源から引く（釣り合い）。消滅（食べる、腐る）も効果である。種類の定義は雛形のデータで、初期配置と法則の効果の両方が同じ定義から作る。更新の外にあるのは初期配置と定義の登録だけで、Factory という別の仕組みは置かない。

<a id="decentral"></a>
### 関係から処理順が決まる更新：分散・並列の先行事例

2026-10-25、ユーザーの指摘を受けて調べた。「世界が親子の索引を持ち順序を決める」のは中央集権の発想で部分しか見ていない。相互作用には反応の**切っ掛けを出す側**と**受ける側**があり、影響範囲と合わせて関係をもっと普遍的に扱う必要がある。この種のシミュレーションで中央集権的なものは大体うまく行かない。事物の関係性から処理順が一意に決まり、どこから計算しても並列に計算してもうまく行く仕組みでないと、事物が少ないときは動いてもすぐ破綻する。先行事例を「順序はどこから来るか」「衝突はどこで解くか」「並列にできるか」で読んだ。

| 先行事例 | 原理 | 確認した一次資料 | ここへの含意 |
|---|---|---|---|
| Lamport 1978「時間、時計、事象の順序」 | 事象の順序は「先に起きた（happened before）」という因果の半順序だけで決まる。因果で結ばれない事象は同時で、どの順に処理しても同じ。論理時計が半順序に合う番号を与える | [原文 PDF](https://lamport.azurewebsites.net/pubs/time-clocks.pdf) | 順序を要するのは因果で結ばれた組だけ。中央の全順序は要らない |
| 並列離散事象シミュレーション（Fujimoto 1999、HLA） | 状態を持つ論理プロセスが時刻つきの事象を送り合う。**局所因果制約**: 各プロセスが自分の事象を時刻順に処理すれば全体が正しい。守り方は保守的（Chandy・Misra・Bryant の lookahead）か楽観的（Time Warp の巻き戻し） | [Fujimoto, WSC 1999](https://www.informs-sim.org/wsc99papers/016.PDF)、[HLA の時間管理](https://en.wikipedia.org/wiki/High-level_architecture) | 正しさの条件は局所。中央のスケジューラ無しに並列化できる |
| Petri net（Laurier・Poels、CPN） | 遷移が発火できるかは入力の店だけで決まる（局所性）。店を共有しない遷移は同時で、どの順に発火しても同じ。衝突は店を共有する遷移の間にだけあり、その店で解く | [Petri net の項](https://en.wikipedia.org/wiki/Petri_net)（並行性と衝突）、[第1節の記録](#rea) | 順序が要るのは同じ資源を取り合う組だけ。衝突の解決は資源のある場所に閉じる |
| アクターモデル（Hewitt 1973） | アクターは自分の状態を自分だけが持ち、相互作用はメッセージだけ。受け取った側が反応を決める。共有状態が無いので並列が前提 | [Hewitt・Bishop・Steiger, IJCAI 1973](https://www.ijcai.org/Proceedings/73/Papers/027B.pdf) | 切っ掛け（送る）と受ける（処理する）の分離。自分の値は自分が書く |
| 二段の取引（abcEconomics、Mars Sim、REA のコミットメント） | 申し出と受諾、予約と確定。資源の持ち主が受けるかを決める | [第7節の記録](#implementations)、[第1節の記録](#rea) | 衝突の解決を資源の持ち主に閉じる形。中央の整列を要しない |
| 同期更新（Jacobi）と逐次更新（Gauss・Seidel）、有限体積法 | 同期更新は古い値から全ての新しい値を計算し、順序に依らず並列にできる。逐次更新は新しい値を即座に使い、順序に依る。有限体積法は面ごとの流束を現在の状態から計算し、出た分が隣に入るので保存則が構成的に成り立つ | [Jacobi 法](https://en.wikipedia.org/wiki/Jacobi_method)、[有限体積法](https://en.wikipedia.org/wiki/Finite_volume_method) | 刻みの始めの状態から全組の流れを計算し、一斉に適用すれば順序独立。足りない分は源泉で縮める（流束制限） |
| 物理エンジンの島（Box2D） | 拘束で結ばれた物体の連結成分を島とし、島ごとに独立に（並列に）解く。島の中だけ反復で解く | [Box2D の simulation 文書](https://box2d.org/documentation/md_simulation.html) | 影響範囲のグラフの連結成分ごとに独立。島の中でも同期更新なら順序不要 |
| ECS のスケジューラ（Bevy、Unity） | System の実行順は宣言した読み書きの衝突から導き、衝突しない System は並列に走る | [Bevy の ECS 入門](https://bevyengine.org/learn/quick-start/getting-started/ecs/)、[Unity Entities](https://docs.unity3d.com/Packages/com.unity.entities@1.0/manual/concepts-intro.html) | 順序は中央の一覧ではなく、データの依存から導く |

**現状の評価。** いまの骨格は逐次更新（Gauss・Seidel 型）で、法則の順と事物の id 順という中央の規約で順序を決めている。保存則と決定性は保てているが、順序を中央が持つ点で、ユーザーの基準に照らすと破綻の芽である。

**候補の仕組み: 要求 → 解決 → 適用。** 先行事例を重ねると、一つの形に収束する。

1. **要求。** 刻みの始めの状態から、影響範囲にあるすべての組 (a, b) について法則が流れの要求を計算する。a は切っ掛けを出す側（意図、行為、変化の起点）、b は受ける側。読むだけなので並列にできる。
2. **解決。** 要求を資源の持ち主ごとに集め、持ち主が局所で解く。出す側は手持ちを超える要求を比例で縮め（流束制限）、受ける側は受容の上限（容量、札による拒否）で縮める。不可分な物（実一個）の取り合いは、その物に閉じた決定的な規則（要求者の札や関係で決まる優先、無ければ id）で一人に決める。事物ごとに独立なので並列にできる。
3. **適用。** 解決済みの流れを一斉に書く。順序に依らない。出た分が入るので保存則は構成的に成り立つ。

階層（付属）は関係の一種で、位置の継承は関係を辿る読み取り、親が消える連鎖は親の消滅が子に送る切っ掛けとして同じ枠で扱う。同じ刻みで生じた切っ掛けは次の刻みの要求になる（Lamport の因果、PDES の時刻順）。並列化は影響範囲のグラフの連結成分（島）ごとで、島の中も同期更新なら順序を要しない。中央に残るのは時計（Δt）と定義の表だけで、法則の順序の一覧は消える。

**代償。** 同期更新では同じ刻みの中の連鎖（移動してから採る、採ってから食べる）が次の刻みへ送られる。Δt が 10 分なら許容できる見込みだが、確かめる。逐次更新のほうが連鎖は速いが、順序に依る。

**検証の仕方。** 組の列挙順を入れ替えても（逆順、乱順）記録が同一であること、島ごとに別々に計算しても同一であること、保存則、決定性。これが「どこから計算しても並列でも同じ」の実証になる。

**実装した（2026-10-25、ユーザーの決定）。** `World.tick` の物理層を要求 → 解決 → 適用に置き換えた。法則の形 `pair(a, b, Δt)` は変えていない。不可分な物の優先は、当初は持ち主の関係 `favor`、要求者の札 `priority`、無ければ要求者の id とした。消す要求が通った事物に触れる他の要求は落とす（消す側が勝つ）。組を逆順・乱順に数えても最終状態と記録の集合が同一になることをテストで確かめた。代償として同じ刻みの連鎖は次の刻みへ送られ、果実の場面の結果は逐次更新のときとわずかに変わった（一人30日の採る回数 173 → 174）。

**解決の規則を物理量に改めた（2026-10-25、ユーザーの指摘）。** 「持ち主が決める」には二つの意味が混ざっていた。どこで解くか（資源の場所に閉じる局所性。Petri net の店、有限体積法のセル）は正しいが、何で決めるか（持ち主の関係 favor、要求者の札 priority）は上の表の「二段の取引」つまり経済・社会のモデルから来た既定で、物理の先行事例には無い。木に意思は無く、狩りの相手が「受けるか」を決めるのもおかしい。決めるのは、要求者が提供した運動（握る力、刃物、速さ）と対象の抵抗（結びつき、逃げる速さ）である。そこで不可分な物の取り合いは要求に載せた力の大きい順、同点は id とし、持ち主の意思（渡す）は解決の規則ではなく行為（法則）へ移した。可分な流れは要求がもともと能力 × Δt なので、比例で縮めるだけで強く引く者が多く取る形になっていた（[DESIGN の整理](DESIGN.md#physics-decides)）。

<a id="valueflows"></a>
## 2. ValueflowsとhREA――資源に結びついた過程

Valueflowsは、資源の仕様と具体的な資源、過程の入力・出力、意図・約束・実際の経済イベントを区別する。同じ過程に、計画と実績を関連付けられる。権利の移転と保管・占有の移転も区別する。これにより、資源の抽象名から、対象の実物とその変化へ降りられる。[公式モデル](https://www.valueflo.ws/specification/model-text/)、[過程](https://www.valueflo.ws/concepts/processes/)、[移転](https://www.valueflo.ws/concepts/transfers/)

ただし、ValueflowsのProcessだけで、実行途中の全手順、身体の吸収機構、割込みの制御まで決まるわけではない。このプロジェクトでは「パンを消費した」という実績に加え、摂取中・消化中・吸収済みという経過を必要な粒度で扱う。

### hREAのコードで確認できる区別

hREAはREA・Valueflowsの実装を明示する。確認版は `8c99160bbf6c4ffab0b4d05a3edf8ec629c09ab4`。次のリンクを固定し、後続の変更と混同しない。

| 対象 | 確認した内容 | このプロジェクトでの意味 |
|---|---|---|
| [ReaEconomicResource](https://github.com/h-REA/hREA/blob/8c99160bbf6c4ffab0b4d05a3edf8ec629c09ab4/dnas/hrea/zomes/integrity/hrea/src/rea_economic_resource.rs) | 仕様参照、所在、数量、責任主体などを資源に保持 | 「食品」という種類と、この場所にある食品を分ける |
| [組込みaction定義](https://github.com/h-REA/hREA/blob/8c99160bbf6c4ffab0b4d05a3edf8ec629c09ab4/dnas/hrea/zomes/coordinator/hrea/vf_actions/src/builtins.rs) | consume・use・produce等の効果、権利と保管の移転を区別 | 仕組みの定義は特定人物の在庫そのものではない |
| [経済イベントの処理](https://github.com/h-REA/hREA/blob/8c99160bbf6c4ffab0b4d05a3edf8ec629c09ab4/dnas/hrea/zomes/coordinator/hrea/src/rea_economic_event.rs) | 実イベントの対象と効果定義を関連付けて数量等へ反映 | 定義と実物が結びつく適用箇所が必要 |
| [受入シナリオ](https://github.com/h-REA/hREA/blob/8c99160bbf6c4ffab0b4d05a3edf8ec629c09ab4/clients/acceptance/src/scenarios/rea-flows.ts) | 生産・増減・消費を通した残量の検査コード | 最終値だけでなく変化の対応を検査する例。実行は未確認 |

hREAは実資源を調整・記録するシステムであり、自然法則を自律計算する生活シミュレータではない。produceの記録が作れることと、投入物から物理的に生産できることは別である。

<a id="rea-reuse"></a>
### REAの実装はどこまで使えるか

2026-10-24に、上記の実装を「入手できる形」「取り込める部分」「取り込めない部分」で照合した。結論は、**語彙・型・action効果表・不変条件は直接採り、実行系は採らない**。この照合の前に独自の大構造を書き始めたのは順序の誤りだった。

| 対象 | 入手できる形 | 取り込める部分 | 取り込めない部分 | 判断 |
|---|---|---|---|---|
| Laurier・Poels 2013 | 著者稿の全文。モデルファイルとExSpecTは入手不可 | 表1の不変条件（流入・流出、消費と生産の対、責任者、二者）。公理違反をモデル境界の印にする読み方。事象＝資源を変える遷移、在庫＝店、約束＝未履行の店、情報＝調整用トークンという離散事象の構造 | 健全な代謝の前提。身体・自然過程・速度。コード | 不変条件と事象構造を骨格に採る |
| MAREA | 論文のみ | REAのERPに主体を載せて商社が動き、イベントログが出るという先例の確認 | コード・配布物が無い | 参照のみ |
| Valueflows仕様と[vf-graphql](https://www.npmjs.com/package/@valueflows/vf-graphql) | 公開仕様。TypeScript型定義 `@valueflows/vf-graphql` 0.9.1-alpha.4（Apache-2.0、`index.d.ts` 約1,100行、リポジトリは lab.allmende.io） | 型: EconomicResource（onhand/accounting量、primaryAccountable、currentLocation、containedIn、stage/state、lotと期限）、EconomicEvent（action、provider/receiver、resourceInventoriedAs/toResourceInventoriedAs、量、時刻、inputOf/outputOf、atLocation/toLocation）、Process（hasBeginning/hasEnd/finished、観測・約束・意図の入出力）、ResourceSpecification、ProcessSpecification、Commitment、Intent、Agreement、Claim、SpatialThing、ProductBatch。意図→約束→実績の区別。[action一覧](https://www.valueflo.ws/concepts/actions/) | 仕様が「定義しない」と明言する物理的変換の速度と予定。知覚・身体・時間進行。GraphQL/DB層。仕様本文のライセンスは未確認 | 骨格の語彙と型として直接採る。必要な部分型だけを写し、GraphQL層は採らない |
| hREA（固定commit） | Rust、Holochain、Apache-2.0 | action効果表（21種、accounting/onhandの増減、入出力、対。約150行の純データ）。`apply_effect` の規則、produce/raiseでの資源生成、fulfills/satisfies/settlesの対応付け。受入シナリオ（TypeScript約240行）の流れ | Holochainランタイム。負量・単位不一致・二資源間のtransfer/move・所在と保管の更新が未実装。検査は終値のみで失敗例が無い | 効果表と規則を移植する。ランタイムと検査の薄さは引き継がない |

この照合から、[大きな構造](DESIGN.md#structure)の部品はREA/Valueflowsの語彙に対応づけられる。足すものは三つに限られる。身体を資源として世界に置くこと、法則に速度・上限・変換比と時間進行を持たせること、人物の心象（知覚・記憶）を加えること。この三つはValueflowsとLaurier・Poelsのどちらも扱っていない。

<a id="allocation-hints"></a>
### 供給と配分の構造への実装のヒント

ユーザーの指摘（2026-10-24）で、問題の本質は「世界が資源をどう供給し、人物が不完全な心象で供給を予測し、自分の手段を配分して取得し、結果で心象を更新するか」であり、本調査はその構造を表に出していなかった。個別の区別（資源・過程・責任）は正しいが、個体の適応の環として読んでいなかった。読み直すと、調査資料には実装の手掛かりがある。

| 手掛かり | 確認した内容 | 大構造での位置 |
|---|---|---|
| Valueflowsの三層 | 公式序文は Knowledge（分類・方針・手順・規則・型）、Plan（提示と要求、予定、約束）、Observation（実際に起きたこと）の三層を定義する。[序文](https://www.valueflo.ws/introduction/core/)。Recipe系はKnowledge層の部品、Plan・Intent・Commitment・ProposalはPlan層、EconomicEvent・EconomicResourceはObservation層、Processは計画と観測の両方に存在し得る（[モデル説明](https://www.valueflo.ws/specification/model-text/)） | 心象の知識部分＝Knowledge層の本人用の写し。予測・配分の出力＝Plan層。実結果＝Observation層。心象の信念＝最後に観測したObservationの写し（時刻・出所つき） |
| Laurier・Poelsの在庫方針 | 在庫管理は所定の頻度で在庫を調べ、発注点を下回れば経済発注量を発注する。注文・請求は情報トークンとして遅れて届き、未着注文と受注残は約束を表す店に置かれる | 最小の予測・配分規則。遅れた情報で動く心象。期待される流入＝Commitment。最初の骨格の人物はこの程度でよい |
| Beer Gameの結果 | 局所的な在庫方針と情報の遅れから、上流ほど在庫が振れるbullwhipが生じ、発注頻度を変えると消える | 個体の適応の総和が世界の配分になることの先例。心象と実状態のずれが系全体の挙動を作る |
| abcEconomics | 主体が自分の在庫と予約量を持ち、投入可能量を確認してから生産・取引する | 自分の手段の予算と、その範囲での配分 |
| Mountaincore | 目標ごとに具体的な食品・物品を割り当て、確保・解放する | 配分の対象は仕様ではなく実物 |
| 経済理論 | 情報の非対称、観察できない行動、不完備契約 | 心象は実状態の複写ではなく、約束は履行と別 |
| 既存の数表 | [5人の90日の実行可能性](baseline/AUTONOMOUS_90_DAY_FEASIBILITY.md)は食料・薪・通貨・時間の供給と需要の算術 | 世界の供給が需要を満たし得るかの境界条件。人物の判断を含まない |

抜けていたのは、これらを供給・心象・予測・配分・実結果という一つの環として読むことだった。この環を大構造に置くと、HMOSAICを含む判断方式は「予測・配分」の差し替え可能な中身になり、知覚仕様は「心象の更新経路」の細部になり、法則の係数は「供給の速度」の細部になる。

<a id="ddd"></a>
## 3. DDD――状態と不変条件の責任境界

EvansのDDDには、同一性を持つEntity、整合性を保つAggregate、特定のEntityへ自然に属さない操作を扱うService、計算機構を分離するCohesive Mechanismsがある。確認したのは著者の *DDD Reference* の各該当項目である。[著者の案内](https://www.domainlanguage.com/ddd/reference/)、[参照文書](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf)

ここから得るのは「人物や世界に、状態と整合性を取りまとめる責任を持たせられる」「物理計算の共用と、資源を持つ実体の責任を分けられる」という設計上の足場である。世界全体を一つのDBトランザクションやAggregateにする結論は導かれない。DDDは世界の存在論でも物理法則でもない。

クラスは、その責任をアクセス制御・構築条件・操作の入口として強制する有力な形式である。しかし、同じ可変状態を別経路から変更できれば、クラス名だけでは制約にならない。「担当者が毎回正しく判断する」ことへの依存を減らすには、許す操作と拒む操作を明記し、実装時に境界を強制する必要がある。

<a id="other-modeling"></a>
## 4. カラーモデリング・TM・イベントソーシング

| 理論 | 確認した区別・根拠 | 利用する範囲と限界 |
|---|---|---|
| Coadらのカラーモデリング | 4類型は緑Party/Place/Thing、黄Role、青Description、桃Moment-Interval。[著者書籍の出版社案内](https://www.informit.com/store/java-modeling-in-color-with-uml-enterprise-components-9780130115102)、[公開第5章](https://www.informit.com/content/images/013011510X/samplechapter/013011510X.pdf) | 人・物・場所、役割、記述、時間を持つ活動を分ける。公開章には要求・活動・テンプレートや資源の確保・解放を扱う例がある。全ソースや生活世界への適用は未確認 |
| TM（T字形ER手法） | 考案者の佐藤正美氏が、実装上の無矛盾と事業の事実への対応、関係・制約の把握を区別する。[考案者へのインタビュー](https://www.sei-info.co.jp/framework/column/data-modeling/) | 資源と出来事を関係から見直す手掛かり。「resource」の語義は物理的な消費物に限定されず、こちらの資源定義と同一ではない。モデルが形式的に整っても対象現象を捉えた証明にはならない |
| イベントソーシング | 状態の変化をイベントとして保存し、再適用で状態を再構成する。[Fowlerの解説](https://martinfowler.com/eaaDev/EventSourcing.html) | 実際の変化の追跡・再現に使える保存方式。イベントという存在の区別とは別。全履歴保存を大構造の必須条件にしない |

色の分類は「緑が人物、黄が物」ではなく、人物と物は同じ緑、黄は役割である。この区別は、身体を持つ人物と、売り手・所有者などの社会的役割を同一視しないために有用である。

<a id="ontology"></a>
## 5. 存在論――もの・性質・可能性・過程

BFOは、時間を通じて存在を保つものと、時間に展開する過程を分け、物的実体、性質、傾向性、役割、参加・実現の関係を扱う。BFO 2020はISO/IEC 21838-2:2021に対応する公開成果物を持つ。確認対象は公式案内と公開定義であり、標準全文の精査ではない。[公式案内](https://bfo-ontology.github.io/bfo-2020.html)、[公開コア定義](https://github.com/BFO-ontology/BFO-2020/blob/master/21838-2/owl/bfo-core.ofn)

これを参考に、次を区別する。

- 身体・パン・かまどなどの実体と、重さ・温度・栄養状態などの性質。
- 身体や設備が条件下で発揮できる能力と、実際に起きている摂食・加熱などの過程。
- 売り手・雇用主・所有者などの役割と、その役割を担う人物。
- 過程の種類・説明と、特定の時刻・場所・参加者に結びついた一回の過程。

**法則、能力、種類の定義、過程の実例は別物**である。法則は変化を拘束する関係、能力は実体に備わる可能性、過程は条件下で実際に起きる変化である。BFOの傾向性を物理法則そのものと同一視したり、BFOだけで所有権や判断の全構造が定まるとしたりはしない。この区別をこちらの資源・作用モデルへどう対応させるかは設計判断である。

<a id="economics"></a>
## 6. 経済理論――権利・知識・利害の異なる人物の相互作用

これらは同じ階層の理論ではない。資源・出来事・主体の基本構造の上に、契約・情報・誘因に関する条件を置き、特定の現象を説明する。欺瞞や最適化を全人物の本性として埋め込む根拠にはしない。

| 理論・現象 | 中立的な説明 | 世界・人物・資源への接点 |
|---|---|---|
| プリンシパル＝エージェント理論 | 委任関係で、利害や利用できる情報が異なるときの契約・誘因 | 依頼と受諾、実作業、監視できる結果、報酬を分ける |
| モラルハザード | 契約後などに行動が十分観察できず、誘因が結果に影響する問題 | 行為の真相と相手が得た観察証拠が異なる。不道徳や嘘に限定しない |
| 逆選抜 | 契約前の属性・品質などの私的情報と、取引相手の選択が関係する問題 | 食品の品質の実状態、売り手の知識、買い手の推定を区別する |
| 不完備契約理論 | 将来の状態や行動のすべてを契約・第三者検証の対象にできない条件での権利配分 | 所有と残余の決定権、約束にない事態、実際の処分を扱う |
| ホールドアップ | 他の用途へ転用しにくい投資の後、交渉条件が変化し得る問題 | 設備・技能・立地の特定相手への依存と、投資前後の交渉力 |
| シグナリング | 情報を持つ側の行動が相手の推定を変える。型による費用差などが重要 | 支払った費用・観察された行動・受け手の推論を分ける。高価な行為だけで誠実さは証明されない |
| スクリーニング | 情報の乏しい側が条件や選択肢を設け、相手の選択から情報を得る | 提示条件、本人の選択、得られる証拠。罠や欺瞞を必須にしない |
| 取引費用理論 | 探索・交渉・監視・執行などの費用と、企業内調整を含む統治方式の比較 | 移動・調査・契約・監督も時間と能力を使う過程。市場にも組織にも費用がある |

一次資料の入口は、[2001年の情報非対称性に関する受賞説明](https://www.nobelprize.org/prizes/economic-sciences/2001/press-release/)、[2016年の契約理論の科学的背景](https://www.nobelprize.org/uploads/2018/06/advanced-economicsciences2016-1.pdf)、[Williamson本人による研究の説明](https://www.nobelprize.org/prizes/economic-sciences/2009/williamson/biographical/?frame=0)。Nobel資料には直接取得が403になるものがあり、検索で取得できた公開説明・抜粋の範囲を参照した。原論文を全件精査した一覧ではなく、形式モデルの仮定や均衡の採用は未決である。

この調査から採るのは、社会的権利と物理的な制御、真の状態と相手の知識、約束と履行を分ける必要性である。雇用、契約均衡、欺瞞行動等を今回の実装項目へ追加するものではない。

<a id="implementations"></a>
## 7. 他の実装――資源の保持と仕組みの適用はどこで結びつくか

### abcEconomics：人物に相当する主体の資源と共用機構

確認版は `adb9e137abe496f71eedb7885a0d860dbf8384d3`。Inventoryは実際の保有量と予約量を持ち、GoodsやFirmは投入・生産・消費を扱う。Traderは売買に伴う予約等を扱う。生産関数の仕組みを渡すことと、特定主体の投入可能量を確認して実在庫を変えることが分かれている。REA・DDDを明示採用したとの確認はなく、構造の比較例である。[公式リポジトリ](https://github.com/AB-CE/abce)

| 確認箇所 | 参考になる点 | 限界 |
|---|---|---|
| [Inventory](https://github.com/AB-CE/abce/blob/adb9e137abe496f71eedb7885a0d860dbf8384d3/abcEconomics/inventory.py) | 所持と予約、数量不足の検査 | createでの生成はモデル作成者が管理する必要がある |
| [Goods](https://github.com/AB-CE/abce/blob/adb9e137abe496f71eedb7885a0d860dbf8384d3/abcEconomics/agents/goods.py)、[Firm](https://github.com/AB-CE/abce/blob/adb9e137abe496f71eedb7885a0d860dbf8384d3/abcEconomics/agents/firm.py) | 共用する変換の仕組みを具体的な投入在庫へ適用 | あらゆる生産が身体・自然法則に基づく保証はない |
| [Trader](https://github.com/AB-CE/abce/blob/adb9e137abe496f71eedb7885a0d860dbf8384d3/abcEconomics/agents/trader.py) | 提示・予約・受諾・移転の関係 | 物理的な輸送時間や身体生活をそのまま得られるわけではない |

### コロニー・身体シミュレーション：定義、実物、進行中の作用

| 実装・固定した版 | 対象箇所で確認した構造 | 採用時に注意する点 |
|---|---|---|
| [Mountaincore](https://github.com/rossturner/mountaincore/tree/08afcf6d276f0d4a75c14bf34e02d169a4322ea8) | InventoryComponent、ItemAllocationComponent、FoodAllocation、AssignedGoal、ConsumeFoodAction。所持品・数量割当て・食事行動の進行を関連付ける | 一連の動作に具体的な食品と確保・解放が必要という例。クラス分割だけで全更新権限が限定されているとは言えない |
| [Mars Sim](https://github.com/mars-sim/mars-sim/tree/6ee62e85b11912a4f56759b6a7fd02aca25856a5) | Personが身体・Mind・所持設備を持つ。ResourceProcessSpecは変換の仕様、ResourceProcessは設備側の資源保持者に結びついた実行、MicroInventoryは実量と容量を扱う | 仕様と、資源を使う実行の区別が参考になる。仕様クラスは設定状態を持ち得るため「完全な純粋関数」とはしない |
| [KeeperRL](https://github.com/miki151/keeperrl/tree/95d2be4e97db2243210a71918e36a533ad94dcd1) | Equipmentの実物管理と、CreatureActionに束縛された対象・実行・失敗を区別 | 行動の説明だけでは作用しないことが参考になる。Creatureが多くの処理を取りまとめること自体を欠陥とはしない |

外部実装はソースの対象箇所のみを確認し、実行・ビルド・受入試験は未実施。[以前のコロニー系調査](foundations/COLONY_SIM_ARCHITECTURE_REVIEW.md)は追加の探索資料として残すが、新しい原則の正本とはしない。

## 8. 何を採り、何を留保するか

採るのは次の関係である。これらを実装上のクラス名や保存形に直結させず、[設計原則](DESIGN.md)で現象の制約として定義する。

| 採る関係 | 主な根拠 | 原則 |
|---|---|---|
| 世界内の実物と、それに関わる人物 | REA、存在論、身体を持つシミュレーション | [P01](DESIGN.md#p01)、[P02](DESIGN.md#p02) |
| 仕組みの定義と、対象・条件に結びついた具体的な作用 | Valueflows、Mars Sim、abcEconomics | [P03](DESIGN.md#p03)、[P06](DESIGN.md#p06)、[P07](DESIGN.md#p07) |
| 資源の管理、社会的権利、物理的な制御、整合性の責任 | DDD、Valueflows、契約理論 | [P04](DESIGN.md#p04)、[P10](DESIGN.md#p10)、[P12](DESIGN.md#p12) |
| 実状態、知識、意図、約束、履行の区別 | REA、Valueflows、情報・契約の経済理論 | [P05](DESIGN.md#p05)、[P06](DESIGN.md#p06)、[P10](DESIGN.md#p10) |
| 資源制約と、身体・環境・人物間の相互作用 | 具体的な在庫管理、身体・生活シミュレーション | [P07](DESIGN.md#p07)、[P08](DESIGN.md#p08)、[P09](DESIGN.md#p09) |
| 変化の証拠と版別の検証 | REAのシミュレーション、イベントソーシング、既存の比較実験 | [P11](DESIGN.md#p11) |

留保するのは、唯一の普遍的クラス階層、全世界を覆う単一の経済モデル、全人物の合理性・欺瞞・交換成功、全資源を同じ数量として扱うこと、特定の保存・実行方式の必須化である。

確認範囲では、REAを使った経済シミュレーションと、資源・身体・作用を扱う別の実装は見つかった。一方、それらを統合し、このプロジェクトの自律生活・身体・主観まで満たす完成済みの雛形は確認できていない。外部構造の丸写しではなく、根拠のある区別と反例を用いて制約を確立する。

<a id="revisit-timing"></a>
## 9. 巡回と時期の学習――動物の採餌の記憶と単純な学習規則

2026-10-27 にユーザーが観測したい現象として示したもの: 鳥やサルは木の実がなる場所を知って巡回する。木は簡単には枯れないので、生産量が必要な熱量に足りていれば、定期的に巡回して取れば死なない。木の種類で実るときが違えば、そのときに巡回し最適なときに取れる人は生き続け、遅れる人は死ぬ。これを簡単な仕組みで実現でき、他の段にもすぐ使える方策を、Web の知識も使って検討するよう求められた。確認範囲は、Robira ら 2021 と Boyer・Walsh 2010 は本文で規則を確認、ほかは要旨・紹介記事・書誌である。

| 出典 | 確認したこと | こちらの使い方 |
|---|---|---|
| Janmaat, Byrne & Zuberbühler 2006（Current Biology、Animal Behaviour。[紹介](https://news.st-andrews.ac.uk/archive/the-fruits-of-intelligence/)） | マンガベイは前回実を付けていた木に限って、暖かく晴れた日が続いた後に戻る。接近の仕方から、木ごとの実りの状態の時空間の記憶を使うと解釈された（要旨と紹介記事） | 心象に木ごと・時期ごとの見込みを持たせる根拠 |
| Krebs & Biebach 1989、Biebach ら 1991・1994（[Time-Place learning](https://en.wikipedia.org/wiki/Time-Place_learning)、[Route or Map?](https://www.biology.ox.ac.uk/node/4540951)） | ニワムシクイは一日の四つの時間帯ごとに四か所の餌場を使い分けることを学ぶ。ある時間帯の餌場を塞いでも残りの予定は崩れず、決まった順路ではなく時刻 × 場所の対応（time-place map）を持つと解釈された（要旨） | 見込みは順路ではなく「源 × 時期」の表として持つ |
| Lihoreau ら 2012（[PLoS Biology](https://journals.plos.org/plosbiology/article/info:doi/10.1371/journal.pbio.1001392)）、Reynolds, Lihoreau & Chittka 2013（[PLoS Comput Biol](https://pmc.ncbi.nlm.nih.gov/articles/PMC3591286)） | マルハナバチは五つの花を結ぶ最適に近い巡回路を約 26 回の採餌で作り、120 通りのうち約 20 通りしか試さない。短い経路を見つけるたびにそれを強める反復改善の単純な規則で再現でき、認知地図を要しない | 巡回路は規則に書かず、見込みと選択の規則から出てくるものとして観測する |
| Ohashi & Thomson 2005（[Behavioral Ecology 16:592](https://ideas.repec.org/a/oup/beheco/v16y2005i3p592-605.html)） | 回復する資源を取る四つの方策（乱歩、地域を絞った探索、完全な巡回、不作なら移る巡回）を模擬し、完全な巡回は再訪の間隔のばらつきが最も小さく、取れる量が増え、競争にも強い（要旨） | 巡回が得になることと、遅れる者が損をすることの根拠 |
| Boyer & Walsh 2010（[arXiv:1006.0079](https://arxiv.org/html/1006.0079)、Phil Trans R Soc A） | 木は年に一度 30 日実り、腐る。知っている木 j の値は推定した実の数 ÷ 距離 `e = max_j F_j / d_j`。確率 `p = exp(−e/η)` で乱歩の一歩を取り、そうでなければ最良の木へ行く。効率は中間の η で最大で、η の対数に依るので細かな調整は要らない。実る期間が短く予測しにくいほど乱歩を混ぜる利得が大きい（本文） | 心の選択規則と、個性の値 η |
| Robira ら 2021（[R Soc Open Sci](https://pmc.ncbi.nlm.nih.gov/articles/PMC8456140/)） | 30 種 × 100 本の木が種ごとの盛りの日の周りに三角分布で実り始め、実は 30 単位時間で消える。採餌者は全木の位置と種を知り、`p_k(t) ÷ 距離` が最大の木へ行き、最近訪れた木を除く。短期の標本の記憶（最近見た同種の木のうち実っていた割合）に対し、長期の暦の記憶は最大 1.16 倍よいだけで、連想の記憶は最大 1.14 倍悪い。暦の記憶は実る時期が年ごとにずれると外れ、遅れる年に特に弱い。時間の手がかりを持つ採餌者はどれも、持たない者よりはるかに効率がよく、時間的な偏りが大きいほど効率が上がる（本文） | 「万能の仕組みが無い」を、年ごとのずれで作る。短期と長期の記憶を個性の値として並べる |
| Riotte-Lambert & Matthiopoulos 2020（[TREE 35:163](https://eprints.gla.ac.uk/204011)）、Fagan ら 2013（[Ecology Letters 16:1316](https://pure.psu.edu/en/publications/spatial-memory-and-animal-movement/)） | 環境の予測可能性が移動と空間記憶への選択圧になり、逆に移動する個体群が環境の予測可能性を変える。空間記憶の費用と便益の総説（書誌と要旨） | 生産量と予測可能性を下げるほど、記憶の個性が生死を分けるという見込み |
| Bennati, Aguilar & Helbing（[arXiv:1710.00352](https://ar5iv.labs.arxiv.org/html/1710.00352)）、Kozielska & Weissing 2024（[PLOS Comput Biol](https://ideas.repec.org/a/plo/pcbi00/1011840.html)） | 季節のある採餌の模擬で、学習があると進化する遺伝的な形が変わる。学習は変動する環境・長寿で進化しやすく、一定の環境では進化しにくい（要旨） | 個性の値を遺伝的アルゴリズムで探す外側の繰り返しの根拠 |
| 制限付きバンディットと Whittle 指数（Whittle 1988。[arXiv:2008.06111](https://arxiv.org/abs/2008.06111v2)） | 選ばない腕も状態が変わる多腕バンディット。指数の方策は単純で強いが、採餌への適用は確認できなかった | 回復する木の再訪は形式上この問題で、最適解は一般に難しい。単純な指数（見込み ÷ 距離）で近似する理由 |

**こちらの推論（提案、未実装）。** 三つの仕組みで足りる。第一に、世界の側に時期を置く。木の種類ごとに実る期間（周期・始まり・長さ）と年ごとのずれを持たせ、法則 ripen をその期間だけ働かせる。法則の種類は増えない。第二に、心象の見込みと、予測誤差による学習。心象の源（実をつける物）の項目に時期ごとの見込みの表を置き、近くで観測したら `見込み ← 見込み + α × (見た数 − 見込み)`（Rescorla–Wagner、TD(0) と同じ形の差分則）で直す。これは知覚と同じ情報層の規則として世界が適用し、札（観測者の札と源の札）で当たり、α などは観測者の属性から読む。心は記憶を持たないままで、再生は知覚と同じく計算し直す。第三に、心は見込みを読んで選ぶだけ。点数は着く時刻の見込み ÷ 距離、確率 exp(−最良の点数/η) で探索に出る。個性は α・η・短期の記憶の長さ・時期の細かさ（と探索の渦巻きの間隔）の少数の値で、遺伝的アルゴリズムは生存日数でこの組を選ぶだけで世界に触れない。仕組みは木の実に固有の部分を持たず、源を表す事物に札を付けるだけで、畑（穀物の実り）・獲物（現れる場所と時刻）・市場（市の立つ日、相手が売るか）に当たる。旧 [HMOSAIC の形式仕様](foundations/HMOSAIC_FORMAL_SPEC.md) の更新則 `theta + eta * responsibility * phi * (y − y_hat)` は、この予測誤差の更新を複数の予測器へ分けて適合度で重み付けた形で、源ごとに一つの見込みはその最小の形になる。

**実装（2026-10-27、第37回）。** 提案の三つを `packages/skeleton/season.ts` に実装した。記憶の規則は `Memory`（`World.addMemory`）として世界の情報層に登録し、心は `PatrolMind` で記憶を持たない。実装の途中で、身体の蓄えに上限が無いと「いくらでも食べる」個性が常に最善になると分かり、上限（札 nutritionMax）と食欲（appetite）を足した。結果と分かったことは [当時の表「時期と巡回」](archive/SKELETON_DESIGN_NOTES.md#observations)にある。

**二段の見込み（2026-10-27、第38回）。** 見込みを、種類ごとの見込みと一本ごとのずれの和にし、同じ予測誤差で両方を直す形にした（種類の札と木の札の線形和の逐次最小二乗。HMOSAIC の更新式と同じ形で、上の段が一般のこと、下の段が個別のことを受け持つ）。種類の知識は、訪れていない木を当てることと、同じ種類の木の同じ年の変化を伝えることに効き、後者は木ごとに年回りが違う世界では誤りを持ち込む。木が種から生え寿命で枯れる森では、新しい木が知られていない木として現れ続ける。見込みの質は二段が最も高かったが、生き残りは心の気まぐれの規模に左右された。結果は [当時の表「種類と一本の二段の見込み、森と木の一生」](archive/SKELETON_DESIGN_NOTES.md#observations)にある。

**留保。** 短期と長期の記憶の差は Robira らで最大 1.16 倍と小さく、生死を分ける差にするには生産量を下げて余裕を削る必要がある。見込みを「着いたときの数」で学ぶと、自分や他人が取った後の数も混ざる（動物の観察も同じ制約を持つ）。Janmaat、ニワムシクイ、Ohashi・Thomson は要旨・紹介の範囲で、本文の規則は確認していない。

<a id="model-selection"></a>
## 10. 階層のモデル選択――MOSAIC の系譜、モジュールを作る仕組み、保存された行動の型

**問い（2026-10-27、ユーザー）。** 強化学習や遺伝的アルゴリズムの前に、HMOSAIC の仕組み（モデルごとに見込みを計算し、それを行動の指針にするモデル選択）を入れたい。モデルは、さまざまな事物について、何も知らない状態から作られ、低いレベルから高いレベルまで組み合わさって、新しい概念を作れるものにしたい。HMOSAIC は万能のアルゴリズムではなく、生物が進化の中で保存してきた行動の型の蓄積を、環境に応じて切り替えることで働く、とユーザーは考える。検証したい仮説は「このモデルを、さまざまな階層のレベルで選択できる」こと（[DESIGN の本命の仮説](DESIGN.md#purpose)）。設計の前に、類似のアルゴリズムと実装を調べた。

**確認の範囲。** 三つの分野を並行して調べた。運動制御・計算論的神経科学（MOSAIC の系譜と文脈によるモデル選択）、機械学習・強化学習（専門家の混合、階層、組み合わせ、移し替え）、行動学・行動に基づく人工知能・人工生命（保存された行動の型と行動の選択）である。書誌はすべて出版社・PMC・著者の配布 PDF・索引のどれかで実在を確かめた。中身を本文で確かめたのは一部で、表の各行に、要旨や二次情報による部分を書き分けた。確かめられなかった点は「未確認」とした。TypeScript・JavaScript の公開実装は、どの分野でも見つからなかった。

**結論の先取り。** 仮説の部品は、それぞれ先例がある。予測誤差から責任を出して選ぶ（MOSAIC）、上の層が下の層の責任を入力にして選ぶ（HMOSAIC）、何も当てはまらないときに新しいモデルを作る（COIN・C-TS・PROBE）、物の種類で条件づけたモデルを新しい個体や物へ持っていく（OO-MDP・Franklin と Frank）、規則で書いた行動も一つのモジュールにする（options・行動木）。採餌の仕組みが認知に転用されたという生物学の議論（Hills）と、行動システム理論（Timberlake）は、ユーザーの見方に最も近い。一方、**新しいモデルを作ることと、階層をなすことを同時に扱った研究は、ほぼ見当たらない**。HMOSAIC 自体も 2〜3 層の運動の模擬にとどまり、モデルの数と層の構成は固定である。ここがこのプロジェクトで確かめる余地の中心になる。

### 10.1 MOSAIC の系譜

| 出典 | 仕組み | 限界 | 仮説との関係 |
|---|---|---|---|
| Wolpert & Kawato 1998, *Neural Networks* 11:1317（[PDF](https://bicr.atr.jp/~kawato/Ppdf/1217.pdf)）、Haruno, Wolpert & Kawato 2001, *Neural Computation* 13:2201（[PDF](https://www.inf.ed.ac.uk/teaching/courses/mlsc/HW2papers/HarWolKaw.pdf)） | 順モデル（予測器）と逆モデル（制御器）の対を並べる。各順モデルの予測誤差を確率にした「責任」が、制御器の出力の混ぜ方と、予測器・制御器の学習の大きさの両方を決める。2001 年版は学習を EM にし、物の見た目などの手がかりから責任の事前分布を出す「責任予測器」を足した | モデルの数は固定。新しい物への汎化は、学んだモデルの内挿の範囲 | いまの見込みの学習を予測器とみなせば、責任 = softmax(−誤差²/2σ²) を掛けるだけで MOSAIC の形になる。木の種類を手がかりにした責任予測器はそのまま当てはまる |
| Haruno, Wolpert & Kawato 2003, Hierarchical MOSAIC（*International Congress Series* 1250:575、[DOI](https://doi.org/10.1016/S0531-5131(03)00190-0)。本文は入手できず、構成は次行の論文の図による） | 層ごとに一つの MOSAIC。上の層の入力は下の層の責任（下から上）、上の層の制御器は下の層の責任の事前分布を出す（上から下）。上の層の予測器は、次の時刻の下の層の責任を予測する。下の層は要素運動のまとまりを、上の層はその順番を学ぶ | 著者自身が、階層的な行為の理解はまだ模擬していないと書く。層とモデルの数は固定 | 層をまたぐ選択の最も直接の雛形。上の層が見るのは下の層の責任だけなので、下のモジュールの中身（規則でもよい）を問わずに積める |
| Wolpert, Doya & Kawato 2003, *Phil. Trans. R. Soc. B* 358:593（[PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC1693134/)） | MOSAIC の予測を他者の観察と照らし、得た責任の並びを「記号」として行為の理解と模倣に使う構想 | 概念の提案 | 「責任の並び = 記号」は、低いレベルの予測の組み合わせから概念を作る、という仮説の理論上の足場 |
| Doya, Samejima, Katagiri & Kawato 2002, *Neural Computation* 14:1347（[索引](https://mlanthology.org/neco/2002/doya2002neco-multiple)） | MMRL。状態の予測モデルと強化学習の制御器の対を並べ、予測誤差の softmax を責任として、行動と学習の両方に掛ける | 選ぶ基準が状態の予測だけなので、報酬の変化を検出できない | 予測モデルで選び、その下で行動を学ぶ、という組み方が、このプロジェクトに最も近い既存の設計 |
| Sugimoto, Haruno, Doya & Kawato 2012, *Neural Computation* 24:577（[PDF](https://bicr.atr.jp/~kawato/Ppdf/neco_a_00246.pdf)） | MOSAIC-MR。状態の予測モデル群と報酬の予測モデル群を別々に選び、制御器はそれらの責任を事前分布として受ける。部品を独立に作って組み合わせるので、組み合わせの数が爆発しない | 全部を同時に一から学ぶと不安定で、段階を分けて学ぶ必要がある。差の小さい領域ではモデルが分かれない | 種類の違う予測（環境の動き、報酬）を別々に選んで上で組み合わせる実例 |
| Imamizu ら 2003, *PNAS* 100:5461（[PMC154367](https://pmc.ncbi.nlm.nih.gov/articles/PMC154367/)）、Imamizu ら 2004, *J. Neurosci.* 24:1173（[PMC6793589](https://pmc.ncbi.nlm.nih.gov/articles/PMC6793589/)） | 道具ごとの内部モデルが小脳で場所を分けて表されていた。切り替えに関わる活動は、小脳と頭頂ではモデル自身と重なり（MOSAIC 型）、前頭では別のゲートの形（専門家の混合型）だった | fMRI による示唆 | 低い層は予測の当たり具合で自ら選び、高い層は別の仕組みで選ぶ、という混在を許す根拠 |
| Kawato & Cortese 2021, *Biological Cybernetics* 115:415（[PMC8551129](https://pmc.ncbi.nlm.nih.gov/articles/PMC8551129/)。要旨による） | 生成モデルと逆モデルの対を多層に並べ、前頭の監視の網が不一致と報酬予測誤差から責任を出して選択と学習を制御する。責任のばらつきをメタ認知に結びつける | 構想。モデルの作り方は書かれていない | HMOSAIC を一般の知能へ広げる、著者側の最近の方向 |

### 10.2 何も当てはまらないときに、新しいモデルを作る

| 出典 | 仕組み | 限界 | 仮説との関係 |
|---|---|---|---|
| Heald, Lengyel & Wolpert 2021, COIN, *Nature* 600:489（[PMC8809113](https://pmc.ncbi.nlm.nih.gov/articles/PMC8809113/)、[コード（MATLAB）](https://github.com/jamesheald/COIN)） | 文脈の事前分布に、自分へ戻りやすい階層ディリクレ過程を置き、「新しい文脈」の枠を常に一つ空けておく。行動の前は手がかりと遷移から各記憶の重みを出して出力を混ぜ、行動の後は観察から責任を出して全記憶を責任に比例して直す。新しい文脈の責任に等しい確率で新しい記憶を作る。記憶そのものが変わる学習と、混ぜ方が変わるだけの見かけの学習を分ける | 手で決める超パラメータが多い。各文脈の状態は 1 次元。階層は無い | 「当てはまらなければ作る」を確率で一貫して扱った最良の例 |
| Collins & Frank 2013, *Psychological Review* 120:190（[PDF](https://ski.clps.brown.edu/papers/CollinsFrank_psyrev.pdf)） | 文脈 → 課題の型の割り当てに中華料理店過程を置く。新しい文脈では、新しい型の重み α と、既存の型の使われた度合いで割り当てる。報酬を見るたびに割り当てをベイズで直し、最もありそうな型で行動する | 割り当ては最頻値で決めるので、過去の試行を別の型へ移せない。対応は時間で変わらないと仮定する | 「使い回すか、新しく作るか」を α 一つで決める、最も実装しやすい形 |
| Collins & Koechlin 2012, PROBE, *PLoS Biology* 10:e1001293（[PMC3313946](https://pmc.ncbi.nlm.nih.gov/articles/PMC3313946/)）、Donoso, Collins & Koechlin 2014, *Science* 344:1481（要旨と報道発表による） | 長期記憶に戦略を貯め、作業記憶で 3 つほどを並行して見張る。どれも十分に信頼できなければ、長期記憶の戦略を手がかりで重みづけて混ぜた「試しの戦略」を作り、信頼できれば確定、別の戦略が先に信頼できれば捨てる | 実験室の単純な課題。パラメータが 6 個 | 新しいモデルを、既存のモデルの混合から作る点が、組み合わせから新しい概念を作る仮説に最も近い。見張る数の上限は計算量の抑え方の参考になる |
| Gershman, Blei & Niv 2010, *Psychological Review* 117:197（[PDF](https://www.cs.columbia.edu/~blei/papers/GershmanBleiNiv2010.pdf)） | 潜在原因の数に上限を置かない事前分布で、消去の後の反応の戻りを「新しい原因を推論した」結果として説明する。幼い個体や海馬を損傷した個体は、新しい原因を作る力が弱いと解釈する | 漸進的な消去は説明できない、と後に指摘された | 新しいモデルを作る傾向の強さは、個体差（個性）の値の候補になる |
| Nagabandi, Finn & Levine 2019, MOLe, *ICLR*（[arXiv:1812.07671](https://arxiv.org/abs/1812.07671)）、Lee, Ha, Zhang & Kim 2020, CN-DPM, *ICLR*（[arXiv:2001.00689](https://arxiv.org/abs/2001.00689)） | MOLe は環境の動きのモデルを中華料理店過程で混ぜ、直近の観察の尤度と事前分布から責任を出し、新しい候補が勝てば新しいモデルを作る。CN-DPM は「新しいモデル」の選択肢に事前の重みを置き、それが勝った観察を短期記憶に貯め、たまったら新しいモデルを作り、似たモデルは併合する | MOLe は過去の責任を見直さず、ゆっくり変わる環境ではモデルが一つにまとまる。CN-DPM は著者自身が、どのモデルを選ぶかの精度が弱点だと書く | 新しいモデルを作る規則を工学的に定めた例。乱数なしで決定的に書ける |
| Smith, Schwartenbeck, Parr & Friston 2020, *Front. Comput. Neurosci.* 14:41（[DOI](https://doi.org/10.3389/fncom.2020.00041)） | 生成モデルに使っていない状態の枠を用意して新しい概念に使い（拡張）、冗長な状態を併合する（縮小） | 著者自身が出発点と位置づける | 概念を作ることと、まとめることを同じ枠組みで扱う |
| Laird 2012, Soar（[概要](https://en.wikipedia.org/wiki/Soar_(cognitive_architecture))）、Sun, Merrill & Peterson 2001, CLARION, *Cognitive Science* 25:203、Graybiel 1998, *Neurobiol. Learn. Mem.* 70:119 | Soar は選べずに行き詰まると下の層で解き、解いた手順を新しい規則（chunk）に編む。CLARION は下の層の暗黙の技能から、成功した行動を明示の規則として取り出す。Graybiel は、線条体が行動の並びを一つの実行の単位にまとめると示した | Soar は記号的で、知覚とのつながりが弱い | 「行き詰まりを合図に、下の層で解き、上の層の新しい単位を作る」は、新しい上位のモデルが生まれるきっかけの候補 |

### 10.3 階層、組み合わせ、新しい物への持ち出し

| 出典 | 仕組み | 限界 | 仮説との関係 |
|---|---|---|---|
| Jacobs, Jordan, Nowlan & Hinton 1991, *Neural Computation* 3:79（[要旨](https://www.cs.toronto.edu/~hinton/absps/jjnh91.html)）、Jordan & Jacobs 1994, *Neural Computation* 6:181（[MIT](https://dspace.mit.edu/handle/1721.1/7206)） | 専門家の混合。ゲートの出力が、各専門家がその入力を受け持つ責任になる。誤差を全専門家の出力の和にとる協調型では専門家が分かれず、各専門家が単独で全体を予測する競合型（混合の尤度）で分かれる。階層版はゲートを木に重ね、責任は根から葉までのゲートの積 | 専門家の数と木の形は固定。一つの専門家に偏って崩れることがある | **いまの二段の見込みは協調型にあたる**（種類と木の寄与を足して同じ誤差で直す）。モデルを選ぶ形にするには、それぞれが単独で全体を予測する競合型に直す必要がある。種類の見込みが負になる問題（[当時の表「記録の画面」](archive/SKELETON_DESIGN_NOTES.md#observations)）とも同じ根 |
| Narendra & Balakrishnan 1997, *IEEE TAC* 42:171（1 頁目のみ確認） | 固定のモデルと調整するモデルを並べ、直近の誤差で最良のモデルへ切り替えて、その制御器を使う | 線形の系で、モデルの集合は事前に用意する | 誤差の移動窓で最良を選ぶ、最も単純で決定的な選び方 |
| Sutton, Precup & Singh 1999, options, *Artificial Intelligence* 112:181（[PDF](https://people.cs.umass.edu/~barto/courses/cs687/Sutton-Precup-Singh-AIJ99.pdf)）、Dietterich 2000, MAXQ, *JAIR* 13:227、Dayan & Hinton 1993, Feudal RL（[NIPS](https://papers.nips.cc/paper/1992/hash/d14220ee66aeec73c49038385428ec4c-Abstract.html)） | option は（始める条件、中の方策、終わる条件）の三つ組で、ふつうの行動と同じように選べる。MAXQ は課題を部分課題の階層に分け、層ごとに見る状態を変えてよい条件を示す。Feudal は上の層が下の層に課題を命じ、下は命令の意味を知らずに学ぶ | 階層と option は人が与える前提 | **手で書いた規則もそのまま一つのモジュールにできる**ことの形式的な裏付け。上の層は種類と時期だけを見て、下の層は個体を見る、という分け方の正当化 |
| Barreto ら 2017, *NIPS*（[arXiv:1606.05312](https://arxiv.org/abs/1606.05312)）、Rosman, Hawasly & Ramamoorthy 2016, Bayesian policy reuse, *Machine Learning* 104:99（[arXiv:1505.00284](https://arxiv.org/abs/1505.00284)） | 方策の一覧から、状態ごとに価値の見込みが最大の方策の行動を選ぶ（GPI）。BPR は、観察した信号から「いまの環境の型」の信念をベイズで直し、方策を選ぶ | GPI は報酬が特徴の線形和である前提。BPR は環境の型を事前に並べる | 「見込みの当たり具合から環境の型を推して、モジュールを選ぶ」という仮説の構図に、強化学習の側で最も近い形 |
| Diuk, Cohen & Littman 2008, OO-MDP, *ICML*（[PDF](https://icml.cc/imls/conferences/2008/papers/571.pdf)）、Kansky ら 2017, Schema Networks, *ICML*（[arXiv:1706.04317](https://arxiv.org/abs/1706.04317)） | 状態を「種類と属性を持つ物」と物の関係で表し、遷移の規則を個体ではなく種類と条件に結びつけて学ぶ。Schema Networks は、物の属性と近くの条件から属性の変化を予測する規則を集める | 表せる規則の幅が限られる。物の切り出しは与えられる | 新しく生えた木に種類のモデルをすぐ当てる仕組み。未知の種類の物は、属性で条件づけたモデルで始められる |
| Franklin & Frank 2018, *PLoS Comput Biol* 14:e1006116（[PMC5929577](https://pmc.ncbi.nlm.nih.gov/articles/PMC5929577/)） | 報酬の関数と遷移の関数を別々にまとめ（クラスタリング）、組み合わせて方策を作る。経験が少ないときや二つの相関が弱いときは、別々にまとめる方が有利 | 格子の世界の模擬だけ | 部品ごとに一覧を持ち、新しい物を部品の組み合わせとして説明する、未知の物への移し替えの直接の先例 |
| Ellis ら 2021, DreamCoder（[arXiv:2006.08381](https://arxiv.org/abs/2006.08381)、[コード](https://github.com/ellisk42/ec)）、Lake, Salakhutdinov & Tenenbaum 2015, *Science* 350:1332 | DreamCoder は、課題を解いたプログラムに共通する部分を圧縮して新しい部品に加え、部品の一覧を育てる。Lake らは概念を部品から生成する確率プログラムとして表し、一例から学ぶ | 探索が重く、記号で書ける課題に限られる | 下の部品を組み合わせて上の概念を実際に新しく作る手法は、調べた中ではほぼこの系統だけ |
| Goyal ら 2021, RIMs, *ICLR*（[arXiv:1909.10893](https://arxiv.org/abs/1909.10893)）、Andreas ら 2016, Neural Module Networks、Rosenbaum ら 2018, Routing Networks | 独立に近いモジュールが入力への注意で競い、上位の数個だけが更新される。問いごとに部品の配線を組む。ルータが関数の部品を選んで合成する | 超パラメータに敏感で、何に分かれたかが読みにくい。学習が不安定でモジュールが崩れる | 関係するモジュールだけを直す、まばらな更新の考え方 |

### 10.4 保存された行動の型と、行動の選択

| 出典 | 仕組み | 限界 | 仮説との関係 |
|---|---|---|---|
| Tinbergen 1951, *The Study of Instinct*、Baerends 1976, *Animal Behaviour* 24（書誌の一部は未確認） | 本能を中枢の階層とみなす。上の中枢には動機がたまり、鍵になる刺激で抑えが外れて下の中枢へ流れ、最も下で決まった動作の型が出る。上が目的を、下が具体の行為を受け持ち、下の単位は複数の上の系で共有される | エネルギーの比喩は生理学では否定された。学習で新しい階層ができる仕組みは無い | 上は動機で、下は刺激で選ぶ、多階層の選択の原型 |
| Timberlake 1993, *JEAB* 60:105（[PMC1322149](https://pmc.ncbi.nlm.nih.gov/articles/PMC1322149/)）、Timberlake 1994, *Psychonomic Bulletin & Review* 1:405 | 行動システム理論。採餌などの系は、系・下位の系・探し方の型（広く探す、絞って探す、扱う）・行為の 4 層で組まれた、進化の既成の構造。学習は新しい反応を作るのではなく、どの型や行為に刺激をつなぐかを組み直す | 定性的で、計算のモデルになっていない | ユーザーの見方を最も直接に支える。「保存された型の一覧 + 環境に応じた切り替え + 学習はつなぎ直し」 |
| Hills, Brockie & Maricq 2004, *J. Neurosci.* 24:1217（[PMC6793574](https://pmc.ncbi.nlm.nih.gov/articles/PMC6793574/)）、Hills 2006, *Cognitive Science* 30:3（[PDF](https://text.www2.warwick.ac.uk/fac/sci/psych/people/thills/thills/hills-forcog.pdf)）、Hills ら 2015, *Trends Cogn. Sci.* 19:46（[PMC4410143](https://pmc.ncbi.nlm.nih.gov/articles/PMC4410143/)） | 餌に出会った後に近くを絞って探す行動は、線虫でもドーパミンが調節する。この採餌の仕組みが、のちに注意や認知の焦点の制御に転用された、と論じる。空間・記憶・社会の探索は、同じ探索と活用の釣り合いと、共通の神経の基盤を持つ | 比較と状況の証拠が中心。表現をどう切り替えるかは未解決と著者が書く | 「採餌で確立した選択の仕組みを、未知の領域へそのまま当てる」という目標の生物学の裏付け |
| Barron, Søvik & Cornish 2010, *Front. Behav. Neurosci.* 4:163（[本文](https://www.frontiersin.org/journals/behavioral-neuroscience/articles/10.3389/fnbeh.2010.00163/full)） | 報酬を求める行動にドーパミンが関わるのは多くの動物門に共通だが、節足動物ではオクトパミンが主で、共通の起源か独立の進化かは決まっていない | | 「保存」の範囲には限りがある、という注意 |
| Redgrave, Prescott & Gurney 1999, *Neuroscience* 89:1009（[本文](https://eprints.whiterose.ac.uk/107033)）、Prescott, Bryson & Seth 2007, *Phil. Trans. R. Soc. B* 362:1521（[PMC2042525](https://pmc.ncbi.nlm.nih.gov/articles/PMC2042525/)） | 大脳基底核は、限られた運動と認知の資源の取り合いを解く中央の切り替え器として進化した、と論じる | 仮説の段階 | 責任による切り替えを神経の回路に置いたときの候補 |
| Bizzi, Mussa-Ivaldi & Giszter 1991, *Science* 253:287、Mussa-Ivaldi & Bizzi 2000, *Phil. Trans. R. Soc. B* 355:1755（[PMC1692905](https://pmc.ncbi.nlm.nih.gov/articles/PMC1692905/)）、Flash & Hochner 2005, *Curr. Opin. Neurobiol.* 15:660 | カエルの脊髄の刺激で現れる力の場は、二か所を同時に刺激すると足し合わさる。運動は少数の基本の型の線形結合で作られ、学習は結合の重みの調整だとする。Flash と Hochner は、基本の型は神経・力学・運動の各レベルにあり、レベル間の対応は複雑で、組み合わせの性質はまだ実証が足りないと整理した | | 低い層で、モジュールを新しく作らずに組み合わせ直して新しい行動を作る実証。どのレベルの何をモジュールと呼ぶかは自明でない、という警告 |
| Brooks 1986, subsumption、Maes 1989, *Connection Science* 1:291、Tyrrell 1993, 博士論文（[要旨](https://era.ed.ac.uk/handle/1842/20257)）、Blumberg & Galyean 1995, *SIGGRAPH*（[PDF](https://www.cs.princeton.edu/courses/archive/spr01/cs598b/papers/blumberg95.pdf)）、Bryson 2001, POSH（[BOD](https://jjb.conjugateprior.opalstacked.com/web/bod.html)）、Colledanchise & Ögren 2018, 行動木（[arXiv:1709.00084](https://arxiv.org/abs/1709.00084)）、Mark & Dill 2010, 効用 AI | 層・活性の広がり・行動木・効用の曲線など、手で書いた行動のモジュールを選ぶ仕組み。Tyrrell は動物の行動選択の模擬環境を作り、動因のモデル・Lorenz の水力モデル・Maes の網を同じ環境で比べた。Blumberg は、行動の値を刺激・動機・飽きから出し、互いの抑えと飽きで二つの行動の間を行き来する迷いを防いだ | 多くは手で組み、予測に基づかない | 規則で書いた行動の型をモジュールとして書く形式の候補。Tyrrell は、同じ世界で心の実装を比べるこのプロジェクトのやり方の直接の先例。切り替える選び方には迷いの防止が要る |
| Anderson ら 2004, ACT-R, *Psychological Review* 111:1036、Bach 2009, MicroPsi（Psi 理論）、Franklin ら 2014, LIDA | ACT-R は毎回一つの規則を、報酬との誤差で直す効用で選ぶ。Psi 理論は動因を生理・社会・認知に分け、最も急ぐ欲求が動機になる。LIDA は選ぶ前に注意を向ける先を選ぶ | | 欲求の強さで上の層のモジュールを選ぶ設計の例。欲求の強さの違いは個性の源になる。P1 の死因（空腹でも確かめに行かない、[当時の訂正](archive/SKELETON_DESIGN_NOTES.md#observations)）への手当ての候補 |

### 10.5 仮説の確かめ方

| 出典 | 中身 | このプロジェクトでの使い方 |
|---|---|---|
| Leibo ら 2021, Melting Pot, *ICML*（[PMLR](https://proceedings.mlr.press/v139/leibo21a.html)） | 「物理の世界 + 周りの主体 = 場面」とし、試験の場面では学習を止め、慣れた世界と見知らぬ周りの主体を組み合わせて、そのまま汎化するかを測る | 設定のファイル（世界）と、差し替えられる心を分ける作りと同じ発想。試験専用の場面を用意する |
| Balloch ら 2022, NovGrid（[ar5iv](https://ar5iv.labs.arxiv.org/html/2203.12117)、[コード](https://github.com/eilab-gt/NovGrid)）、Boult ら 2021, *AAAI* 35:15047（[本文](https://ojs.aaai.org/index.php/AAAI/article/view/17766)） | 新しさを「主体の世界モデルの前提が破れること」と定め、物か行為か、個体の性質か関係か、解が長くなるか短くなるか中身が変わるかで分ける。指標は、新しさの直後の落ち込み、慣れた後の成績、慣れるまでの試行数、一回の経験の後の成績の四つ | 未知の物・未知の環境への移し替えを数で測る枠組みとして、そのまま使う |
| Hafner 2022, Crafter, *ICLR*（[概要](https://danijar.com/project/crafter/)）、Crosby ら 2020, Animal-AI, *PMLR* 123:164（[PMLR](https://proceedings.mlr.press/v123/crosby20a.html)）、Charnov 1976 限界値定理 | 一つの合計点でなく、能力ごとの成功率で測る。課題を事前に明かさない採餌の試験。餌場を離れる最適な時刻の規範 | 生存日数だけでなく、能力の内訳と、最適な離れ方からのずれも測る |

**一つの学習器と区別できる予測**（行動学の調査のまとめ、こちらで整理）。仮説が正しければ、次が観測できるはずである。(a) 新しい種類の物が来たとき、手持ちのモデルの組み合わせで一回目からうまくいく。(b) 物の性質の変化には下の層が、物どうしの関係の変化には上の層が適応する。(c) 責任が場面に応じて急に切り替わり、その時刻が環境の変化と一致する。(d) 一部のモデルを壊すと、能力が部分的に失われる。(e) 学んだモデルの一覧を別の世界へ持っていくと、学ぶ時間が短くなる。

### 10.6 いまの実装との対応と、設計で決めること

**こちらの推論（未実装、設計の前の整理）。**
- **いまの見込みの学習は、MOSAIC の特別な場合にあたる。** 記憶の規則 forecast の差分の学習は、責任を 1 に固定した MOSAIC の学習の段に等しい。二段の見込みは専門家の混合の協調型である。予測誤差から責任を出し、学習の大きさをそれで決め、「新しいモデル」の枠を一つ足せば、COIN か C-TS に近い形になる。
- **最小の二層の形が作れる。** 例えば、種類のモデルと木のモデルにそれぞれ責任を持たせ、上の層が「いまはどの種類・どの時期の型か」を下の層の責任から選ぶ。規則で書いた心（いまの採取者・巡回者）も、予測と行動を持つ一つのモジュールとして並べられる（options の考え方）。
- **心象と心の差し替えで比べられる。** [当時の表「心象と心の差し替え」](archive/SKELETON_DESIGN_NOTES.md#observations)の通り、一人ずつ札で切り替えられる。足りない口は、観測者ごとに一度呼ばれる記憶の規則、モデルの一覧の置き場所、行為と結果の対応、比べる道具。

**設計で決めること（調査が示した未解決の点）。**
1. 新しいモデルをいつ作り、いつ既存のモデルにまとめるか（予測誤差の閾値か、行き詰まりか、新しい枠の事前の重みか）。過去の観察を別のモデルへ移し直す仕組みは、どの先例にも無い。
2. どの粒度をモジュールと呼ぶか。物の種類か、予測の部品（環境の動き、報酬、時期）か。調べた先例は、部品を単位にした方が新しい物へ移しやすいと示す（MOSAIC-MR、Franklin と Frank）。
3. 種類の違うモジュール（規則と学習器）の責任を、どの共通の尺度で比べるか。予測誤差の幅 σ の決め方が鍵になる。
4. 上の層は下の層の責任を見て選ぶのか（HMOSAIC）、欲求の強さで選ぶのか（Tinbergen、Psi 理論）、両方か。
5. 新しく作ることと、階層をなすことを同時に扱う形。先例がほとんど無いので、ここがこのプロジェクトで確かめる中心になる。
6. 全部を同時に一から学ぶと不安定になる（MOSAIC-MR、Routing Networks）。下の層から順に育てるか、保存された型（規則のモジュール）を初めから持たせるか。後者はユーザーの見方（保存された行動の型の蓄積）に合う。
7. 計算量。厳密な推論は高いので、見張るモデルの数の上限（PROBE の 3〜4 個）や、最も当たるものだけを直す近似が要る。

**留保。** 中身を本文で確かめたのは、Wolpert, Doya & Kawato 2003、Sugimoto ら 2012、Collins & Frank 2013、Collins & Koechlin 2012、Franklin & Frank 2018、Hills ら 2015、Blumberg & Galyean 1995、NovGrid などで、ほかは要旨・索引・二次情報による。HMOSAIC 2003 の本文は入手できなかった。前回の設計の HMOSAIC の文書（[参照アーカイブ](foundations/README.md)）は、この調査の前に書かれたもので、新しい原則と比べてから使う。

<a id="credit-assignment"></a>
### 10.7 誤差をどこが引き受けるか――誤差逆伝播を使わない学習と、一か所だけを直す学習

**問い（2026-10-28、ユーザー）。** 心象には、木の種類を見分ける部分、木そのものを見分ける部分、巡回を決める部分など、いくつもの分岐がある。この木の構造がモデルの選択だとする。誤差逆伝播なら、予測の誤差を結果から関与をたどって全体を直すが、人の脳にその仕組みは多分無い。脳の中にモデルの階層と協調があっても、モデルは線形にしか直せず、一度に全部は直せない。だから、階層のどこかの、最も寄与した一か所の線形モデルを直して誤差を合わせるのではないか。これに近い理論はあるか。最近 Sakana AI が、ルカンが過去に行ったモデルで、誤差逆伝播なしで同じことをしたと話題になった。

**確認の範囲。** 書誌は出版社・索引・機関の書庫・arXiv で確かめた。本文まで読んだものは無く、仕組みは要旨と発表の記事による。

| 出典 | 仕組み | 問いとの近さ |
|---|---|---|
| Seely & Gould 2026, Augmented Lagrangian Predictive Coding（PC-ALM）（[arXiv:2605.31022](https://arxiv.org/abs/2605.31022)、[Sakana AI の記事](https://sakana.ai/pc-alm/)、[コード](https://github.com/SakanaAI/pc-alm)） | 予測符号化（各層が下の層への予測の誤差を局所に小さくする）に、層ごとのラグランジュ乗数を足し、層ごとの制約の誤差をためて、局所の更新を誤差逆伝播の勾配へ近づける。「深い網のラグランジュ乗数は教師ありの損失の勾配とみなせる」というルカンの 1988 年の論文（題名と掲載先は未確認）を足場にする。線形の網では、平衡で誤差逆伝播の勾配と厳密に一致すると示し、非線形の網でも深さ 128 まで誤差逆伝播と同じくらいの成績を報告する | 話題の論文は、おそらくこれ。誤差逆伝播なしで全層を局所の規則で直す。一か所が引き受けるのではない |
| Yamada ら 2026, Diffusing Blame（Sakana AI。[arXiv:2606.31700](https://arxiv.org/abs/2606.31700)） | Kaneko（2000）の誤差拡散法を復活させた。重みの更新は、前の神経の活動、後の神経の傾き、全体で一つの誤差の符号だけで決まり、興奮と抑制の二つの流れで Dale の原理を守る。強化学習（PPO）にも広げた | 全体で一つの誤差の符号を配る、局所の規則。これも全層を直す |
| Whittington & Bogacz 2017, *Neural Computation* 29:1229（[PMC5467749](https://pmc.ncbi.nlm.nih.gov/articles/PMC5467749/)）、Hinton 2022, Forward-Forward（[arXiv:2212.13345](https://arxiv.org/abs/2212.13345)）、Lee ら 2015, Difference Target Propagation（[ECML PKDD](https://mlanthology.org/ecmlpkdd/2015/lee2015ecmlpkdd-difference)） | 予測符号化の網は、局所のヘッブ則の更新で、ある条件のもとで誤差逆伝播に近づく。Forward-Forward は層ごとに自分の目的を持たせる。Target Propagation は勾配の代わりに層ごとの目標を計算する | 誤差逆伝播を使わない学習の系統。どれも全層を同時に直す |
| Wolpert & Kawato 1998、Haruno, Wolpert & Kawato 2001（10.1 の表） | 予測誤差から各モデルの責任を出し、学習の大きさを責任に比例させる。各モデルはパラメータについて線形のものが多い | 責任を「最も当たったモデルだけ 1」にすれば、一つの線形モデルだけが直る。HMOSAIC は層ごとに同じことをする |
| Carpenter & Grossberg 1987, ART, *Computer Vision, Graphics, and Image Processing* 37:54（[索引](https://bibbase.org/network/publication/carpenter-grossberg-amassivelyparallelarchitectureforaselforganizingneuralpatternrecognitionmachine-1987)） | 入力に最も合う一つのカテゴリだけが学習し、どれも十分に合わなければ（警戒の基準）新しいカテゴリを作る。上からの照合で、既に学んだことを壊さずに新しいことを学ぶ（安定と可塑性の両立） | 「一度に一か所だけ直す」と「合わなければ作る」が一緒になっている。問いに最も近い |
| Vijayakumar, D'Souza & Schaal 2005, LWPR, *Neural Computation* 17:2602（[Edinburgh の書庫](https://era.ed.ac.uk/handle/1842/3698)） | 受け持つ範囲を持った局所の線形モデルを多数並べ、各モデルは自分の範囲の誤差だけで独立に少しずつ直る。どのモデルも十分に受け持たない入力が来たら新しいモデルを作る | 「線形にしか直せない」「局所に、逐次に直す」に当たる。ロボットの運動の学習で使われてきた |
| Dean, Porrill, Ekerot & Jörntell 2010, *Nat. Rev. Neurosci.* 11:30（[Lund の書庫](https://www.lu.se/lup/publication/008e9032-ccbc-4dcf-ab45-98d073d846d3)）、Kawato, Furukawa & Suzuki 1987, *Biol. Cybern.* 57:169（[DOI](https://doi.org/10.1007/BF00364149)）。Marr 1969・Albus 1971 は前者の総説による | Marr と Albus の系統の小脳のモデルは、入力の線形の和を、登上線維の誤差の信号で直す適応フィルタとして振る舞う。フィードバック誤差学習は、フィードバック制御器の出力を誤差として、順の制御器（逆モデル）を学ぶ | 脳で「線形の一か所を、そこへ届いた誤差で直す」とされる代表。MOSAIC の生物学の土台 |
| Roelfsema & van Ooyen 2005, AGREL, *Neural Computation* 17:2176（[VU の記録](https://research.vu.nl/en/publications/attention-gated-reinforcement-learning-of-internal-representation/)）、Roelfsema & Holtmaat 2018, *Nat. Rev. Neurosci.* 19:166（[DOI](https://doi.org/10.1038/nrn.2018.6)） | 全体の報酬の信号と、出力の層からの注意のフィードバックの二つで可塑性を絞る。注意は、選んだ行動に関わった前の層の神経だけに可塑性を許す。分類の課題で教師あり学習と同じくらいの効率と報告する | 「寄与した部分だけを直す」を、誤差逆伝播なしの神経の仕組みとして説明する |
| Mathys, Daunizeau, Friston & Stephan 2011, 階層ガウスフィルタ, *Front. Hum. Neurosci.* 5:39（[PMC3096853](https://pmc.ncbi.nlm.nih.gov/articles/PMC3096853/)） | 各層の状態は、上の層が歩幅を決めるランダムウォーク。更新の式は、予測誤差を各層の精度（不確かさの逆）で重みづける。層の間の結びつきの強さを、個人差のパラメータとして持つ | 一か所ではないが、どの層が誤差を多く引き受けるかを不確かさで決める原理。結びつきの強さは個性の候補 |
| de Kleer & Williams 1987, *Artificial Intelligence* 32:97（[PDF](https://www.fs.isy.liu.se/Edu/Courses/DocDiagnos/CourseMaterial/deKleer_Williams_1987.pdf)） | 観察と予測の食い違いを説明する部品の組を、部品のモデルから探す（GDE）。それ以前の研究は、故障した部品は一つ、と仮定して探した | 「誤差の原因を一か所に絞る」推論の形 |

**こちらの推論。** 問いの形（階層の中で、最も寄与した一か所の線形モデルだけを直し、どこも合わなければ新しく作る）は、MOSAIC の責任を勝者一つにした形、ART の「合わなければ作る」、LWPR の局所の線形モデルを合わせたものに当たる。誤差逆伝播と違い、誤差を全部の層に配らず、一か所が引き受けてほかは変わらないので、前に学んだことが壊れにくい（ART が重視した点）。誤差逆伝播を使わない網の学習（PC-ALM、誤差拡散、予測符号化、Forward-Forward）は、局所の規則で全層を直す系統で、問いの形とは別の答えである。

**比べる候補（ユーザーの方針、2026-10-28）。** しばらくは、これらの理論を実装して切り替え、採取の段でどれが性能がよいかを調べる。候補は、誤差の割り当て方として並べられる。
- いまの二段の見込み（協調型。同じ誤差を両方が分け合う。比べる基準）
- 責任に比例して全モデルを直す（MOSAIC、柔らかい責任）
- 責任が最大の一つだけを直す（勝者一つ）
- 最も合う一つだけを直し、合わなければ作る（ART。警戒の基準）
- 局所の線形モデルを範囲ごとに直し、受け持ちが無ければ作る（LWPR）
- 不確かさで誤差を振り分ける（カルマンフィルタ、階層ガウスフィルタ）
- 選んだ行動に関わったモデルだけを報酬で直す（AGREL）

その後、次の段（間接さの段 2 以降）を加えるとき、モデルの組み合わせから新しい能力が創発する理論を採用する。

<a id="explore-or-predict"></a>
### 10.8 予測に頼るか、ランダムに探すか――費用と利益で自然に移り変わる仕組み

**問い（2026-10-28、ユーザー）。** 誤差の割り当ての比較（[当時の実験表](archive/SKELETON_DESIGN_NOTES.md#observations)「誤差の割り当ての理論を切り替えて比べる」）で、見込みの正しさが生き残りにあまりつながらなかった。理由ははっきりしていて、探索の費用に比べて予測の利点が小さいからである。実のなる時期が短い、探す範囲が広い、外れたときのエネルギーの損が大きい、という条件でなければ、予測の価値は上がらない。探索の費用が低ければ、予測せずランダムに取るのが、人間なら自然な判断である。いまの心はおそらく予測ありきの形になっていて、この状態で比べてもあまり分からない。まず、予測するかランダムを優先するかが自然に移り変わる仕組みを考える。それでランダムとほぼ変わらなくなることを確かめてから、探索の費用を上げる（歩く費用、つまり疲れを上げれば、範囲を広げるのと同じ効果がある）。最初に、ランダムと予測を自然に選ぶ仕組みとして現実にどんなアルゴリズムがあるかを調べる。

**確認の範囲。** 動物の行動、脳と認知、機械学習とロボットの三つに分けて Web で調べた。書誌は主に Crossref、PMC、arXiv、出版社の頁で確かめた。表の「本文」は本文の該当箇所を読んだもの、「要旨」は要旨と書誌まで、「二次」は他の文献や解説を経たものである。

**いまの心といまの世界。** 巡回者は、点数「着く時刻の見込み ÷ (距離 + 1)」が最大の木へ行き、確率 `exp(−最良の点数 / η)` で渦巻きの探索に出る（Boyer & Walsh 2010 の形。[9 節](#revisit-timing)）。探索に出るかどうかは、予測の側の値の大きさだけで決まる。渦巻きの探索で実際にどれだけ取れるか、歩く費用、見込みの不確かさは入っていない。そのため、「探索が安いので予測しない」という判断は原理的に出てこない。世界の側では、人は 1 m 歩くと蓄えを 0.0005 使い（札 walkCostPerMeter）、速さは時速 60 m なので、歩き続けても 1 時間に 0.03 である。何もしなくても 1 時間に 0.1 使う（札 wearPerHour）ので、歩く費用はその 3 割に当たる。外れても損が小さい世界である。

#### 動物の行動

| 出典 | 確認したこと | こちらの使い方 |
|---|---|---|
| Boyer & Walsh 2010（[arXiv:1006.0079](https://arxiv.org/abs/1006.0079)、Phil Trans R Soc A 368:5645） | いまの心の元の式。効率は中間の η で最も高く、記憶だけ（η が小さい）は長い目で見て効率を必ずしも上げない。混ぜる利点は、実る期間が短いときと木の大きさがばらつくときに大きい（本文） | いまの観察（見込みが正しくても生き残りが増えない）は、この論文の設定（予測は正しく η は定数）と同じ。足りないのは η を環境から決める仕組み |
| Stephens 1989, Am Nat 134:128（[doi](https://doi.org/10.1086/284969)） | 情報の価値は、近似的に「状態ごとの最良の行動から外れたときの平均の損 × 最良の行動の分散」。状態がばらついても、最良の行動が変わらなければ情報に価値は無い（要旨） | 木が近く、どれも似た実をつけるなら、予測の価値はほぼ 0 になる。いまの世界がこれに近いかを測る |
| Stephens 1987, Theor Popul Biol 32:15（[doi](https://doi.org/10.1016/0040-5809(87)90036-0)）、Stephens 1991, Behav Ecol 2:77（書誌は検索結果のみ） | 良と悪が入れ替わる選択肢をいつ見に行くかは、状態の続く長さと、二つの誤り（見に行って無駄足、見に行かずに見逃し）の費用の比で決まる。学習は、一生の中で今日が明日を予測するほど進化しやすく、一定の環境では生まれつきの好みで足りる（二次・要旨） | 探索の頻度を、無駄足と見逃しの費用の比から決める |
| Dunlap & Stephens 2009, Proc R Soc B 276:3201（[doi](https://doi.org/10.1098/rspb.2009.0602)） | 固定の行動が最良である確率 p と、経験が最良の行動を正しく示す確率 q を比べ、q > p なら学習が得、q < p なら学習しない方が得。ショウジョウバエの 30 世代の選択実験がこれに合った（本文） | 最もそのまま使える形。「予測に従って当たりを引く率」と「ランダムに当たりを引く率」を経験から数えて比べる |
| Eliassen ら 2007, Oikos 116:513（[doi](https://doi.org/10.1111/j.2006.0030-1299.15462.x)）、Eliassen ら 2009, Am Nat 174:478（[doi](https://doi.org/10.1086/605370)） | 季節の初めは、学習者は今の摂取を犠牲にして情報を集め、それが後半の摂取を上げる。死亡率が高い（余命が短い）ほど、情報への投資は減る。学習の効率（見積もりの正確さ）と価値（それで得をすること）は別物で、価値が高いのは時間の変化と空間のばらつきがあるとき（要旨） | 前回の結果（正確でも生き残りが増えない）は、正確さと価値の区別で説明できる。探索の量を余命や季節の残りに依らせる |
| Bracis ら 2015, PLoS ONE 10:e0136057（[doi](https://doi.org/10.1371/journal.pone.0136057)） | 長期と短期の二つの成分を持つ記憶の地図で行き先を選び、今の摂取率が平均の摂取率を下回ると探索に出る（限界値定理の形）。平均の消費は記憶 0.43、キネシス 0.27、ランダム 0.18。記憶が得になるのは、価値の高い場所がまばらでまとまって大きく、再生が速いとき。一様で価値の低い資源が広く散る地形では、三つともほぼ同じ成績だった。記憶の費用は入れていない（本文） | ランダムとほぼ変わらない世界と、記憶が勝つ世界を、資源の配り方で作り分けられるという直接の先例 |
| Humphries ら 2010, Nature 465:1066（書誌は検索結果のみ）、Wosniack ら 2017, PLoS Comput Biol 13:e1005774（[doi](https://doi.org/10.1371/journal.pcbi.1005774)）、Benhamou 2007, Ecology 88:1962（[doi](https://doi.org/10.1890/06-1769.1)）、Pyke 2015, Methods Ecol Evol 6:1（[doi](https://doi.org/10.1111/2041-210x.12298)） | 外洋の捕食魚は、生産性の低い海域ではレヴィ運動、高い陸棚や前線ではブラウン運動を示し、同じ個体が海域で切り替えた。餌が豊富で出会いが多い生態系では、ふつうの拡散も最適と同じくらい有効になる。パッチのある環境では、広く探すモードと絞って探すモードの交替の方がレヴィより効率的で、レヴィ採餌の仮説自体にも強い批判がある（要旨） | 資源が密なら単純な探索で十分、という理論と観察の裏付け。探索の型の細部（レヴィか渦巻きか）より、モードの切り替えが要点 |
| Mueller & Fagan 2008, Oikos 117:654（[doi](https://doi.org/10.1111/j.0030-1299.2008.16291.x)）、Mueller, Fagan & Grimm 2011, Theor Ecol 4:341（[doi](https://doi.org/10.1007/s12080-010-0081-1)） | 資源の空間の変動が小さければ定住、季節で予測できれば渡り、時空ともに予測できなければ放浪。移動の規則を進化させると、記憶が最も効くのはパッチが大きく地形が予測できるときだった（要旨・二次） | 予測できる度合いで、移動の型が変わる |
| Hills, Brockie & Maricq 2004（10.4 の表）、Cole ら 1982, Science 217:655（[doi](https://doi.org/10.1126/science.217.4560.655)）、Lihoreau, Chittka & Raine 2010, Am Nat 176:744（[doi](https://doi.org/10.1086/657042)） | 地域を絞った探索は、最後に餌に出会ってからの時間が経つほど転回が減り、探索が広がる行動で、線虫でもドーパミンが調節する。蜜が吸うと空になるので、ハチドリは「戻る」より「移る」を学びやすい。マルハナバチは巡回路を最適化しつつ、ときどき新しい経路も試し続けた（要旨） | 予測を持たない単純な規則を下の層に常に置き、上の層の巡回が勝るときだけ主導権を取る形の根拠 |
| Katz & Naug 2015, Behav Ecol 26:1045（[doi](https://doi.org/10.1093/beheco/arv045)）、Inglis ら 2001, Anim Behav 62:543（[doi](https://doi.org/10.1006/anbe.2001.1780)）、Caraco, Martindale & Whittam 1980, Anim Behav 28:820（書誌のみ）、Kacelnik & Bateson 1996（巻頁は未確認） | 満腹のミツバチは試す回数が多く未知の報酬を好み、空腹のミツバチは既知の報酬を使った。情報を優先するモデルも、満腹なら情報を集め、ひどく空腹なら既知の場所を使うと予測する。一方、エネルギー収支則は、収支が足りないときは変動の大きい選択肢を好むと予測する。収支則の実験の支持は弱いと評価されている（要旨・二次） | 空腹で探索が増えるか減るかは、理論で向きが逆になる。どちらを採るかは仮定で決めず、世界で確かめる |
| Mery & Kawecki 2003, Proc R Soc B 270:2465（[doi](https://doi.org/10.1098/rspb.2003.2548)）、2005, Science 308:1148（[doi](https://doi.org/10.1126/science.1111331)）、Dukas 1999, J Theor Biol 197:41（[doi](https://doi.org/10.1006/jtbi.1998.0856)） | 学習能力を高める選択をすると、ショウジョウバエの幼虫の競争力が下がった。長期記憶を作らせると、乾燥への耐性が下がった。正確な情報を保つには、維持と修復の費用がかかる（要旨・本文の冒頭） | 予測を持つこと自体に費用を付ける根拠。いまは付けない |
| Verbeek, Drent & Wiepkema 1994, Anim Behav 48:1113（[doi](https://doi.org/10.1006/anbe.1994.1344)）、Sih & Del Giudice 2012, Phil Trans R Soc B 367:2762（[doi](https://doi.org/10.1098/rstb.2012.0216)） | 速い探索者は早く習慣を作り、餌の場所が変わっても元へ通い続けた。遅い探索者は丁寧に調べ、変化に敏感だった。この速さと正確さの両立しなさを、行動の型と認知の結びつきとみる（二次・要旨） | 切り替えの閾値の違いを個性として持たせる |
| Riotte-Lambert, Benhamou & Chamaillé-Jammes 2017, Behav Ecol 28:280（[doi](https://doi.org/10.1093/beheco/arw154)） | 移動の繰り返しの度合いを、最小の条件付きエントロピーで測る指標（要旨） | 採餌者が「ランダム」と「巡回」のどこにいるかを測る観測の量 |

#### 脳と認知

| 出典 | 切り替えを決める量 | こちらの使い方 |
|---|---|---|
| Daw, Niv & Dayan 2005, Nat Neurosci 8:1704（[PDF](https://sites.socsci.uci.edu/~lpearl/courses/readings/DawEtAl2005.pdf)） | 計画する系（前頭前野）と習慣の系（線条体）の値の事後の不確かさを比べ、行動ごとに確かな方の値を採る。最大の値ではなく確かさで選ぶ。訓練の初めや報酬に近い行動では計画、慣れると習慣（本文） | 二つのモジュールの不確かさで選ぶ形 |
| Keramati, Dezfouli & Piray 2011, PLoS Comput Biol 7:e1002055（[PMC3102758](https://pmc.ncbi.nlm.nih.gov/articles/PMC3102758)） | 習慣の系の値の分布から、計画した場合の情報の価値 VPI を閉じた式で出し、熟考の費用「平均の報酬率 R̄ × 熟考の時間 τ」と比べる。VPI > R̄τ なら計画し、そうでなければ習慣の値を使う。報酬が来なくなると R̄ が下がって費用が減り、計画に戻る（本文。式は画像で、言葉の説明で確かめた） | 見込みの平均と分散（不確かさの割り当てが持つ）から、予測を使う価値を出す |
| Pezzulo, Rigoli & Chersi 2013, Front Psychol 4:92（[PMC3586710](https://pmc.ncbi.nlm.nih.gov/articles/PMC3586710)） | 情報の価値 = 不確かさ ÷ (上位二つの値の差 + ε) を、固定の費用と比べる。不確かで差が小さいときだけ頭の中で先を試す（本文。式は本文の記述から復元） | 計算が最も軽い形。点数の上位二つの差と分散だけで決まる |
| Lee, Shimojo & O'Doherty 2014, Neuron 81:687（[PMC3968946](https://pmc.ncbi.nlm.nih.gov/articles/PMC3968946)） | 計画の系の信頼度（状態の予測誤差が 0 である確率）と、習慣の系の信頼度（報酬の予測誤差の絶対値の移動平均）を、二つの状態の間の遷移の率にして、計画の系に任せる確率を動かす。労力の少ない習慣の側へ寄せる偏りがある（本文。式は補足資料で未確認） | モジュールごとに自分の当たり具合を持たせて選ぶ、MOSAIC の責任と同じ形 |
| Kool, Cushman & Gershman 2016, PLoS Comput Biol 12:e1005090（[PMC5001643](https://pmc.ncbi.nlm.nih.gov/articles/PMC5001643)）、Kool, Gershman & Cushman 2017, Psychol Sci 28:1321（[要旨](https://cbmm.mit.edu/publications/cost-benefit-arbitration-between-multiple-reinforcement-learning-systems)） | よく使われる二段の課題では、計画しても報酬が増えない。報酬の確率の幅が狭い、変化が遅い、結果の情報が少ない、などが理由で、これを直した課題では計画の重みと報酬の相関が 0.10 から 0.55 に上がり、人の計画の重みも上がった。計画の方が得な課題では、報酬を上げると計画の重みが上がる（本文の前半・要旨） | ユーザーの見立てと同じ指摘の先例。まず「この世界で予測が割に合うか」を、混ぜる割合を固定して振って測る方法 |
| Wilson ら 2014, J Exp Psychol Gen 143:2074（[PMC5635655](https://pmc.ncbi.nlm.nih.gov/articles/PMC5635655)）、Gershman 2018, Cognition 173:34（[PMC5801139](https://pmc.ncbi.nlm.nih.gov/articles/PMC5801139)） | 残りの回数が多いほど、情報を狙う探索とランダムな探索がどちらも増えた。選ぶ確率は Φ(w1·値の差 + w2·相対の不確かさ + w3·値の差 ÷ 全体の不確かさ) で、第 2 項は UCB、第 3 項は Thompson 抽出に当たる。全体の不確かさが大きいほど、選択はランダムに近づく（本文） | 不確かさが大きく差が小さいとき、外付けの η 無しに自然にランダムになる形 |
| Cohen, McClure & Yu 2007, Phil Trans R Soc B 362:933（[PMC2430007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2430007)）、Aston-Jones & Cohen 2005, Annu Rev Neurosci 28:403、Yu & Dayan 2005, Neuron 46:681、Behrens ら 2007, Nat Neurosci 10:1214 | 課題への従事 = [1 − logistic(短期の効用)] × logistic(長期の効用)。長期の効用が高く一時的に下がっただけなら活用を続け、長期の効用が低ければ探索へ移る。予期された不確かさと予期されない不確かさ（文脈の切り替わり）を分け、環境の変わりやすさに応じて学習率を上げる（本文・要旨。青斑核の解釈は未検証と著者が断る） | 予想を超える誤差が続いたら、木が枯れた・季節がずれたとみて探索と学習率を一時的に上げる層 |
| Niv ら 2007, Psychopharmacology 191:507（[PDF](https://nivlab.princeton.edu/wp-content/uploads/sites/938/2025/10/s00213-006-0502-4.pdf)）、Constantino & Daw 2015, Cogn Affect Behav Neurosci 15:837（[PMC4624618](https://pmc.ncbi.nlm.nih.gov/articles/PMC4624618)）、Kolling ら 2012, Science 336:95 | 行動の価値から「平均の報酬率 × かかる時間」（時間の機会費用）を引く。人の採餌では、環境の平均の獲得率 ρ を `ρ ← ρ + (1 − (1 − α)^τ)(r/τ − ρ)` で学び、次の収穫の見込みが ρ × 収穫の時間を超えれば留まる。この限界値定理の規則が TD 学習よりよく当てはまった。空腹だと平均の報酬率が上がり、すべての行動が速くなる（本文・要旨） | ρ を一つ持てば、「見込み ÷ 時間が ρ を超える木があれば行き、無ければランダム」と決められる |
| Shenhav, Botvinick & Cohen 2013, Neuron 79:217（[PMC3767969](https://pmc.ncbi.nlm.nih.gov/articles/PMC3767969)）、Russell & Wefald 1991, Artif Intell 49:361、Callaway ら 2022, Nat Hum Behav 6:1112、Lieder & Griffiths 2020, BBS 43:e1 | 制御（あるいは計算）の価値 = それをした後の期待効用の改善 − 費用。正のあいだだけ行う。人の計画の量は、この価値で最適化した戦略におおむね合う（本文・二次・要旨） | 予測を使うこと自体を一つの計算とみて、その価値で使うかを決める |
| Friston ら 2015, Cogn Neurosci 6:187（要旨） | 期待自由エネルギーを、情報を得る価値と実用の価値に分ける。方策は σ(−γG) で選び、方策ごとの差が 1/γ より小さいか精度 γ が低いと、行動はランダムに近い（式は一般の定式化で、本文では未確認） | 情報の価値も実用の価値も変わらないと見込まれるとき、ランダムになる |

#### 機械学習とロボット

| 出典 | 仕組みと式 | こちらの使い方 |
|---|---|---|
| Ortega & Braun 2013, Proc R Soc A（[arXiv:1204.6481](https://arxiv.org/abs/1204.6481)。巻は未確認）、Matějka & McKay 2015, AER 105:272、Todorov 2009, PNAS 106:11478 | 期待効用から情報処理の費用（事前の方策 π0 からの KL）を引いたものを最大にし、`π(a) ∝ π0(a) exp(β U(a))` を得る。β → 0 では事前の方策どおりに選び、β → ∞ で完全に合理的になる。合理的不注意では β は情報 1 単位の費用の逆数で、π0 も最適化され、見劣りする選択肢は無視されうる（本文。Todorov は要旨） | 事前の方策 π0 を渦巻きの探索にすれば、効用の差が費用に比べて小さいとき、自然にランダムに戻る。いまの `exp(−最良/η)` はこの式の粗い形で、探索の価値も事前の方策も持たない。形が MOSAIC の責任（事前 × exp）と同じなので、どの層でも同じ式で選べる |
| Schaul ら 2019（[arXiv:1912.06910](https://arxiv.org/abs/1912.06910)）、Badia ら 2020, Agent57（[arXiv:2003.13350](https://arxiv.org/abs/2003.13350)） | 方策を少数のつまみ（温度、ε、探索の強さと割引の組など）で変え、一話ごとに非定常のバンディットがつまみを選ぶ。バンディットへの報酬は一話の外の収益そのもの。最良の固定値はゲームごとに違う。内の報酬が大きすぎる局面では、バンディットが自分で探索を弱めた（本文） | 探索の強さを、得られた正味の量で上の層が選ぶ形。予測の正しさは使わない |
| Fernández & Veloso 2006, AAMAS（[doi](https://doi.org/10.1145/1160633.1160762)）、Caluwaerts ら 2012, Bioinspir Biomim 7:025009、Auer ら 2002, Exp3, SIAM J Comput 32:48 | 過去の方策の再利用・今の方策・ランダムの三つから選び、どの過去の方策を使うかを平均の利得の softmax で決める。ラットのロボットでは、計画する戦略と手がかりに従う戦略をメタ制御器が強化学習で選び、知っている状況に戻ると前の好みを戻す（要旨・二次） | 「見込みに従う」と「ランダム」を二つの方策として、得た利得で選ぶ形の直接の先例 |
| Dromnelle ら 2020, Living Machines（[arXiv:2004.14698](https://arxiv.org/abs/2004.14698)） | モデルあり・モデルなしの専門家ごとに、価値 = −(行動の確率のエントロピー + κ × 推論の時間) を出し、softmax で選ぶ。選ばれなかった方は計算しない。モデルなしの学習が固まるほど時間の重み κ が増す（本文） | 予測の計算の費用を、選ぶ基準に入れる例 |
| Gittins 1979, JRSS B 41:148、Frazier, Powell & Dayanik 2008, SIAM J Control Optim 47:2410、Russo & Van Roy 2018, Oper Res 66:230（[arXiv:1403.5556](https://arxiv.org/abs/1403.5556)）、Russo & Van Roy 2022, Math Oper Res 47:2815 | 割引が強い（残りが短い）ほど探索の価値が下がる（Gittins 指数）。一回測ったときの最終の価値の期待改善が最大の測定を選ぶ（knowledge gradient）。(期待の後悔)² ÷ 情報量 が最小の行動を選び、探索と活用の比が自動で決まる（IDS）。時間が惜しいときは、ほぼ最良で見分けやすい行動で満足する（要旨） | Thompson・UCB・Gittins・IDS は混ぜる割合が自動で決まる。ε や温度は手で決める。残りのエネルギーを割引とみれば、飢えに近いほど既知の木に頼る形が出る |
| Tokic 2010, KI, LNCS 6359:203 | 時間差の誤差の大きさで状態ごとの ε を上げ下げする（要旨・二次。式は未確認） | 予測誤差を探索の率につなぐ。費用は入らない |
| Vergassola, Villermaux & Shraiman 2007, Nature 445:406 | 匂いの源を探すとき、期待されるエントロピーの変化を「そこで見つかる」項と「手がかりから得る情報」の項の和で出し、自然に利用と探索を組み合わせる（本文） | 比率をつまみで決めず、見込みと情報の得の比から出す形 |

#### こちらの整理

**共通の形。** 調べた切り替えの規則はどれも、二つの量の比べ合いで決まる。予測を使ったときの得（あるいは予測の確かさ）と、予測を使わないときの価値（ランダムや既定の行動で実際に取れる量、環境の平均の獲得率、あるいは予測の費用）である。いまの心は前者の大きさだけを見ていて、後者を推定していない。後者を持てば、探索が安く木が似ている世界では予測を使わない判断が、外れの損が大きい世界では予測に従う判断が、どちらも測った結果として出てくる。

**この世界に入れる候補。**
1. **二つのやり方をモジュールにして、正味の獲得率で選ぶ**（Dunlap & Stephens 2009、Constantino & Daw 2015、Lee ら 2014、Agent57、Fernández & Veloso 2006）。「見込みに従う」と「渦巻きの探索」を並べ、それぞれが、自分が選ばれていた間の正味の獲得率（食べた量 − 歩いた分を時間で割る）を移動平均で持つ。上の層は高い方を選び、ときどき劣る方も試す。要る量は二つの率だけで、予測の正しさは使わない。予測が当たっていても、探索と同じだけ取れるなら選ばれない。上の層が下の層のモジュールを当たり具合で選ぶ形なので、[10.6](#model-selection) の「層を積む口」の最初の例になる。注意: 探索で見つけた木は後で見込みを助けるが、その得は探索の率には入らないので、上の層は探索を低く見がちになる（Eliassen ら 2007 の「情報への投資」）。
2. **限界値定理の閾値**（Charnov 1976、Bracis ら 2015、Constantino & Daw 2015）。環境の平均の獲得率 ρ を一つ持ち、「最良の木の見込み ÷ 着くまでの時間」が ρ を下回れば探索に出る。`exp(−最良/η)` の η を ρ に置き換える最小の変更である。資源が密な世界では ρ が上がり、探索が選ばれやすくなる。
3. **情報の費用を入れた softmax**（Ortega & Braun 2013、Matějka & McKay 2015）。`π(a) ∝ π0(a) exp(β U(a))` で、a は知っている木と探索、U は正味の見込み、π0 は渦巻きの探索を含む事前の方策。効用の差が費用 1/β に比べて小さいと、π0、つまりほぼランダムに戻る。1 の選び方の形にもなる。
4. **不確かさから出す情報の価値**（Keramati ら 2011、Pezzulo ら 2013、Gershman 2018）。不確かさの割り当てが持つ見込みの分散から、予測を使う価値を出し、平均の獲得率 × かかる時間と比べる。あるいは、見込みを事後の分布から引き、知らない木の腕（出会う率 × 実の事前の分布 − 渦巻きの費用）と並べて最大を選ぶ。知っている選択肢をよく調べる価値と、知らない木を見つける価値は分けて見積もる必要がある。
5. **体の状態と残りの時間**（Eliassen ら 2007、Wilson ら 2014、Katz & Naug 2015、エネルギー収支則）。余命や季節の残りが短いほど探索を減らす。空腹で探索が増えるか減るかは理論で逆になるので、1〜4 の上に重ね、世界で確かめる。

**進め方（ユーザーの順序に沿う）。** 第一に、1〜3 のどれかで、予測と探索が切り替わる心を作る。第二に、いまの世界（歩く費用が体の費用の 3 割）で、それがランダムとほぼ同じ成績になるかを確かめる。Kool ら 2016 の測り方にならい、混ぜる割合を固定して振った成績の曲線も描き、切り替わる心がその曲線の高いところに来るかを見る。第三に、札 walkCostPerMeter を上げ、予測が勝つ側へ移るか、そのとき切り替わる心がつまみ無しで予測に寄るかを見る。Bracis ら 2015 と Boyer & Walsh 2010 によれば、資源の配り方（まばらでまとまった木、短い実りの期間）でも同じ移り変わりが出るはずである。

**留保。** 式まで本文で確かめたのは、Boyer & Walsh、Dunlap & Stephens、Bracis ら、Daw ら 2005、Keramati ら（言葉の説明による）、Pezzulo ら（復元）、Wilson ら、Gershman 2018、Cohen ら、Niv ら、Constantino & Daw、Shenhav ら、Ortega & Braun、Matějka & McKay（ワーキングペーパー）、Schaul ら、Agent57、Dromnelle ら、Vergassola らで、ほかは要旨・二次情報による。人の空腹を操作して探索の仕方を測った研究は、今回は見つからなかった（無いとは言えない）。MOSAIC の責任が予測の尤度から出るのに対し、候補 1 の選び方は正味の利益で選ぶ。予測が正しくても役に立たない場合を扱うには、上の層の当たり具合を「予測の当たり」ではなく「正味の利益の見込みの当たり」で測ることになる。これは HMOSAIC の上の層が何を予測するモデルなのか（下の層の行動の結果を予測する）という設計の問いでもある。

<a id="recognition-memory"></a>
### 10.9 状況の認識、記憶の形成、モデルの選択は一つのモジュールか

**問い（2026-10-28、ユーザー）。** 予測と実際の比べ方を考えると、記憶の形成の仕方が、システムを単純にするうえで重要になる。いまの状況の認識、記憶の形成、モデルの選択は、同じ一つのモジュールで行われる必要があるのではないか。そうでないと、三つが別の系統になり、二つを一致させるために系統が増えたり、不一致が起きたりする。動物がどうしているかを参考にするため、先に記憶と認識の関係を調べ、それから今の設計と実装を考える。

**確認の範囲。** 脳と認知、動物の行動、計算の仕組みの三つに分けて Web で調べた。「本文」は本文の該当箇所を読んだもの、「要旨」は要旨と書誌まで、「二次」は他の文献や解説を経たものである。本文で式まで確かめたのは、Gershman ら 2014・2017、COIN（bioRxiv 版の本文と方法の一部）、Sanders ら 2020、Howard & Kahana 2002、Baddeley ら 2012、Hoinville & Wehner 2018、Janmaat ら 2013 で、ほかは要旨か二次情報による。

#### 一つの計算にまとめているもの

| 出典 | 何が一つになっているか | 見立てとの関係 |
|---|---|---|
| Heald, Lengyel & Wolpert 2021, COIN, Nature 600:489（[bioRxiv](https://www.biorxiv.org/content/10.1101/2020.11.23.394320)） | 文脈は粘着する遷移で移り、文脈ごとに線形ガウスの状態を持つ。推論は粒子による逐次の推定で、文脈ごとの状態はカルマンで直す。同じ文脈の推定が三つの役を持つ。新しい文脈の確率が高ければ記憶を作り、観察の前の予測の確率で各文脈の状態を混ぜて表出し、観察の後の責任に比べて各文脈を直す。急な変化への適応の遅さは、記憶の直る遅さでなく、文脈の確率の動く遅さから来るとする（本文） | 最も直接に支える。「記憶の作成・更新・表出は一つの計算（文脈の推論）で決まる」と明言する。同じ信念を、観察の前と後の二つの時点で使い分ける |
| Gershman, Blei & Niv 2010, Psychol Rev 117:197、Gershman, Monfils, Norman & Niv 2017, eLife 6:e23763（[本文](https://elifesciences.org/articles/23763)）、Gershman, Radulescu, Norman & Niv 2014, PLoS Comput Biol 10:e1003939（[PMC4222636](https://pmc.ncbi.nlm.nih.gov/articles/PMC4222636)） | 観察を、数に上限の無い潜在の原因に割り当てる。事前は時間の核を付けた中華料理店過程で、新しい原因の重みは α。事後 q_k ∝ 尤度 × 事前で、原因ごとの重みを q_k で重みづけた差分則で直す（原因が一つなら Rescorla–Wagner）。予測誤差は、学習を動かす役と、「新しい原因が始まった」という区切りの合図の二つを持つ。大きな誤差が続けば新しい記憶を作り、小さければ今の記憶を直す。2014 の DP-KF は、記憶ごとにカルマンの状態を持ち、使われていない記憶ほど分散が大きくなって大きな誤差を許す（本文・要旨） | 強く支える。「どの記憶を直すか」を、状況の推定そのものが決める。DP-KF は、今の不確かさの割り当てに、新しく作ることと粘着を足した形 |
| Sanders, Wilson & Gershman 2020, eLife 9:e51140（[本文](https://elifesciences.org/articles/51140)） | 海馬のリマッピングを隠れ状態の推論とみる。各地図は対応する状態の事後に比例して働き、新しい状態と推定されると新しい地図ができる（本文） | 支える。表出と学習が同じ事後を使うかは、こちらの読み |
| Collins & Frank 2013, Psychol Rev 120:190 | 文脈を方策の組の群に中華料理店過程で割り当て、同じ割り当てが方策の選択・新設・再利用を決める（要旨） | 方策（心）の側でも同じ形になる例 |
| Zacks ら 2007, Psychol Bull 133:273、Franklin ら 2020, Psychol Rev 127:327、Baldassano ら 2017, Neuron 95:709 | 知覚は次を予測し続け、予測が外れた所で事象の境界が知覚され、事象のモデルが入れ替わる。境界が記憶の区切りでもある（要旨） | 支える。境界（認識）が、記憶の区切りとモデルの切り替えを同時に決める |
| Haruno, Wolpert & Kawato 2001（10.1 の表）、Doya ら 2002, MMRL, Neural Comput 14:1347、Haruno ら 2003, HMOSAIC | 予測誤差から出す一つの責任が、制御の混合、予測器と制御器の学習の重み、手がかりからの責任の事前（文脈の認識）を兼ねる。MMRL は行動の価値の学習まで同じ責任で門をかける。HMOSAIC では、上の層が下の層の責任を入力にとり、下の層の事前を返す（10.1 で本文、ほかは要旨・二次） | 支える。モデルの数は固定で、新しく作ることは無い |
| Carpenter & Grossberg 1987（ART）、Anderson 1991、Sanborn, Griffiths & Navarro 2010, Psychol Rev 117:1144 | 入力に最も合う範疇を選び（認識）、警戒の基準を満たせばその範疇だけを直し（記憶）、どれも満たさなければ作る。合理的な範疇化では、事例ごとに既存の群と新しい群の事後を出し、割り当てと更新を一歩で行う。粒子一つの近似が人の推論をよく表す（要旨） | 支える。決定的で再生と相性がよいが、ART は確からしさを持たない |
| Ghahramani & Hinton 2000, Neural Comput 12:831、Adams & MacKay 2007（[arXiv:0710.3742](https://arxiv.org/abs/0710.3742)）、George ら 2021, CSCG, Nat Commun 12:2392、Whittington ら 2020, TEM, Cell 183:1249、Friston ら 2016、Smith ら 2020 | 切り替え状態空間モデル、変化点の検出、観察ごとに文脈別の複製の状態を持つ HMM、構造と感覚を分けた生成モデル、能動的推論は、どれも一つの前向きの推論で「いまどの文脈か」と次の予測を兼ね、同じ推論の重みで学ぶ。TEM は構造の知識を環境をまたいで保ち、感覚との結びつきだけを作り直す（要旨・一部本文） | 支える。階層と、新しい環境への持ち出しに向く形 |

#### 同じ回路が、認識と記憶を切り替えて行う証拠

| 出典 | 確認したこと | 見立てとの関係 |
|---|---|---|
| Lisman & Grace 2005, Neuron 46:703、Kumaran & Maguire 2007, J Neurosci 27:8517 | 海馬が「まだ蓄えていない」ことを検出すると、ドーパミンを経て海馬の書き込みが強まる。海馬は予測が感覚に裏切られたときに最も強く働く（要旨） | 照合の結果が、そのまま書き込みの強さになる |
| Hasselmo 2006, Curr Opin Neurobiol 16:710、Yassa & Stark 2011, Trends Neurosci 34:515、Duncan, Sadanand & Davachi 2012, Science 337:485 | アセチルコリンが、外の入力を強め想起を抑える符号化のモードと、その逆の想起のモードを切り替える。似た入力に対して、分ける（新しく作る）か補う（今のものを使う）かは、一つの回路の二つの振る舞い（要旨） | 回路は一つで、時間で役を分ける |
| Cai ら 2016, Nature 534:115 | 1 日以内に経験した二つの文脈は、同じ細胞の集団に書かれて恐怖が移る。1 週間あくと分かれる（要旨） | 「どの記憶に書くか」を時間の近さで決める。中華料理店過程の時間の核の生物の例 |
| Howard & Kahana 2002, J Math Psychol 46:269、Rubin ら 2015, eLife 4:e12247、MacDonald ら 2011, Neuron 71:737 | 文脈のベクトルは、観察した項目が呼び戻す過去の文脈で漂流し（`t_i = ρ t_{i−1} + β t_IN`）、時計を外から与えない。同じ物を再び見ると、そのときの文脈が呼び戻される。海馬の細胞の集団は日ごとに入れ替わり、出来事の時刻の印になる（本文・要旨） | 「いまがどの時期か」は、記憶の表現そのものに埋め込まれている |

#### 動物の行動

| 出典 | 確認したこと | 見立てとの関係 |
|---|---|---|
| Baddeley, Graham, Husbands & Philippides 2012, PLoS Comput Biol 8:e1002336（[PMC3252273](https://pmc.ncbi.nlm.nih.gov/articles/PMC3252273)）、Ardin ら 2016, PLoS Comput Biol 12:e1004683、Le Möel & Wystrach 2020, PLoS Comput Biol 16:e1007631 | アリは体を回して景色を走査し、最もなじみのある向きへ進む。なじみは記憶した景色との差の小ささ。著者は「いつ・どの景色を覚えるかを決める必要がない」と書く。経路積分は、覚える経路を作る足場にだけ使う。この形は、キノコ体の一つの回路で実現できる。引き寄せる記憶と遠ざける記憶の差を取ると、それがそのまま向きの誤差で舵取りの信号になる（本文・要旨） | 支える。認識・記憶の呼び出し・行動の選択が、なじみという一つの量 |
| Aso ら 2014, eLife 3:e04577、Wystrach ら 2020, Curr Biol 30:1927 | キノコ体では、約 2000 の細胞が状況を表し、出力の細胞は 15 の区画に分かれて行動の価値を出し、ドーパミンの細胞が区画ごとに教える。学習はその間のシナプスで起きる。見えない落とし穴に落ちると、数秒前に見た景色にさかのぼって嫌悪が結びつき、次はその景色を見ただけで避ける（要旨） | 一つの回路の中に、互いに競う小さなモジュールが並ぶ。記憶ができる瞬間と、次の行動の切り替えが同じ記憶でつながる |
| Hoinville & Wehner 2018, PNAS 115:2824（[PMC5856556](https://pmc.ncbi.nlm.nih.gov/articles/PMC5856556)）、Wystrach, Mangan & Webb 2015, Proc R Soc B 282:20151484、Sun, Yue & Mangan 2020, eLife 9:e54026、Kohler & Wehner 2005, Neurobiol Learn Mem 83:1 | 経路積分と景色の誘導は別々に動き、どちらも「向き + 確からしさ（ベクトルの長さ）」を出し、その和で進む向きが決まる。矛盾が大きければ確からしい方へ切り替わる。裁定役は無く、動機がいまの目標に関わる記憶だけを働かせる。アリは確からしさを計算せず、ベクトルの長さで代える。見慣れた場所では景色が、見慣れない場所では経路積分が勝つ。著者は中央の認知地図を退ける（本文・要旨） | 条件付き。別の系統があっても、出力の形が「価値 + 確からしさ」で揃っていれば、一致させる系統は要らない。二つの確からしさの尺度の揃え方は未解決と著者が書く |
| Packard & McGaugh 1996, Neurobiol Learn Mem 65:65、Poldrack ら 2001, Nature 414:546、Doeller, King & Burgess 2008, PNAS 105:5915、Squire 2004 | 場所の学習（海馬）と反応の学習（尾状核）は並んで作られ、訓練が進むと表に出る方が移る。片方を止めるともう片方が出る。二つの系は内容を合わせず、競って片方に制御を寄せる（要旨） | 反する側。ただし不一致は「どちらが制御を握るか」の移り変わりとして出るだけで、合わせる系統は無い |
| Collett & Kelber 1988, J Comp Physiol A 163:145、Harris ら 2005, Nature 438:302、Bisch-Knaden & Wehner 2003, J Comp Physiol A 189:181 | ミツバチは、小屋の中の目印以外の手がかり（遠くの景色など）で、どちらの小屋の記憶を使うかを選ぶ。餌を食べたか（満腹か）で、餌場へ向かう景色と巣へ向かう景色のどちらを呼び出すかが決まる。アリは帰り道でだけ、餌場の近くの目印に巣への向きを結びつける（要旨） | 上の階層の文脈や体の状態が、下の階層のモデルを選ぶ。記憶を作るかどうか自体が状況で決まる |
| Janmaat, Ban & Boesch 2013, Anim Cogn 16:851（[PDF](https://www.eva.mpg.de/documents/Springer/Janmaat_Tai-chimpanzees_AnimCog_2013_1749354.pdf)）、Janmaat ら 2012, Anim Cogn 15:83、Janmaat, Byrne & Zuberbühler 2006（9 節） | チンパンジーは、最初の実を味わった後に、同じ種類の木を調べる頻度がはっきり上がった。頻度を最もよく説明したのは、種類ごとの実りの同期の度合い。マンガベイは、同じ種類の木の中で実っている割合が高いと、まだ確かめていない同じ種類の木をよく調べた（局所に限る）（本文・要旨） | 強く支える。「最初の実」という一つの観察で、季節の状態の更新、種類ごとの見込みの更新、調べる行動の切り替えが同時に起きる。季節は暦でなく観察から推定される |
| Pahl ら 2007, J Exp Biol 210:3559、Clayton & Dickinson 1998, Nature 395:272、Bouton 2004, Learn Mem 11:485 | ミツバチは時刻・場所・模様を結びつけ、一つを取り除いても残りから思い出す。一日の時刻は体内の時計による（二次）。カケスは隠してからの経過時間で、虫を掘るか避けるかを決める。消去は元の記憶を消さず、文脈に依る新しい学習を足すので、文脈が変わると元の反応が戻る（要旨） | 一日の時刻は体内の時計（外から与える暦に近い）、季節は観察から。誤差で一つのモデルを上書きせず、別の状況として新しい記憶を作る |

#### こちらの整理

**見立ては、一つの記憶の系統の内側について強く支えられる。** 先例はどれも、潜在の文脈（いまどの原因・どのモデルか）について一つの信念を持ち、同じ信念を三つに使う。いまどの文脈か（認識）、どれだけ直し、いつ新しく作るか（記憶の形成）、どの予測で行動するか（選択）である。COIN はこれを明言する。ただし、一つにするとは数を一つにすることではなく、一つの信念を「予測 → 観察 → 更新」の決まった順で回すことである。観察の前の予測の確率は表出と行動に、観察の後の責任は更新に使う。

**別の系統を残すときも、合わせる系統は要らない。** 動物は、経路積分と景色、場所と反応のように別の系統を並べて持つ。それでも一致させる系統を持たず、各系統が「価値 + 確からしさ」の同じ形を出し、確からしさで足し合わせるか、確からしい方に制御を渡す。別の系統を残す理由は、時間の尺度の違い（速い事例の記憶と遅い構造の学習）、計算の費用の違い（計画と習慣）、手がかりの種類の違いで、知覚の符号化は記憶の前の段に別にある。

**今の設計との突き合わせ。** 今の巡回者は、知覚（感覚 sight）、記憶の規則（models）、心（ModularMind）の三つに分かれる。知覚が別にあることは先例と合う。問題は残りの二つの間にある。
- **いまがどの時期かを、認識していない。** 時期の区間は暦（`binOf`）で外から与えている。記憶の規則と心の見込み（`predict`）が、それぞれ暦を計算し直している。
- **モデルの選択を、二か所で計算している。** どのモデルで当てるか（`combine`）は心が見込みを読むたびに、どのモデルが誤差を引き受けるか（`assign`）は記憶の規則が着いたときに、それぞれ源ごとの外し具合から計算する。同じ札と同じ関数を使うので今は一致するが、一致は作りで保っているだけで、一つの信念として心象に置かれていない。
- **行動の選択は、どちらとも別である。** 規則は優先の順で選び、見込みの確からしさを読まない。[10.8](#explore-or-predict) で考えた「やり方ごとの帳簿」を足すと、四つ目の系統になる。ユーザーが懸念した形そのものである。

**設計の案（未実装）。** 記憶の規則を「認識の一歩」にする。観測者ごとに一刻みに一度、決まった順で次を行う。
1. 予測: 前の刻みの信念（文脈ごとの重み）から、粘着する遷移でいまの事前を出す。
2. 観察: その刻みの知覚（着いた木の実の数、見えた木）を読む。
3. 認識: 事前 × 各文脈での観察の尤度から、事後（責任）を出す。
4. 記憶の形成: 各文脈のモデルを事後で重みづけて直す。どの文脈でも説明できなければ新しく作る。
5. 表出: 次の刻みの予測の確率と、それで混ぜた見込みと確からしさを、心象の一項目に書く。

心は、その項目の見込みと確からしさを読むだけで、暦も責任も計算し直さない。今の割り当ての部品（協調・責任・勝者一つ・作る・不確かさ）は、事後をどう近似するかの違いとして残る（協調は文脈が一つ、責任は柔らかい事後、勝者一つと事象の区切りは硬い事後、作るは警戒の基準での新設、不確かさは DP-KF の形）。探索との関係は動物の形に倣う。探索の系統は、知らない木の見込み（新しい源の事前の予測。見つけた木の初めの観察で学ぶ）を価値として出し、記憶の系統は知っている木の見込みを出す。確からしさで比べれば、知っている木のなじみが低いうちは自然に探索が勝つ（Kohler & Wehner 2005）。やり方ごとの帳簿は要らず、比べる量は同じモジュールから出る。食べる・住む・家へ運ぶは、どの記憶を働かせるかを決める動機として残す（Harris ら 2005）。

**進める順の案。**
1. 振る舞いを変えずに一つのモジュールへ移す。観測者ごとに一度呼ばれる記憶の口を足し、信念の項目を心象に置き、文脈を暦の区間と確実に一致させる（信念は暦の区間に 1）。心は暦を読まず、信念の項目だけを読む。移す前と記録・心象が同一であることをテストで確かめる（第43回と同じ確かめ方）。
2. 暦を外す。文脈を一年の位相として観察から推定する（周回する位相の隠れマルコフモデル。区間の表はそのまま位相ごとの値になる）。暦を与える場合と比べる。立ち上がりは遅くなるので、自然にある手がかり（例えば日の長さ）を世界に置くかを、自然の類比から決める。
3. 知らない木の見込みを同じモジュールから出し、心が知っている木と確からしさで比べる。いまの世界でランダムとほぼ同じになるかを確かめ、それから歩く費用を上げる（[10.8](#explore-or-predict) の進め方）。
4. 新しい文脈を作る口（DP-KF・COIN の形）と、上の層（下の層の責任を観察として受ける HMOSAIC の形）。

**留保。** COIN の方法の節の式、能動的推論の更新式、ART の式、HTM の仕組みは本文で確かめていない。動物の「季節を観察から推定する」証拠は霊長類の数例で、Trapanese ら 2019（Biol Rev 94:483）は、霊長類が「いつ」をどう組み込むかはまだほとんど分かっていないとまとめている。一日の時刻を体内の時計で知るという点は、ミツバチについて二次情報でしか確かめていない。刻印づけは調べていない。

**採用（2026-10-28）。** ユーザーの指示で、この結論を設計の中核に置いた（DESIGN の[認識の一歩](DESIGN.md#one-belief)と、細部へ降りる前の条件 16）。上の順の 1 から実装する。

<a id="new-things"></a>
### 10.10 新しい事物に自分で対処する仕組み――物の層の効き目の表と、メタの層の認識

現在は、この試作を比較の出発点として、観測と行為から物の区別を学ぶ条件を調べている。[現在の研究の問い](#learned-categories-question)

**問い（2026-10-30、ユーザー）。** 採取以外の次の段を設計・実装するときなど、新しい事物に自律的に対応できるようにするには、どういう設計・仕組みが要るか。検討と実験をしてよい。今の実装には、いつでも戻れるようにする。途中でユーザーの見立てが加わった。「新しい事物に自律的に対応するには、メタ的な認識の仕組みが要りそう」。

**作業の置き場。** 調査と試作は枝 `study/new-things` で行い、2026-11-04 にユーザーの指示で main に入れた。調査を始める前の状態には札 `before-new-things-study`（`0209dcc`）を付けてある。試作は `packages/skeleton/affordance.ts`（記憶の規則と心）と `packages/skeleton/novel.ts`（実験の世界）、比べる道具は `npm run novel`、検査は `tests/novel.test.ts` である。

**確認の範囲。** 四つの方向で調べた。
- 動物の行動: 新しい物・食べ物にどう対処するか。
- 計算の仕組み: スキーマ、アフォーダンス、価値の逆算、探索、階層の縮約。
- ゲームと人工生命: 新しい物の種類を、エージェントのコードを変えずに足す仕組み。
- メタの認識: 動物のメタ認知、学び方の学習、上の仮説、記憶のスキーマ、変化点。

「本文」「要旨」「二次」の区別は 10.9 と同じである。式まで本文で確かめたのは、Holmes & Isbell 2005、Kemp, Perfors & Tenenbaum 2007、Moore & Atkeson 1993、Collins & Frank 2013 の付録、Forbus & Wright 2001、Grand, Cliff & Malhotra 1997、Kenward ら 2006 などに限る。

#### 結論

1. **物の層は「行為 × 知覚した種類ごとの効き目の表」で足りる。** 自分の行為の結果（胃・持ち物の増減）を数え、どの近くの物・手に持った物があると効くかを、ある時と無い時の成功の割合の差で見分ける。行為をさかのぼって、手に持つ物の価値（食べ物になる物の価値）を出す。試作では、これだけで教えられていない加工（穀物を炉で粥にする）を見つけ、手書きの心が死ぬ世界で 30 日生きた。
2. **物の層だけでは、同じ無駄な試しを繰り返す。** 文脈の組み合わせはいくらでも新しくなるので、「この組み合わせではまだ試していない」が尽きない。ほかにも、迷信（たまたま居合わせた物を成功の条件と取り違える）、迷い（二つの行き先の間で向きを替え続ける）、見た目への過信が出た。動物にも同じ失敗がある。
3. **ユーザーの見立ては実験でも支持された。** 行為ごとに次の四つを、種類をまたいで学ぶ（学び方を学ぶ）と、無駄な試しが減り、別の種類への移し替えで迷信も避けた。
   - 文脈が効くか。
   - 効くなら、どの文脈か。
   - 何刻み試せば「効かない」と分かるか。
   - 一つの種類の中で結果が揃っているか。

   移し替えの源ごとの効き方は次のとおりだった。
   - 見た目だけからの移し替え: ほとんど効かなかった。
   - 振る舞いの似かたからの移し替え: 中くらいだった。
   - 行為の層の上の仮説: 最も効いた。
4. **メタの層は、別の系統ではなく認識の一歩の上の層として書ける。** 観察は物の層の数えだけで、出力は新しい種類の見込みの事前と、試し方（どこで、どれだけ）である。中核の[認識の一歩](DESIGN.md#one-belief)の形を崩さない。
5. **世界の側に要ることは二つある。**
   - 知覚が法則の札を写さないこと。写すのは見た目と、自分の行為の結果だけにする。いまの視界は「食べられる」「炉」などの札をそのまま写しており、学ぶべきことを知覚が渡している。
   - 事物の定義に見た目の分類（looks）を置くこと。

   さらに、種類の名を写すことは、完全な分類器を渡すことである。見分けのつかない擬態を扱うには、名ではなく見た目から種類を立てる知覚が要る。
6. **新しい扱いは一部の人が見つけ、ほかの人は写し、言葉が次の代へ渡す（[村の実験](#social-learning)。ユーザーの見立ての後半を試した）。** 外れ値のいない村は、環境が変わると全員が死んだ。外れ値が一人いれば、多くが生き残った。見て学ぶことは、技が皆の集まる所で見えるときに効き、一部しか見えないときはかえって害になった。誰を写すかを比べて選ぶと、その害が小さくなった。人が入れ替わる村では、見るだけでは技が次の代に伝わらず、種類と場所をまとめて教わると伝わった。

#### いまの作りで、新しい事物に対応できない所

| 所 | 段に固有なもの | 新しい事物が来ると |
|---|---|---|
| 知覚（`fruit.ts` の `SEEN_FIELDS`） | 写す札の名の一覧（edible、bears、stores、hearth など） | 法則の札をそのまま写すので、「食べられるか」を学ばずに知る（[P05](DESIGN.md#p05) の「届かない真実を判断に渡さない」に近い漏れ）。新しい札は写らず、写すには感覚を書き換える |
| 心（`ForagerMind`、`patrolRules`） | 札の名と、行為の順の規則 | 新しい事物ごとに心の規則を書く |
| 知識（`grain.ts` の `farmerDef`） | 「穀物は炉で粥になる」を定義の心象で与える | 新しい加工ごとに知識を書く |
| 見込みのモデルの組（`season.ts` の `forageModelSet`） | 源は「実をつける札を持つ物」、観察は付いている数 | 源と観察の選び方が採取の段に固有 |

世界の側（定義・札・法則）は、置くだけで動く形がすでにできている（[DESIGN](DESIGN.md#purpose)）。足りないのは心と記憶の側の汎用さである。

#### 先例が示すこと

**動物（新しい物・食べ物への対処）。**

| 出典 | 仕組み | 設計への含意 |
|---|---|---|
| Provenza 1995, J Range Manage 48:2（要旨）、Sclafani & Ackroff 2012, Am J Physiol 302:R1119（要旨） | 味は価値を教えない。食べた後の体の変化（満腹、不調）と見た目・味が結びついて、好き嫌いができる | 心は「食べられる」の札を読まず、食べた後の体の変化から種類ごとの価値を学ぶ |
| Revusky & Bedarf 1967, Science 155:219、Kalat & Rozin 1973, JCPP 83:198、Burritt & Provenza 1989, J Anim Sci 67:1732、Provenza ら 1993、Zimmerman ら 2025, Nature 642:700（いずれも要旨） | 遅れて来る結果は、直前に食べた物のうち新しい物と、結果が始まった時に食べていた物に割り当てる。何も起きなかった物は安全と学ぶ。既知の物に毒を入れても、避けるのは新しい物の方（誤った割り当て） | 遅れる結果には、新しさで重みづけた「食べた物の痕跡」が要る（試作は未実装） |
| Shepard 1987, Science 237:1317、Herrnstein ら 1976、Kemp ら 2007, Dev Sci 10:307（本文）、Launchbaugh & Provenza 1993, Oikos 66:501 | 汎化は見た目の距離で指数的に減る。新しい物は近い種類の見込みから始め、自分の経験で個別になる。上の仮説（「この分類の中では揃っている」）も経験で学ぶ。味と匂いが似れば擬態は成り立つ | 新しい種類の事前は、似た種類の混合と上の仮説から。完全な擬態は動物も見分けられない |
| Greenberg 2003、Mettke-Hofmann ら 2002, Ethology 108:249、ManyBirds 2025, PLoS Biol 23:e3003394（要旨） | 新しい物に近づく傾向と避ける傾向は独立で、強さは食性・生息地・年齢で違う。若い個体ほど探る | 知る価値（近づく）と害の見込み（避ける）は別の値で、個性の値にする |
| Glickman & Sroges 1966, Behaviour 26:151、Kenward ら 2006（本文）, 2011、Auersperg ら 2011, 2015（要旨） | 種に固有の探る行為（かむ、握る、つつく、差し込む）を新しい物に試し、何も起きなければ数回で飽きる。物を組み合わせる動作への動機の偏りが、道具の学習の前提になる | 運動の型は生まれつきの手持ちとし、学ぶのは「どの見た目にどの行為が効くか」。組み合わせ（手に持った物 × 近くの物）を試す偏りが、加工の発見を決める |
| Egger & Miller 1962、Taylor ら 2007, 2010、Wimpenny ら 2009、Inoue-Nakamura & Matsuzawa 1997、Koops ら 2022（要旨）、Tennie & Call 2023 | 食べ物を確実に予告する物は、それ自体に価値が付く（冗長な予告には付かない）。野生では多段の加工を自分で発明するのはまれで遅く、社会の足場に頼る。最後の物が食べ物だと知らなければ、前の段を扱う動機が無い | 手に持つ物の価値は、学んだ変化の連鎖からさかのぼる。長い連鎖が遅いのは動物も同じ |
| Galef ら 1988, Physiol Behav 42:119（要旨）、Laland 2004, Learn Behav 32:4、Aplin ら 2015, Nature 518:538 | 他者が食べた匂いは、その食べ物を好ませ、遅れた不調の割り当てからも守る。不確かなときに写す | 社会の学習は、新しい仕組みを足さず「他者の行為と結果の知覚」を入力に足すだけで入る（後の段） |

**計算の仕組み。**

| 出典 | 仕組み | 設計への含意 |
|---|---|---|
| Drescher 1991（未読、Chaput 2004 と Holmes & Isbell 2005 の本文経由） | 型（文脈 → 行為 → 結果）。行為ごとの空の型から始め、結果の項目と、成功を左右する文脈の項目を、ある時と無い時の割合の比で足していく（marginal attribution）。説明できない型には隠れた項目を作る | 試作の物の層はこの最も単純な形。原典の方式は型が指数的に増える（Chaput の診断）ので、候補を組の相手（手に持つ物・手の届く物）と身体に限る |
| Şahin ら 2007、Montesano ら 2008、Ugur & Piater 2015（本文）、Krüger ら 2011（本文） | アフォーダンスを（効果,（物, 行為））で表す。物の類を「行為の手持ちに対する効果の類の組」で定義すると、何ができるかで物がまとまる | 種類ごとの効き目の組が、与えられない分類（食べ物、加工して食べる物、道具、場所）として現れる |
| Sutton ら 2011, Horde（本文）、Modayil ら 2014 | 多数の予測（一般価値関数）を並べて学び、ある予測の答えを別の予測の終わりの報酬に使う（二次の強化の形） | 効き目の表の一行は「この相手にこの行為を続けたら」を問う予測 |
| Moore & Atkeson 1993（本文）、Sutton & Barto 2018 §8 | 学んだ変化のモデルの上で価値をさかのぼる。楽観の探索は、モデルを使う逆算と組まないと、連鎖の前の段に価値が付かないまま止まる | 手に持つ物の価値は、学んだ連鎖（穀物 → 粥 → 胃）から逆算する。試作もそうした |
| Brafman & Tennenholtz 2002, R-max、Kolter & Ng 2009, BEB（本文） | 試していない組に、試した数と事前の数で減る上乗せを付ける。事前の数を類から借りると、揃った類ではほとんど探らない | 知る価値は、類の上の仮説で小さくなる |
| Gelman 2006（本文）、階層の縮約 | 種類の見込みは、親の見込みへ、子どうしの散らばりの分だけ縮める | いまのカルマン型の割り当ては、子の散らばりを学んでいない（事前分散が固定）。親から借りる分散は「親の不確かさ + 子の散らばり」にする |

**ゲームと人工生命。**

| 出典 | 仕組み | 設計への含意 |
|---|---|---|
| Forbus & Wright 2001（本文。The Sims の物の作り方）、FreeSO の再実装、Hopkins の発言 | 物が行為と「どの欲求をどれだけ満たすか」の広告を持ち、人は欲求の曲線で重みづけて、距離で割り、上位から選ぶ。広告と実際の効果は別に書かれ、人はその差を知る手段を持たない。資料の練習問題は、使う前と後の値を記録して広告を直すことを提案している | 選択肢の形と読み方は優れている。原則に反するのは物が書くことだけなので、**同じ形の選択肢を、各人の記憶が自分の結果から書く（自分宛ての広告）** |
| Grand, Cliff & Malhotra 1997, Creatures（本文）、Creatures Wiki | 生き物は物の分類だけを見る。物は使ったときに刺激を出し、どの化学物質が動くかは生き物の側が決める。どの分類にどの動詞を向けるとどの欲求が減るかを、強化で学ぶ。報酬が出すぎて何でも報われると、何も学ばない（OHSS） | 原則を満たした最も近い先例。結果の信号は実際の身体の変化だけにする |
| Evans 2002, Black & White（二次） | 物の属性の上の判断木で、何を食べるとよいかを学ぶ。手で食べさせると何でも食べ、岩に撃つ練習で岩に撃つ（迷信） | 文脈の割り当ては、ある時と無い時の対比で決める |
| Orkin 2006, GOAP（本文）、RimWorld の逆コンパイル、UE5 Smart Objects | 行為の前提と効果、Def の食べ物の値、物の登録簿は、作者が書いた真実を読む | 前提と効果を学んだ型に置き換えれば、GOAP の連鎖の計画は使える（前提と効果を学ぶ GOAP） |

**メタの認識。**

| 出典 | 仕組み | 設計への含意 |
|---|---|---|
| Hampton 2001, PNAS 98:5359（本文）、Foote & Crystal 2007（本文）、Kornell ら 2007、Call & Carpenter 2001（本文）、Le Pelley 2012 | 難しい試行を降り、確かでないときに覗いて確かめる。初めての種類の試行でもすぐに出る。連合だけでも真似できる場合がある | メタの働きは「初めての相手に出る確からしさ」。確からしさは種類ごとに覚えた値ではなく、信念（観察の数、ばらつき、類の不確かさ）から計算して書く |
| Harlow 1949（二次）、Wang ら 2018 | 同じ型の問題を多く解くと、第 2 試行から正しくなる（学び方を学ぶ） | 測る指標: 同じ類の新しい種類での、少ない試しの後の成績 |
| Kemp, Perfors & Tenenbaum 2007（本文） | 袋の中の色が揃っている（α が小さい）と学べば、新しい袋から一つ見るだけで中身が分かる | 「食べられるか」は種類の中で揃うので、少しの試しで種類の値を決めてよい（試作の meta 3 の「決着」） |
| Collins & Koechlin 2012, PROBE（本文）、Collins & Frank 2013（付録）、Yu & Dayan 2005（本文）、Nassar ら 2010（本文） | どれも信頼できないとき、手がかりで重みづけた混合として試しの型を作り、当たれば確定する。どの学び方の構造が当てはまるかも、同じ尤度の掛け算で直る隠れた変数にできる。予期した不確かさと予期しない不確かさの比で、直すか作るかを決める | 新しい種類・新しい類を作る判断と、学習率は、同じ一つの比で決める |
| van Kesteren ら 2012, TINS（本文）、McClelland 2013（本文）、Tse ら 2007 | スキーマに合う新しいことは速く取り込み、合わないことは別の事例として覚える。見知らぬ文脈の見知らぬ物は予測誤差が小さく、ほとんど学ばれない | 確かなのに外れた種類は例外として覚え、類に混ぜない。どの類も確かでなければ「知らない」を表出し、確かめる価値を上げる |
| Kawato & Cortese 2021, Biol Cybern 115:415（本文） | 上の層の責任は、下の層の予測誤差から出す尤度と、高次の表象からの予測の積。責任の散らばりが小さいとき、その処理についてのメタ認知が生じる | 上の層は世界を見ず、下の層の尤度だけを見る。これが別の系統にしない要 |

#### 試作と実験

**試作の作り（`affordance.ts`）。** 心と記憶のコードは、事物の札の名を一つも知らない。知っていることは次のとおりである。
- 身体: 胃、栄養と、身体の札（手の届く範囲、歩く速さ、食べる速さ、消化の速さ、食欲など）。
- 運動の型: 採る、食べる、加工する、と移動。
- 知覚: 種類の名、見た目の分類（looks）、位置、何に付いているか。

記憶の規則 affordance は、人ごとに一刻みに一度働き、次の順で動く。
1. 前の刻みに選んだ行為の結果を、行為 × 種類の型に数える。数える値は、試した刻み、何かが起きた刻み、胃の増え、得た物と失った物、近くの物・手に持った物ごとの成功の数である。
2. 上の層が、新しい種類の見込みを知っている種類から移す。移す源は三つある。
   - 見た目が同じなら初めから似ているとする。
   - 試した型の成否が、知っている種類の型と合うほど似ているとする。
   - 行為ごとの上の仮説を使う（meta 3）。
3. 手に持つ物の価値を、食べる型と加工の型からさかのぼる。
4. 知っている物ごとに、選択肢を心象に書く。選択肢は、行為・場所・胃に入る量・すぐ食べられる物の増え・加工などで食べ物になる物の増え・知る価値・着くまでの刻みからなる。

心は、選択肢を空腹・手持ち・身体の余裕で重みづけて一つ選ぶ。いまの意図を続ける選択肢は点数を 2 倍にする（迷いの止め。Blumberg & Galyean 1995）。

**世界。** どれも既存の定義・法則に、新しい種類の定義を足して置いただけで、法則も心も足していない。

| 世界 | 置いた物 | 見る点 |
|---|---|---|
| 果実 | 木一本、家 | 採る・食べるを自分で見つけるか |
| 穀物 | 実の少ない木、畑、炉（家の脇）、家 | 教えられていない加工を見つけるか |
| 炉が離れた穀物 | 同じで、炉を家から 35m 離す | 家と炉が同じ所にない場合 |
| 大麦 | 穀物と同じ法則で、名も見た目も違う物 | 穀物で学んだことを移せるか |
| 新しい木 | 見た目が木の新しい種類と、見た目が実の新しい実 | 見た目からの移し替え |
| 堅い実 | 刃物が無ければ採れない実（近く）、刃物（遠くの小屋） | 道具の必要を見つけるか |
| 似た物 | 見た目が実なのに食べられない物を付ける、見た目が木の物 | 見た目への過信 |

**確かめたこと。**
- 法則の札を写さない厳しい知覚で走らせても、五つの世界で記録が同じだった。心が札を読んでいないことの確かめである。
- 穀物を大麦に替えた世界で、何も知らない人は、種類の名を除いて同じ記録になった。心は種類の名を知らず、構造だけで動く。
- 初期状態と記録から再生すると、心象まで同じになった。

**結果（30 日、家からの距離はもとの配置）。** 「実りの無い試し」は、一度も何も起きなかった型に、その世界で使った刻みの合計である。

| 世界 | 人 | 30 日 | 大事な出来事の初め | 実りの無い試し |
|---|---|---|---|---|
| 果実 | 手書きの採取者 | 生きた | 初めて食べる 19.7 時 | ― |
| 果実 | 試作（上の層 3） | 生きた | 初めて食べる 1.2 時 | 24 |
| 穀物 | 手書きの採取者（知識なし） | 6.6 日に死んだ | 粥を作らない | ― |
| 穀物 | 知識を与えた人 | 生きた | 初めての粥 37.3 時（実が無くなってから加工する規則） | ― |
| 穀物 | 試作（上の層なし／3） | 生きた／生きた | 初めての粥 11.0／11.5 時 | 199／158 |
| 炉が離れた穀物 | 手書きの採取者 | 6.6 日に死んだ | 粥を作らない | ― |
| 炉が離れた穀物 | 知識を与えた人 | 生きた | 初めての粥 37.8 時 | ― |
| 炉が離れた穀物 | 試作（上の層なし／3） | 生きた／生きた | 初めての粥 17.0／15.2 時 | 221／190 |
| 大麦 | 試作、何も知らない（上の層なし／3） | 生きた／生きた | 初めての粥 11.0／11.5 時 | 199／158（穀物の世界と同じ記録） |
| 大麦 | 穀物で 30 日学んだ（上の層なし） | 15.4 日に死んだ | 15.2 時（粥は 2 つだけ。迷信） | 84 |
| 大麦 | 穀物で 30 日学んだ（上の層 2） | 生きた | 13.5 時 | 123 |
| 大麦 | 穀物で 30 日学んだ（上の層 3） | 生きた | 12.5 時 | 68 |
| 新しい木 | 何も知らない（上の層なし） | 生きた | 新しい実を初めて食べる 1.2 時 | 16 |
| 新しい木 | 果実で学んだ（上の層 3） | 生きた | 2.8 時 | 16 |
| 堅い実 | 何も知らない（上の層なし／3） | 生きた／生きた | 初めての堅い実 13.7／11.7 時 | 247／156 |
| 堅い実 | 果実で学んだ（上の層 3） | 生きた | 14.3 時 | 143 |
| 似た物 | 何も知らない（上の層なし） | 生きた | 初めて本物の実を食べる 8.7 時 | 152 |
| 似た物 | 果実で学んだ（上の層なし／2／3） | 生きた | 8.8／8.7／6.3 時 | 134／150／101 |

どの組でも生き残りは試作のほうが手書きの採取者より良く、教えられていない加工を自分で見つけた。上の層 3 は、上の層なしより実りの無い試しが 2〜4 割少ない。新しい木の世界は試しが安く、知識を持って行っても得が無い（10.8 の「探索が安い世界では予測の利点が小さい」と同じ）。作った粥の数は上の層なしのほうが多い（98 と 54）が、どちらも生きており、多く作ることは目的でない。

距離を変えた配置（0.7 倍、1.4 倍）の結果は、下の「配置を変えても」に記す。

**配置を変えても（家からの距離を 0.7 倍・1.4 倍）。** 実りの無い試し（もとの配置／0.7 倍／1.4 倍）と、死んだ場合を並べる。

| 比べたもの | 上の層なし | 上の層 2 | 上の層 3 |
|---|---|---|---|
| 穀物、何も知らない | 199／208／208 | ― | 158／161／141 |
| 炉が離れた穀物、何も知らない | 221／220／213 | ― | 190／185／173 |
| 大麦、穀物で学んだ | 84（死）／135／150 | 123／137／146 | 68／82／83 |
| 堅い実、何も知らない | 247／240／（1.4 倍で死） | ― | 156／159／（1.4 倍で死） |
| 似た物、果実で学んだ | 134／129／133 | 150／141／165 | 101／100／100 |

- 上の層 3 の試しは、どの配置のどの組でも最も少ない。
- 1.4 倍の配置の堅い実の世界では、どの心も死んだ。刃物の小屋が家から 84m で視界（60m）の外にあり、ほかの選択肢があるうちは探しに出ないためである（10.8 の「予測に頼るか、ランダムに探すか」の問題そのもの）。
- 大麦の世界で知識だけを持って行った人の死は、もとの配置でだけ起きた。

**試しの費用を上げると（歩く費用 5 倍・10 倍）。**

| 比べたもの | 5 倍 | 10 倍 |
|---|---|---|
| 大麦、穀物で学んだ（上の層なし／3） | 10.8 日に死／生きた | 8.3 日に死／生きた |
| 穀物・炉が離れた穀物、何も知らない | どれも生きた | どれも生きた |
| 堅い実、何も知らない | どちらも生きた | どちらも死んだ |
| 似た物、果実で学んだ（上の層なし／3） | 14.5 日に死／13.2 日に死 | 3.6 日に死／3.1 日に死 |
| 知識を与えた人（穀物） | 生きた | 生きた |

- 試しが高くつく世界では、上の層を持たずに知識を持って行くことが命取りになり、上の層 3 はそれを避けた。
- 似た物の世界では、上の層 3 のほうが少し早く死んだ。上の層がいつも良いわけではない。
- 10 倍では、何も知らずに学ぶ試作が堅い実の世界で死に、知識を与えた人は生きた。試しが高い世界では、学ぶ前に持っている見込み（生まれつきの傾向、他者からの学び）が要る。動物の調査が示した、社会の足場の必要と同じ向きである。

**実験で出た失敗と、動物・先例の対応。**

| 失敗 | 何が起きたか | 対応する先例 | 試作での手当て |
|---|---|---|---|
| 探索の中心が動く | 探索の中心を x・y の名で心象に置くと、感覚が「見えるはずなのに無い物」として消し、中心が毎刻み今の位置になって、一直線に歩き去った | ― | 心象の物でない項目には x・y の名を使わない（中核の作りの約束として残す） |
| 戻る理由が無い | 実を採り尽くした木に、また実るかを知らないので戻らなかった。何も無かった畑には二度と行かなかった | Heinrich 1995、馴化の自然な回復 | 価値のあった先は、離れていた時間に応じて確かめる価値を上げる。何も無かった先も小さく戻す |
| 無い実を見込む | また実る速さを「増えた数 ÷ 離れていた時間」の移動平均で見積もると、少しだけ離れた回の比が大きく振れ、無い実を見込んで木と家の間を往復し続けて死んだ | 10.8 のやり方ごとの率（比の和でなく和の比） | 増えた数の和 ÷ 離れていた時間の和にする |
| 前の数が残る | 世界は心象の項目を値ごとに重ねるので、もう持っていない種類の数が残り、食べた数を数え違えた | ― | 0 と書く（中核の作りの約束として残す） |
| 迷い | 二つの行き先の間で刻みごとに向きを替え、どちらにも着かずに何時間も止まった | Blumberg & Galyean 1995 の履歴効果、手書きの心の「向かっている木は替えない」 | いまの意図を続ける選択肢の点数を 2 倍にする |
| 同じ無駄な試し | 新しい場所や持ち物の組み合わせのたびに「この文脈では試していない」となり、食べられない物を食べる試しを 45〜64 回繰り返した | Drescher の方式の組み合わせの爆発（Chaput 2004）、動物は数回で飽きる | 上の層が行為ごとに「文脈が効くか」を学び、効かない行為は文脈によらず数える |
| 迷信 | 大麦を初めて粥にできた時に手に持っていた実を条件と取り違え、木の下で加工を続けて死んだ | Skinner 1948、Black & White の岩への火の玉 | 成功の割合の差を試した数で割り引く。上の層が「加工には炉」を穀物から移す |
| 学んだ無関係 | 果実だけを知る人が「採るのに文脈は効かない」と一種類から決め、刃物を持って堅い実を試さず、最初の実まで 115 時間かかった | Mackintosh 1973 の learned irrelevance | 行為の層の仮説は、二種類以上が揃ってから使う |
| 見た目への過信 | 実に似た物を、実の見込みで集め、18 時間、実を採りに行かなかった | 擬態、Burritt & Provenza 1989 | 行為の層が学んだ刻みだけ試した型は、その種類の数えだけで決める（種類の中で結果が揃う、という上の仮説） |

**実験から言えること。**
- 物の層だけで、新しい事物は扱える。教えられていない加工を見つけ、新しい木の実を食べ、刃物の必要を見つけた。試作は、手書きの心が死ぬ世界で生きた。
- 物の層だけでは、無駄な試しが多い。試しが安く世界が豊かな間は、生死には効かない。しかし試しの費用が上がれば効くはずである（10.8 の「探索の費用」と同じ構図）。
- 上の層は、無駄な試しを減らし、移し替えで迷信を避けた。どこでも効く一つの値ではなく、行為ごとの性質（文脈が効くか、どの文脈か、何刻みで分かるか、種類の中で揃うか）を学ぶことが効いた。見た目だけの移し替えは、この世界ではほとんど効かなかった。
- 上の層を持たずに知識だけを持って行くと、悪くなることがあった（大麦の世界の死。一つの配置で起きた）。知識は、どこまで当てはまるかの認識と一緒でなければ移せない。

<a id="social-learning"></a>
#### 他人から学び、他人と比べる（村の実験）

**問いの続き（2026-10-30、ユーザー）。** 上の結果のうち「生まれつきの見込みや他人から学ぶことが要る」が最も重要な発見だ、とユーザーは見た。その見立ては次のとおりである。
- 人間も、新しいことを試すのは一部である。社会も、安定して必要が無いときは変化が少なく停滞する。技術の発見や大きな環境の変化があるまで、現状維持は理に適う。
- 新しい事物の扱いは、生まれつきの個性による外れ値の人が、偶然や強い願望による試行錯誤で獲得する。
- それを共有・継承できるかは、集団の大きさや言葉に依る。人類学では、ネアンデルタール人は難しく、現生人類だけが技術を発展・継承できたとされる。

続けて、ユーザーは「他人から学ぶ、他人と比べるは重要。基本的に現状維持で、その要素を加えるということか」と問うた。答えは「そうである。作りは今の一つの見込みのまま、他人の行為と結果を別の種類の手がかりとして同じ表に足す。振る舞いは現状維持を既定にし、必要・比べた差・生まれつきの好奇心で現状を離れる」とした。

**先例。**

| 出典 | 示すこと | 設計への含意 |
|---|---|---|
| Laland & Reader 1999, Anim Behav 57:331（要旨） | グッピーでは、空腹の個体・小さい個体・雌が新しい採食法を見つけやすく、一度見つけた個体はまた見つけやすい | 新しいことを試す重みは、状況（必要）と個性の両方で決まる |
| Dingemanse ら 2004, Proc R Soc B 271:847（要旨） | シジュウカラの探索好きの度合いは遺伝し、どちらの型が生き残りやすいかは、ブナの実りに応じて年ごとに入れ替わる | 安定と変化が交互に来る世界では、外れ値の個体がいなくならない |
| 交替劇（KAKENHI 新学術領域 1201、赤澤威代表、2010〜2014 年度）の研究成果報告書（本文の成果の要約） | 新人と旧人の文化の差は、主に新しい技術を生む個体学習の能力の差による、と推定した。ただし新人の革新は入植後、新しい環境と急な気候変動への適応の中で花開いた。旧人の側では、情報と婚姻のつながりが細り、集団が分断・孤立した。新人は、身につけた技術を要素に分け、メタの水準で組み直せた | 現状を離れるきっかけは環境の変化である。伝わり方（つながり）が技術の存続を決める |
| Henrich 2004, Am Antiq 69:197（要旨）、Vaesen ら 2016, PNAS 113:E2241（要旨） | 集団が小さいと、写し損ないで技術が失われうる（タスマニア）。この模型は現実的でない条件でしか成り立たず、考古の証拠とも合わない、という反論がある | 集団の大きさの効き目は、議論が決着していない。試作で直接試せる |
| Kendal ら 2009, Behav Ecol 20:238（要旨）、Schlag 1998, J Econ Theory 78:130（要旨） | トミヨは、他の個体の採餌場の実りが自分のより良いときに、その場所へ移る。人の成果が自分より良いとき、その差に比例した確率で真似る規則が、単純な真似方の中で最も良い | 比べることは、誰をどれだけ写すかの重みになる |
| Rogers 1988（Enquist ら 2007 の要旨経由）、Enquist ら 2007, Am Anthropol 109:727（要旨） | 真似るだけの人ばかりでは、集団は平均して良くならない。まず真似て、満足できなければ自分で学ぶ人は、たいてい自分で学ぶだけの人より良い | 見て入れた見込みを、自分の経験が直せばよい。今の作りでは初めからそうなる |
| Galef ら 1988（上の動物の表）、Ward & Zahavi 1973（確かめていない）、Charnov 1976（確かめていない） | 仲間の食べた物の匂いで、その物を選ぶ。群れや塒は、上手く餌を見つけた仲間に付いて行く情報の中心になる。採餌は、得られる量から移動の費用を引いた正味の速さで選ぶ | 見て学ぶには、仲間のそばにいることが要る。点数は正味にする |

**試作に足したこと。** どれも一つの認識の一歩の中に入れ、別の系統は作っていない。新しい値はどれも人の属性で、既定値では一人の世界の振る舞いを変えない（足す前の版と、8 日の記録・心象の要約値が、七つの世界 × 上の層 0・3 で一致した）。ただし一つだけ、全員に効く直しを入れた（下の箇条の最後）。その直しで、一人の世界の表の値が四つ変わった（炉が離れた穀物の上の層 3 が 192→190、0.7 倍で 183→185、大麦へ移す上の層 2 が 0.7 倍で 130→137、1.4 倍で 142→146。上の表は直した後の値）。生死はどの組でも変わらなかった。
- **振る舞いの知覚**（`behaviour`）: 視界に入った他の人の、いましている行為（意図と相手）と、体の様子（栄養）を写す。体の様子は、本来は粗い見た目にするべきもので、栄養の値をそのまま写すのは試作の簡略である。
- **見て学ぶ**（札 `affSocial`）: 手の物まで見分けられる距離（25m）で、前の刻みも今も見えた人の、この刻みの行為と結果を、自分の型と同じ数え方で「見た数え」に数える。見込みは、自分の数えに見た数えを `affSocial` の重みで足したもの（同じ値と確からしさの形）である。胃の増えは見えないので、見た「食べた」は、自分の知る食べ物の平均の量を満たすと見込む。
- **比べる**（札 `affCompare`）: 見えた他人の栄養を均して基準にする。相手が自分より良いほど、その相手の一回を重く数える（Schlag 1998 の形）。自分が基準を下回る差は、新しいことを試す重みを上げる。
- **現状維持と必要**（札 `affRest`、`affNeed`）: 空腹でなく、どの選択肢も閾値に届かなければ休む。空腹は新しいことを試す重みを上げる。
- **付いて行く**（札 `affFollow`）: 休む所と、することが無いときの行き先を、この一時間に見えた人のうち自分より栄養の良い人のそばにする。
- **正味**（札 `affNet`）: 行き先の点数から、そこまで歩く費用を差し引く。
- 他の人とその手の物は、行き先・文脈・付いている先の見込みから外す（人から採る、人のそばを文脈と取り違える、を避ける）。表出の選択肢の上限も人の属性にした（`affOptions`。村では 16）。
- **迷信の直し**（全員に効く）: 行為の相手と同じ種類を手に持っていること（「穀物を採る」に対する「穀物を手に持つ」）を、成功を左右する文脈の候補から外した。それは成功の条件ではなく、前の成功の結果である。他人を見て学ぶと、初めの成功は見ずに、すでに手に持った後の成功ばかりを見るので、「穀物を持っていれば穀物が採れる」と学び、穀物を持たない自分には採れないと見込んで、取り入れなかった。

**村の世界**（`packages/skeleton/village.ts`）。法則は足していない。
- 家と炉、東 40m に果実の木、西 40m に畑がある。炉は家の脇か、家から 35m 離れた所に置く。
- 果実の木は初めの 10 日だけ実る（実る時期の札を使った、大きな環境の変化）。その間は一人に一日 6 個実り、現状のままで足りる。11 日目からは、畑の穀物を炉で粥にしなければ食べ物が無い。
- 皆が果実の採り方と食べ方を初めから知っている（果実の世界で一人が 10 日で学んだ型を持たせた。今までの文化に当たる）。穀物のことは誰も知らない。
- 人の個性は二通りである。外れ値は好奇心が強く（affCuriosity 0.6 前後）、休まない。保守的な人は好奇心が弱く（0.05 前後）、休む。一人ずつ 0.5〜1.5 倍の差を付ける。
- 歩く費用は人の札の 5 倍にした。

**比べた条件**（村は 4 人、30 日、個性の引き方を 3 通り変えて走らせた）。
- 村の顔ぶれ: 外れ値なし（保守的な人 4 人）、外れ値 1 人と保守的な人 3 人、外れ値 4 人。
- 学び方: 見ない、見る（affSocial 0.5）、見て比べる（加えて affCompare 1）。
- 炉の位置: 家の脇（皆が休む所で加工が見える）、家から 35m（休む所からは加工が見えない）。
- 皆に共通: 空腹が試しを生む（affNeed 1）、点数は正味、上手くいっている人に付いて行く。

**結果。** 生き残った人の数（12 人中。外れ値 1 人の村では、括弧内に保守的な人の 9 人中の数）。

| 炉 | 村の顔ぶれ | 見ない | 見る | 見て比べる |
|---|---|---|---|---|
| 家の脇 | 外れ値なし | 0 | 0 | 0 |
| 家の脇 | 外れ値 1 人 | 6（3） | 12（9） | 9（6） |
| 家の脇 | 外れ値 4 人 | 5 | 8 | 7 |
| 家から 35m | 外れ値なし | 0 | 0 | 0 |
| 家から 35m | 外れ値 1 人 | 11（8） | 7（4） | 10（7） |
| 家から 35m | 外れ値 4 人 | 10 | 11 | 10 |

死んだのは、ほとんどが果実の尽きた 11〜14 日目である（10 日目より前に死んだのは、54 回の 216 人中 2 人）。

1. **外れ値のいない村は、どの学び方でも全員が死んだ（72 人中 72 人）。** 果実の豊かな間、保守的な人は新しいことを試さない（無駄な試しは一人平均 0〜3 回）。果実が尽きても、試す価値が歩く費用に届かず、現状のまま飢えた。新しい扱いを見つける人がいなければ、見る仕組みがあっても写す相手がいない。
2. **外れ値は、果実の豊かな間に穀物と炉と粥を見つけた（外れ値 1 人の村の 18 人が、どれも 1 日目までに）。** 同じ村の保守的な人のうち、果実の豊かな間に粥を作り始めたのは 54 人中 14 人だった。粥を作った 41 人の多くは、果実が尽きた後に作り始めた。安定した時期に変えず、環境の変化の後に変える、というユーザーの見立てと同じ形が出た。
3. **炉が皆の休む所にあると、見て学ぶことで保守的な人が全員生き残った（9 人中 3 人 → 9 人）。** 見ない村では、いちばん保守的な人（3 通りとも P3）が、ほとんど何も試さずに 12 日目に死んだ（無駄な試しは 2 回）。見る村では、その人も外れ値の粥を見て写し、生き残った。
4. **炉が休む所から見えないと、見て学ぶことがかえって害になった（保守的な人の生き残り 9 人中 8 人 → 4 人）。** 加工の成功を見たのは、外れ値に付いて行った時の 1〜2 回だけだった。それでも「穀物は粥になる」は学んだので、穀物を集めた。しかし「炉が要る」は見分けられなかった。そのため歩く費用の掛からない家で加工を試し続け（一例では 3 日足らずで 234 回）、互いの失敗を見た数えにも足して、穀物を手に持ったまま飢えた。技の一部だけが伝わり、知らない者どうしが写し合った（盲人が盲人を導く）。見ない人は、空腹になってから自分の試しで炉の要ることを見分け、9 人中 8 人が生き残った。
5. **比べると、写し合いの害が小さくなった（同じ条件で 4 人 → 7 人）。** 自分より上手くいっている人の一回を重く数えるので、飢えかけた仲間の失敗に引きずられにくい。一方、炉が見える村では、比べると見るだけより悪かった（9 人 → 6 人）。比べることがいつも良いわけではない。
6. **外れ値ばかりの村は、外れ値 1 人の村より良いとは限らない。** 一人あたりの無駄な試しは、外れ値が 110〜160 回、保守的な人が 55〜170 回である。4 人の村の試しの合計は、見ない・炉が家の脇の場合、外れ値 1 人の村で約 310 回、外れ値 4 人の村で約 460 回だった。生き残りは、炉が家の脇なら外れ値 1 人の村が良く（36 人中 27 人と 20 人）、離れていれば外れ値 4 人の村が少し良かった（28 人と 31 人）。炉が家の脇の外れ値 4 人の村で、なぜ多く死ぬかはまだ調べていない。

**人が入れ替わる村**（技が次の代に残るか。`runVillageTurnover`）。上と同じ世界で、炉は家の脇、外れ値 1 人と保守的な人からなる村を置いた。果実が尽きた後の 12 日目から、いちばん古くからいる人が去り、保守的な新しい人が家の脇に来る。新しい人は果実の文化だけを持ち、穀物のことは知らない。入れ替えの間隔は 16 日 ÷ 人数で、44 日までに二回りする。伝わり方を四つ比べた。
- 見ない: 新しい人は自分の試しだけで学ぶ。
- 見る: 上と同じく、見た数えを足す。
- 見て、種類の知識を教わる: 来た時に、生きている人のうち最も栄養の良い人の自分の数えを、見た数えとして半分の重みで受け取る（言葉の代わり。何がどう効くか）。
- 見て、種類と場所を教わる: 加えて、その人が覚えている「何がどこに付いているか」（畑の穀物など）を受け取る。

新しい人のうち、来てから 6 日の間に粥を作れた人（38 日目までに来た人。個性の引き方 2 通り）。

| 伝わり方 | 2 人の村 | 4 人の村 | 8 人の村 |
|---|---|---|---|
| 見ない | 8 人中 8 | 14 人中 10 | 28 人中 14 |
| 見る | 8 人中 0 | 14 人中 2 | 28 人中 3 |
| 見て、種類の知識を教わる | 8 人中 4 | 14 人中 14 | 28 人中 28 |
| 見て、種類と場所を教わる | 8 人中 8 | 14 人中 13 | 28 人中 26 |

粥を作れなかった新しい人は、どれも来てから 1.4〜2.5 日（中ほど 1.6 日）で飢えた。新しい人は栄養 6 で来るので、学ぶ猶予は 2 日ほどしかない。

1. **見るだけでは、技は次の代に伝わらなかった。** 最初の住人は見て写して生き残り（見ない村では 4 人の村で 8 人中 4 人、8 人の村で 16 人中 12 人が飢えたのに、見る村では 0 人）、粥を作り続けた。しかし後から来た人は、上手くいっている年長者のそばにいながら飢えた。年長者に付いて行くので自分では探さず、見ても穀物の源（家から見えない畑）が分からなかった。最初の住人が去ると、技も村から消えた。他人の働きに頼れる者がその技を学ばないことは、鳩でも報告されている（Giraldeau & Lefebvre 1987, Anim Behav 35:387、題名と二次）。最初の住人は、果実の豊かな 10 日の間、急がずに見ていられた。後から来た人は食べ物の無い時に来て、すぐに学ばねばならなかった。
2. **見ない新しい人は、自分の試しで見つけることが多かった。** ただし 8 人の村では、一つの引き方で全員が飢え、もう一つで全員が見つけた。ばらつきが大きく、人数の効き目とは言えない。
3. **種類の知識を教わると、4 人・8 人の村では全員が 1 日ほどで粥を作り始め、技が二回りの入れ替えを越えて残った。** 2 人の村では半分だった。教え手は生きている人のうち最も上手くいっている人なので、人数が多いほど良い手本が見つかるためと考えられる（2 人の村で失敗した引き方では、教え手の数えでは足りなかった。下の 4）。最も上手な人を写すときに集団の大きさが効く、という Henrich 2004 の模型と同じ形である。
4. **場所も教わると、2 人の村でも全員が粥を作れた。** 種類の知識が伝わっても、源がどこにあるかが分からなければ取りに行けない。言葉が運ぶのは「何がどう効くか」と「それがどこにあるか」の両方である。場所も教わると、来てから初めての粥までも早くなった（0.3〜0.4 日。種類だけなら 0.8〜1.1 日）。
5. **ただし、早く伝わることがいつも良いわけではなかった。** 8 人の村の一つの引き方では、場所も教わった新しい人の 16 人中 12 人が、後に飢えた（うち 10 人は粥を作っていた）。種類だけを教わった同じ村では、飢えた人はいなかった。皆が早く穀物を集めるようになって、取り合いになった可能性があるが、まだ調べていない。

**設計への含意。**
- 他人から学ぶことは、同じ効き目の表に、手がかりの種類として入れられる。見た数えも教わった数えも、自分の数えと同じ形で、重みだけが違う。中核の[一つの見込み](DESIGN.md#one-belief)の「並ぶ系統は手がかりの種類が違う場合だけ、同じ値と確からしさの形で」に収まる。
- 現状維持は、個性の分布、正味の点数（歩く費用）、休む閾値から自然に出る。必要（空腹）と、比べて自分が下回る差は、現状を離れるきっかけになるように作った（それぞれの効き目は切り分けていない）。保守的な人だけの村は、必要があっても試さずに滅んだ。少数の外れ値が要る。
- 見て学ぶには、見えることが要る。何が見えるかは、世界の側（集まる所、炉の位置、見える距離）と心の側（誰のそばにいるか）で決まる。
- 技の一部だけが伝わると害になる。条件（どこで、何を持って）が見えないまま価値だけが伝わると、間違った所で試し続ける。和らげる手は三つある。誰を写すかを比べて選ぶ（試作で効いた）、手順と場所をまとめて伝える（教える。試作で効いた）、見えなかった文脈を確からしさに入れる（未実装）。
- 技を次の代に残すには、見るだけでは足りず、種類と場所をまとめて渡す経路（言葉）が要った。ユーザーの見立て（技の継承は、集団の大きさと言葉に依る）と同じ向きで、試作では言葉の効き目のほうが大きかった。

**この実験の留保。** 教わる経路は、教え手の数えを誤りなく半分の重みで写す、理想化した言葉である。写し損ない（Henrich の模型の要）は入れていない。外れ値は最初の村に一人だけで、新しく来る人は皆保守的である。引き方は 2 通りしか変えていない。

#### 設計への提案（未採用。採るかはユーザーが決める）

**一つの信念の中の三つの層。** 中核の[認識の一歩](DESIGN.md#one-belief)の中で、次の三つを、予測 → 観察 → 直す → 表出の同じ順で回す。

| 層 | 信念・数え | 観察 | 表出（心が読む） |
|---|---|---|---|
| 文脈（いまの時期など。10.9） | 文脈の確率 | 知覚 | 時期の見込み |
| 物の層 | 行為 × 種類 × 文脈ごとの効き目の表（成功の割合、得る物、胃・栄養の増え、掛かる刻み） | 自分の行為の結果 | 選択肢（行為・場所・見込み・確からしさ・知る価値） |
| 上の層（メタの認識） | 種類がどの類に属するかの信念と、行為ごと・類ごとの上の仮説（文脈が効くか、どの文脈か、何刻みで分かるか、種類の中で揃うか、変わりやすさ） | 物の層の数えと尤度だけ | 新しい種類の見込みの事前、試し方、確からしさ、新しさ |

他人から学ぶことは、四つ目の層ではない。物の層の観察に、他人の行為と結果という別の種類の手がかりを足し、同じ数えに軽い重みで入れる（村の実験で確かめた）。比べることは、どの他人の一回をどれだけ重く数えるかと、現状を離れる重みを決める。

上の層は世界を見ない。物の層の数えを観察として読み、新しい種類の事前と試し方を出すだけなので、物の層と食い違う「二つ目の意見」にならない。よく知った種類では、その種類の数えが上の層の見込みを圧倒し、上の層は自然に退く。

**世界の側に要ること。**
1. 知覚は、見た目（looks と、後に色・形・匂いなどの特徴）と、何に付いているか、位置だけを写す。法則の札を写さない。種類の名も写さないのが理想で、その場合は見た目から種類を立てる。
2. 自分の行為の結果は、内受容として知る。胃・栄養・持ち物の増減で、すでに自分の写しにある。
3. 遅れて来る結果（毒、不調）を入れるなら、遅れのある法則にする（自然の類比）。遅れが無いと、割り当ての仕組みを作る意味が無い。
4. 運動の型は生まれつきの手持ちで、学ばない。足すときは法則と一緒に足す。いまの試作は採る・食べる・加工するの三つだけで、しまう・渡す・住む・置くは入れていない。

**作る順の案。**
1. 知覚から法則の札を外す（見た目の札を定義に置く）。いまの手書きの心は、比べる相手として知識を与えて残す。
2. 物の層の効き目の表と、選択肢の表出、汎用の心。試作の形を、モデルの枠組み（`modular.ts`）の部品として書き直す。いまの時期の見込み（`expect`）は、採る × 木の型の、文脈（時期）つきの見込みとして同じ表に入る。
3. 上の層: 行為ごとの上の仮説（試作の meta 3）、類への信念と新しい類の作成（PROBE、Collins & Frank）、確からしさと新しさの表出。
4. 遅れて来る結果: 新しさで重みづけた食べた物の痕跡、安全の学習、害の見込みの上側を読む心。量を選んで少しだけ食べる行為（法則の側）。
5. 社会の学習: 他者の行為と結果の知覚を、同じ表の入力に足す。村の実験の結果から、2 と同時に入れるのがよい。手がかりの種類ごとの重み、誰を写すかを比べて選ぶこと、仲間のそばにいる動き（付いて行く）を、一緒に入れる。伝わり方（見るだけか、手順を教わるか）は、入れ替わる村の結果（上）で決める。

**未解決。**
- 長い連鎖（三段以上、道具を作る道具）の発見は、動物でもまれである。試作は二段（穀物 → 粥 → 胃）と道具一つまでしか確かめていない。
- 類を自動で一段増やす仕組み（階層の深さ）は、どの先例にも無い（10.6 と同じ）。
- 完全な擬態（見た目も名も同じ）は、隠れた原因の推定（10.9 の COIN の形）でしか扱えず、動物も苦手である。
- 試しの費用が高い世界では、一人で学ぶだけでは足りなかった（歩く費用を上げた比べ）。村の実験では、外れ値と見て学ぶことが生死を分けた。害のある物での比べは、まだしていない。
- 技の一部だけが伝わる害を、確からしさで扱う仕組み（見えなかった文脈を「分からない」として持つ）は、まだ無い。試作では、誰を写すかを比べて選ぶことが害を和らげただけである。
- 他の人の手から採る（横取り）は、試作では外した。生産者と横取り者の釣り合い（Barnard & Sibly 1981、確かめていない）は、まだ扱っていない。

**留保。** 試作の数値（上の層の重み、知る価値、続ける刻み、2 倍の履歴効果、割り引き、見た数えの重み、比べる強さ、休む閾値、空腹が試しを生む重み）は手で決めた仮の値で、どの世界も一つの初期配置から決定的に走る。一人の世界の比べは一人ずつで、他人との取り合いは無い。村の比べは 4 人の村を個性の引き方 3 通りで走らせただけで、差の多くは数人分である。体の様子は栄養の値をそのまま写している。動物の報告の多くは要旨で確かめたもので、本文で確かめたのは上に挙げたものに限る。

<a id="learned-categories-evidence"></a>
### 10.11 似た物をどこまで同じに扱い、いつ区別し直すか――人と動物の証拠

冒頭の問い（[似た物をどう扱い、いつ区別し直すか](#learned-categories-question)）について、2026年11月29日に三つの調査を行った。人の実験と説明モデル、動物の学習、生まれつきの行動の手持ちと経験による選び方である。各調査の全文と確認の度合いは付録に置き、ここには、比べる仕組みを選ぶのに要る点だけを書く。照合した出典（Gershman ら 2013、Heald ら 2021、Collins & Frank 2013、Avarguès-Weber ら 2010、Raine & Chittka 2007、Breland & Breland 1961）は、言い回しを直した二件を除き、数値まで原文と一致した。[人の実験と説明モデル](research/learned-categories-humans.md)・[動物の学習](research/learned-categories-animals.md)・[行動の手持ちと経験](research/learned-categories-repertoire.md)

**分かったこと。**

1. **まず以前の反応を広げる。** 人も動物も、似た物に以前の反応を広げ、似ていないほど弱める（Shepard 1987。ハトの波長の勾配、Guttman & Kalish 1956）。勾配は、区別を学ぶと狭まり、多くの物を同じ結果で学ぶと広がるとされる（Ghirlanda & Enquist 2003。実装担当は本文を再確認できていない）。
2. **区別するには、違う結果を対比して経験することが要る。その速さは、結果の重さで桁が変わる。** 体内の害は一度で見た目への嫌悪を作る（味覚嫌悪の研究）。ミツバチは、似た二色の片方に何も起きない水を置くと、15回の訓練でも区別できなかった（正答 45.1%）。苦い液を置くと区別した（70.8%。Avarguès-Weber ら 2010）。
3. **食い違いが急なら新しい原因として分け、少しずつなら元の予測を直す。** ラットで電撃を少しずつ減らして消去すると、恐れが戻りにくかった（Gershman ら 2013）。人の到達運動では、一度消えた適応が二回の手がかりで戻った（COIN、Heald ら 2021）。分けるか直すかで、元の物に戻ったときの干渉の有無が変わる。
4. **区別は新しい個体に移り、元の学習は消えない。** ハトやミツバチは、学んだ区別を初めて見る個体にもほぼ同じ精度で当てた。消去した反応は、時間や文脈で戻る（自然回復と復元、Bouton 2004）。
5. **経験が主に変えるのは、行動の部品をどの物に向けるかである。** 経験の無い個体にも種に固有の動作が出て、動作の形は学習でほとんど変わらない。ヤケイの雛は3日目につつく先を砂から餌へ移した。マルハナバチは、訓練した色に似ていない色では、生まれつきの好みに戻った（Raine & Chittka 2007 ほか）。部品を物の間で共有するので、食べられないが餌を予告する物にも採食の動作が向いた（Breland & Breland 1961 の「本能への流れ」）。これは、行動の手持ちを状況に応じて呼び出し、組み合わせる、というユーザーの仮説と合う。ただし、動作の精度も経験で変わる。
6. **調べた範囲で見つからなかったこと。** 人が「似ているが結果が違う物を何回見れば分けるか」を回数として直接測った実験と、部品を選ぶ方式と物ごとに規則を持つ方式を同じ課題で比べた研究は、見つからなかった。この試験は、人や動物の回数に合わせて校正するものではなく、仕組みの違いが行動に出るかを比べるものになる。

**比べる仕組みの候補。** どれも、行動の部品（採る・運ぶ・加工する・食べる）は共通に持ち、物と部品の結びつきを学ぶ。違うのは、物をどうまとめ、いつ分けるかである。

- **対照: 分類を固定する。** 見えた特徴で決めた分類を、経験で変えない。
- **候補1: 区別を作らず、似た記録を混ぜる。** 個体ごとの経験を、特徴の近さで重みづけて混ぜる。どの特徴を重く見るかは、予測の外れから学ぶ（事例と注意の模型。Nosofsky 1986、Kruschke 1992）。
- **候補2: 予想外の外れで、新しいまとまりを作る。** 最も近いまとまりの予測が外れたら、その物の特徴の所に新しいまとまりを置く。元のまとまりは直さない（SUSTAIN、Love ら 2004）。
- **候補3: 事前の確率と観測の合い方の比で、まとまりを作る。** 物を、見た目と行為の結果の両方の合い方と、まとまりの大きさに比例する事前の確率で、既存のまとまりか新しいまとまりに割り当てる（Anderson 1991、Gershman ら 2010、Collins & Frank 2013）。行為をまとめて分ける版と、行為ごとに分ける版がある。

**試験で差が出る予測。**

1. **見た目は似て結果が違う物を、何回で区別するか。** 候補2は一回の外れで分ける。候補3は、元の物の結果が揃っていたほど少ない回数で分ける。候補1は分けず、見込みが少しずつ離れる。動物の証拠からは、結果の重さで回数が大きく変わるはずなので、「食べると害がある物」と「加工できず時間を失うだけの物」を別の条件に置く。
2. **元の物に戻ったとき、元の技能に干渉が出るか。** 候補1では、似た物の経験に引かれて元の物の見込みがずれる。候補2・3では、分かれていれば元の見込みは守られる。ただし候補3は、食い違いが少しずつ大きくなると、分けずに元を直す。違いを一度に与える条件と、少しずつ大きくする条件を置く。
3. **同じ特徴の、まだ試していない個体に何を見込むか。** 候補2・3は初回から区別した結果を当てる。候補1は中間の見込みを出す。個体だけを覚えて特徴を使わない学習者は、新しい個体ごとに外れる。
4. **同じ結果の履歴は、別の行為にも移るか。** ある物が元の物と同じに食べられると分かった後、元の物で加工を学んだとき、その物にも加工を試すか。行為をまとめて分ける版は移し、行為ごとに分ける版は移さない（Honey & Hall 1989、Franklin & Frank 2020）。
5. **餌を予告するが食べられない物に、食べる・加工する動作を向け続けるか。** 部品を物の間で共有する仕組みなら起きうる。物ごとに規則を持つ仕組みでは、その物の表がすぐ「効かない」に下がって止まる。

**留保。** 人の範疇学習の多くは、範疇の札を教えとして与える。この試験の教えは行為の結果なので、近いのは報酬で学ぶ実験（Collins & Frank、Franklin & Frank）、運動の誤差の実験（COIN）、機能や因果で物を分ける乳児の研究である。特徴が全く同じ擬態は、特徴だけを使う候補では区別できず、個体の区別か時間の文脈が要る。付録の出典の多くは要旨や二次資料で確かめたもので、本文での確認は一部にとどまる。


## 更新する条件

原則の変更を支える新しい根拠、既存解釈への反例、実装から判明した関係の不足があるときに更新する。出典、確認範囲、こちらの推論、採用・留保を同じ場所に記す。調査の追加だけで本文を増やさず、既存の区別を修正するか、今回の設計に必要な未解決点を埋める。

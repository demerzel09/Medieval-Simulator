# Medieval Simulator — 生活と学習の社会シミュレーター

身体を持つ個体が、限られた知覚と資源のもとで暮らし、他者と関わる世界を作っています。現在の目的は、認知・適応・階層制御に関する三つの研究の仮説を、同じ生活環境で比較・検証できる実験基盤を作ることです。世界の条件を固定して人物の知識や判断方式を変えたり、同じ人物を違う環境に置いたりして、行動とその結果を追います。

対象とする研究と、生活世界で調べたい問いは次の三つです。

- **latent-state-adaptation** ― 予測が外れたとき、一度きりの例外と、環境の持続的な変化を見分けられるか。
- **minimal-enactive-agent** ― 身体の内部状態が、探索の仕方と生存をどう変えるか。
- **scone-hmosaic** ― 身につけた予測・制御モデルを、別の状況で選び直して使えるか。

現在走らせられるのはこのリポジトリのモデルです。各研究との対応と外部実装の接続状況は、それぞれ [研究の問い](docs/RESEARCH.md#experiments) と [現在の実装](docs/STATUS.md#connections) にまとめています。

## 最初の実験 ― 食べ方を知っていると何が変わるか

同じ場所に、実の足りない木と穀物の畑と炉を置きます。二つの設定で変えるのは、人物が最初から「穀物を炉で粥にすると食べられる」と知っているかどうかです。

### 起動

Node.js 22以上とnpmを使います。リポジトリのルートで次を実行します。

```sh
npm ci
npm run scenario -- run scenarios/grain-naive.json
mkdir -p artifacts/recordings
npm run scenario -- run scenarios/grain-knows.json --record artifacts/recordings/grain-knows.json.gz
npm run scenario -- verify artifacts/recordings/grain-knows.json.gz
```

加工を知らない人物は約6.6日で飢え、知っている人物は30日目まで生きます。出力の `process:spawn` は加工で生まれた品の数で、後者では粥が90個できます。`verify` は、記録を再生した場合と、設定から走らせ直した場合の両方で、最終状態と出来事の記録が一致するかを確かめます。

画面で追うには `npm run dev` を実行し、表示されたローカルURLの末尾に `/?skeleton=grain-knows` を付けます。時間を進めると、人物がどこにいて何を持っているかを確認できます。[設定と記録の使い方](scenarios/README.md)

## 個体から社会へ

同じ加工を、初めて見る人物が自分で発見できるかも試せます。さらに村では、発見した人がいても技が伝わるとは限りません。炉が皆の休む場所にある条件では、作業を見て学ぶことで生存者が増えました。炉が離れている条件では、穀物を集めることだけ覚えて炉の使い方が伝わらず、かえって生存者が減りました。個体の能力に加え、**他者の行動のどこまでが誰に見えるか**を変えられることが、この社会シミュレーターの特徴です。[加工の発見](tests/novel.test.ts)・[村で比較した条件と結果](docs/RESEARCH.md#social-learning)

[実験できる範囲と限界](docs/STATUS.md) ／ [世界と人物の設計](docs/DESIGN.md#purpose) ／ [次の開発作業](docs/NEXT_SESSION.md) ／ [文書一覧](docs/README.md)

## 長期の応用

この社会で暮らす人々の欲望や文化、約束が、君主の意思決定と国家の行方を左右する戦略ゲームは長期目標です。先行して作った1,000人・90日の「群雄と約束」は別の実装として遊べます。[ゲームの起動・操作・受入記録](docs/archive/STRATEGY_GUIDE.md)

# 動く地図（ugoku.html）

四国めたんの声に合わせて、地図に印が落ち、赤シートがはがれる説明ページ。第6講 アジア〜第11講 オセアニア、第20講 九州〜第26講 北海道。ボタンは `../print.js`。

| ファイル | 中身 |
|---|---|
| `../ugoku.html` | ページ本体（見た目） |
| `app.js` | しくみ（再生、赤シート、カメラ、クイズ） |
| `scenes.js` `scenes2.js` | 動く絵（カルデラ、雨温図の断面図など。2 はやませ・こい霧・世界の気候） |
| `u06.js`〜`u26.js` | 台本。1文＝1つの説明。タブの順は `ugoku.html` で読みこむ順 |
| `yomi.js` `yomi2.js` | ふりがな |
| `clim.js` `clim2.js` | 雨温図の数値（気象庁の平年値） |
| `cities.js` `rivers.js` | 雨温図の都市の位置、川の線 |
| `icons.js` `icons2.js` `ill.js` | 地図の印と絵カード（`ill.js` は `node ugoku/tools/ill.js` で作り直す） |
| `hash.js` | 文から音声ファイル名を作る。正解・不正解の声の文も入っている |
| `cues.js` | 音声の長さと、ことばを言う秒（自動で作られる） |
| `voice/` | 音声 mp3 |

## 台本の書き方
`{t:"文 [[赤シートの語]]", p:[[語,x,y,印,そえ書き,クイズの問題]], ...}`

`pr` 県を強調／`il` 絵カード／`sc` 動く絵／`fl` 矢印／`mt` 山地／`ar` 範囲／`br` 橋／`fx:"erupt"` 噴火／`z:0` 全体を見せる／`x:1` 最後。
雨温図の節は `cl`（都市）と `g`（グラフ）、`cut`（断面図の季節と段階）、`hl`（目立たせる月）を使う。`dq` はクイズのはずれの点。
`rv` 川（`rivers.js` の名前）／`ln` 赤い点線（赤道など）／`so:1` この説明だけの印／`hT` 気温の札を出す月／`sn` 動く絵の種類（季節など）。世界の講では `pr` に ISO の国コード（CHN など）を書く。

## 文を直したら、声も作り直す
1. `node ugoku/tools/export.js /tmp/vx/ugoku.json`
2. `/tmp/vx/ve/bin/python ugoku/tools/synth.py 0 1`（四国めたん。準備は、地理探究の `src/README.md`「音声」と同じ。読みまちがいは `tools/dict.txt` に足し、`/tmp/vx/dict.txt` に置く。辞書だけ直したときは、その文の mp3 と json を `/tmp/vx/ug/` から消してから作り直す）
3. `python3 ugoku/tools/collect.py`（mp3 と `cues.js` ができる）

「VOICEVOX:四国めたん」の表示は、消さないこと。

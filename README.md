# ホリホリスコップサメギャーゲーム

おうちの庭で穴をほっていた人たちが、海までぶっとぶゲーム。サメはあいさつにきただけなのに、みんなギャーってにげます。

- あそぶ: https://glico800.github.io/iori-horihori-scoop/
- しょうかいページ: https://glico800.github.io/iori-games/horihori-scoop/

[いおりゲームズ](https://glico800.github.io/iori-games/) のゲームのひとつです。

## あそびかた

- 人をタッチすると、町じゅうの人が海へぶっとぶ
- 海をタッチすると、なにかがおきる
- どろぼうをタッチすると、地球を1しゅうにげる
- 10しゅうすると、キャンプファイヤー

## ファイル

素の HTML / CSS / JavaScript だけで、ビルドは不要です。`index.html` をブラウザで開けば動きます。

| ファイル | 役割 |
| --- | --- |
| `index.html` | 画面の骨組み |
| `style.css` | 見た目 |
| `main.js` | ゲーム本体（数字の調整は先頭の「ここを かえると あそびかたが かわる」） |
| `voice.js` | 声のデータ（base64のMP3） |
| `ogp.png` / `icon.png` | シェア用の画像とアイコン（ゲームの画面から作成） |

## 声について

声は、HTS Voice "Mei"（© 名古屋工業大学 MMDAgent Project Team、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/deed.ja)）で合成し、加工したものです。それ以外の音は、プログラムでその場で合成しています。

ゲームの最初の画面にもクレジットを表示しています。利用条件なので、消さないでください。

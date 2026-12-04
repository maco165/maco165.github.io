# maco165

https://maco165.github.io/

都内の SIer に勤めるエンジニア。個人では AI を活用した開発をしています。

## Works

個人開発したアプリやツールです。ソースコードは GitHub で公開しています。

- **英単語道場**
  - ブラウザで遊べる英単語クイズ
  - 技術: React / Vite
  - 公開: https://maco165.github.io/english-vocab-app/
  - ソース: https://github.com/maco165/english-vocab-app
- **Forex Alert Bot for Discord**
  - 為替レート (USDJPY / EURJPY / GBPJPY) の市場クローズ時のレポートと急変動を Discord に通知する
  - 技術: Python / discord.py / OANDA API
  - リポジトリ: https://github.com/maco165/ForexAlertBot-discord.py
- **anime-guide**
  - 図とグラフで、アニメ作品の世界観を解説する
  - 技術: Markdown / SVG / Claude
  - 公開: https://maco165.github.io/anime-guide/
  - ソース: https://github.com/maco165/anime-guide
- **Rust Analysis**
  - ゲーム Rust のパッチノートを日本語で整理し、アイテムのデータを添える
  - 技術: Python / HTML / CSS / Claude
  - 公開: https://maco165.github.io/rust-patch-notes/
  - ページ: https://github.com/maco165/rust-patch-notes (生成したページだけ。作る仕組みとデータは非公開)
- **クラネイ** (kcna-dojo)
  - Kubernetes の入門資格 KCNA-JP を、穴埋めと 4 択・模擬試験・用語集で学ぶ
  - 技術: React / Vite / Astryx
  - 公開: https://maco165.github.io/kcna-dojo/
  - ソース: https://github.com/maco165/kcna-dojo
- **gantlo**
  - API と HTTP の基礎を、curl や HTTP の穴埋め・並べ替えの問題で学ぶ
  - 技術: React / Vite / Astryx
  - 公開: https://maco165.github.io/gantlo/
  - ソース: https://github.com/maco165/gantlo

## Contact

お気軽にどうぞ。各サービスで活動しています。

- Twitter / X: [@maco165_rust](https://twitter.com/maco165_rust)
- GitHub: [maco165](https://github.com/maco165)
- Qiita: [@maco165](https://qiita.com/maco165)

## このリポジトリについて

- GitHub Pages で配信する静的サイト
- 中身は `index.html`、`css/style.css`、`js/trade.js`、`js/guide.js`、`images/` の画像 (`favicon.svg`・`og.png`・`sfoi.jpg`・スタンプの `sticker-*.webp`)。ビルド工程なし
- SFOI (旧 AI TRADE) のセクションの下に、ハムスター Sfoi Æ A-12 の紹介カード (写真・名前の由来・自作の LINE スタンプ 2 枚とそのリンク) がある。写真は GitHub のアイコンと同じもの
- JavaScript は 2 つ
  - `js/trade.js`: SFOI のセクションで、ハムスターがデモの相場を売買するアニメーションを動かす。数字はページ内の乱数で、実際の相場や取引とはつながっていない
  - `js/guide.js`: 右側の節のガイド (HOME / SFOI / WORKS / CONTACT の縦のドット)。今いる節のドットを光らせ、そこまでの線を埋める。幅 1280px 以上でだけ出す (狭い画面ではヘッダーのメニューで足りるため)。1440px 以上では今の節の名前を常に出す
- フォントは Google Fonts (JetBrains Mono / Space Grotesk / Noto Sans JP)
- アイコンはインライン SVG

## License

MIT ([LICENSE](LICENSE) を参照)

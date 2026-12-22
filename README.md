# maco165

[![Site](https://img.shields.io/badge/site-maco165.github.io-7CE38B?style=flat-square)](https://maco165.github.io/)
[![License: MIT](https://img.shields.io/badge/license-MIT-55607A?style=flat-square)](LICENSE)

都内の SIer に勤めるエンジニア、maco165 のポートフォリオサイトです。個人では AI を活用した開発をしています。

**https://maco165.github.io/**

## Works

個人開発したアプリやツールです。

| 作品 | 内容 | 技術 | リンク |
|---|---|---|---|
| **クラネイ** | Kubernetes の入門資格 KCNA-JP の学習サイト。コマンドと YAML の穴埋めを 8 週に分けて解く | React / Vite / Astryx | [サイト](https://maco165.github.io/kcna-dojo/) · [GitHub](https://github.com/maco165/kcna-dojo) |
| **英単語道場** | 4 択の英単語アプリ。正解するほど、次の出題まで間が空く | React / Vite | [サイト](https://maco165.github.io/english-vocab-app/) · [GitHub](https://github.com/maco165/english-vocab-app) |
| **Forex Alert Bot for Discord** | 為替の急変動と市場のクローズを、チャート付きで Discord に通知する | Python / discord.py / OANDA API | [GitHub](https://github.com/maco165/ForexAlertBot-discord.py) |
| **Rust Analysis** | 2015 年からの変更点を日本語で整理した、ゲーム Rust の非公式サイト | Python / HTML / CSS / Claude | [サイト](https://maco165.github.io/rust-patch-notes/) · [GitHub](https://github.com/maco165/rust-patch-notes) |
| **gantlo** | API と HTTP、テスト設計を、問題を解いて学ぶ | React / Vite / Astryx | [サイト](https://maco165.github.io/gantlo/) · [GitHub](https://github.com/maco165/gantlo) |
| **anime-guide** | 図とグラフで、アニメ作品の世界観を解説する | Markdown / SVG / Claude | [サイト](https://maco165.github.io/anime-guide/) · [GitHub](https://github.com/maco165/anime-guide) |

Rust Analysis の GitHub には、生成したページだけを置いています。作る仕組みとデータは非公開です。

## Contact

- Twitter / X: [@maco165_rust](https://twitter.com/maco165_rust)
- GitHub: [maco165](https://github.com/maco165)
- Qiita: [@maco165](https://qiita.com/maco165)

## このリポジトリについて

GitHub Pages で配信する静的サイトです。ビルドの工程はありません。

| ファイル | 役割 |
|---|---|
| `index.html` | 1 ページのサイト本体 (HOME / SFOI / WORKS / CONTACT) |
| `css/style.css` | 見た目のすべて |
| `js/trade.js` | SFOI の節で、ハムスターがデモの相場を売買するアニメーション。数字はページ内の乱数で、実際の相場とはつながっていない |
| `js/game.js` | トップのハムスターを押すと遊べるミニゲーム。ローソク足を跳び越えて、ひまわりの種を集める |
| `js/guide.js` | 右側の節のガイド。今いる節を光らせる。幅 1280px 以上でだけ出す |
| `images/` | ファビコン、OGP 画像、ハムスター Sfoi Æ A-12 の写真と LINE スタンプ |

フォントは Google Fonts (JetBrains Mono / Space Grotesk / Noto Sans JP)、アイコンはインライン SVG です。

## License

[MIT](LICENSE)

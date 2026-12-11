# CodeToApp — 開発引継ぎ
更新日: 2026-12-11

## 目的
GPT等で制作した小規模WebアプリをGitHub Pagesで公開し、iPhoneから一覧・起動・ホーム画面追加できるランチャー。個別アプリの制作と配布を簡単にする。

## 構成
- GitHub: Sinya0205/codetoapp
- 公開: https://sinya0205.github.io/codetoapp/
- index.html: ランチャー v0.3.1 Debug。
- apps/<英数字・ハイフン・アンダースコアのID>/index.html: 自動検出対象。
- 各アプリの manifest.json から名前、アイコン、カテゴリを取得。
- command.json: GPT操作の受信に使う公開JSON。

## 現行機能
- GitHub APIのmainブランチの再帰ツリーからアプリを検出。
- 公開HTMLのGit blob SHA-1を計算し、GitHub上のindex.htmlのSHAと比較。一致時に公開確認済みとし、起動を許可。関連ファイル全体の公開一致までは保証しない。
- NEW/UPDATE表示、起動、お気に入り、非表示、カテゴリ設定・絞り込み。
- ホーム画面追加はSafariの共有メニューを利用する案内。自動インストールではない。
- 手動更新、refreshクエリ指定時の30秒後の一度限りの更新。
- 個人設定はlocalStorage。端末間同期なし。

## GPT操作受信
- ユーザーが受信チェックを有効にし、画面表示中に10秒間隔でraw.githubusercontent.com上のcommand.jsonを確認。手動受信テストあり。
- id、issuedAt、action、必要に応じてtarget（アプリID）、valueを使用。発行から5分超、未来60秒超は拒否。通常は処理済みIDを再実行しない。
- 許可操作: hello、filter_category、filter_all、filter_favorites、filter_hidden、refresh、refresh_after_30s、favorite、hide、category、open_app。
- open_appは公開確認済みアプリのみ。任意コード実行や任意URL操作の機構ではない。
- 公開JSONなので秘密情報を入れない。認証付きの個別端末向け通信ではなく、受信を有効にした複数端末に影響する可能性がある。
- デバッグ欄に通信・対象・時刻差・結果を表示。受信結果をサーバーに返す機能は現行コードにない。

## 開発ルール・今後の課題
- 新規アプリは既存ランチャーと独立したapps配下に置く。manifestやアイコンを用意する。
- GitHub API制限、Pages反映遅延、iPhoneのバックグラウンド停止、rawキャッシュに注意。
- コマンドの許可リストを維持し、秘密情報や任意コードを追加しない。必要なら認証・端末指定・応答経路を別途設計。
- 今回はindex.htmlを確認。個別アプリ一覧、command.jsonの現行値、実機通信は未確認。
- 最新ソースを正本とし、GitHubコミット・公開反映・実機動作を区別する。本書作成ではアプリ本体を変更していない。

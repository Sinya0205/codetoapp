# STL Gallery v7 限定版

GitHub Pages は従来どおり端末用。限定版は Worker のルート URL を直接開く。両方の画面は同じ index.html から生成する。限定版のログイン情報はメモリ上のみで、再読み込みまたは1時間で再認証。ログアウトで画面とメモリ上のセッションを破棄する。発行済みトークンは期限まで有効なので、漏えい時は該当パスワードか SESSION_KEY を変更する。認証方式を拡張する場合は api.mjs の identity で個人の識別と権限の検証を行う。

## 初期設定

1. GitHub で専用の **Private** リポジトリを作成する。Pages は無効のままにし、既定ブランチのルートに gallery.json を次の内容でコミットする。閲覧者をリポジトリに招待しない。

   ```json
   {"folders":["未分類"],"models":[]}
   ```

2. GitHub の Settings → Developer settings → Personal access tokens → Fine-grained tokens でこの非公開リポジトリだけを選ぶ。Contents を Read and write にする。既定ブランチへの直接書き込みが必要。期限前に更新する。
3. Node.js 24 で以下を実行。最初の deploy ではログイン画面だけが表示される。Secrets が揃うまで API は 503 を返す。既存の同名 Worker がある場合は wrangler.toml の name を未使用の名前に変更する。

   ```sh
   cd apps/stl-gallery
   node --test api.test.mjs
   npx wrangler@4 login
   npx wrangler@4 deploy
   npx wrangler@4 secret put PRIVATE_REPO
   npx wrangler@4 secret put GH_TOKEN
   npx wrangler@4 secret put SESSION_KEY
   npx wrangler@4 secret put ADMIN_PASSWORD
   npx wrangler@4 secret put VIEWER_PASSWORD
   ```

   対話入力で順に「所有者名/非公開リポジトリ名」、先ほどのトークン、32バイト以上の乱数を16進表記した署名鍵、各16文字以上の異なるランダムな管理者用・閲覧者用パスワードを登録する。値はコード、チャット、コマンド引数に書かない。LOGIN_LIMIT は wrangler.toml で設定済み。ログイン試行は同一 IP で毎分5回を目安に制限する。

## 共有前の確認

- deploy に表示された HTTPS URL で管理者ログイン。テスト用 STL を追加し、非公開のまま管理者が開けることを確認。開発者ツールの Network で model?id=... の URL だけをコピーする。
- 別のプライベートウィンドウでその URL を直接開き、Network で 401 を確認する。閲覧者で一覧に表示されないことを確認する。
- 管理者が限定公開に変更し、閲覧者が更新して 3D 表示できること、管理・保存ボタンがないことを確認。公開中も URL 直打ちは 401。非公開に戻し、閲覧者の再取得ができないことを確認する。確認後に限定版 URL と閲覧者パスワードのみ知人に伝える。
- 取得済みのデータの複製や画面撮影は防止できない。GitHub から削除しても Git 履歴には残る。ファイルと一覧の更新は別コミットのため管理操作は順番に実行する。失敗時は一覧を更新し、models/ に残った未登録ファイルを管理者が確認する。

## 容量

この実装ではモバイル端末と Worker のメモリ使用量を考慮し、限定版のみ1件20 MiBまで。GitHub 方式は変更履歴を残せるが、書き込み時に Base64 変換が必要。より大きな STL や頻繁な配信には、非公開 R2 バケットと Worker のバインディングでストリーム配信し、GitHub には一覧を残す構成を推奨。原本を GitHub に残す場合は別途同期が必要。R2 の公開 URL は無効にする。端末側の描画負荷は別途確認する。

# セットアップ詳細手順

## Discord Bot の作成

### Step 1: アプリケーション作成

1. [Discord Developer Portal](https://discord.com/developers/applications) にアクセス
2. 右上「New Application」をクリック
3. アプリ名（例: `x-approval-bot`）を入力して「Create」

### Step 2: Bot ユーザーの作成

1. 左サイドバー「Bot」を選択
2. 「Add Bot」→「Yes, do it!」
3. 「Token」の「Reset Token」でトークンをコピーして保存
4. 以下の Privileged Gateway Intents を ON にする:
   - `SERVER MEMBERS INTENT`
   - `MESSAGE CONTENT INTENT`

### Step 3: サーバーへの招待

1. 左サイドバー「OAuth2」→「URL Generator」
2. Scopes で `bot` と `applications.commands` にチェック
3. Bot Permissions で以下を選択:
   - `Send Messages`
   - `Read Message History`
   - `Embed Links`
   - `Use Slash Commands`
4. 画面下部の URL をコピーしてブラウザで開く
5. 招待するサーバーを選択して「認証」

### Step 4: ID の取得

Discord の設定 → 詳細設定 → 「開発者モード」を ON にする。

- **チャンネル ID**: 対象チャンネルを右クリック →「ID をコピー」
- **サーバー ID**: サーバーアイコンを右クリック →「ID をコピー」

---

## X (Twitter) API の設定

### Step 1: Developer Portal でプロジェクト作成

1. [developer.twitter.com](https://developer.twitter.com/en/portal/dashboard) にアクセス
2. まだ申請していなければ「Apply for a developer account」
3. 「Projects & Apps」→「New Project」
4. プロジェクト名、ユースケース（Automating posts）を入力
5. 「Create new App」でアプリを作成

### Step 2: User authentication の設定

1. 作成したアプリの「Settings」タブ
2. 「User authentication settings」の「Edit」
3. 以下を設定:
   - **App permissions**: `Read and Write`（投稿に必要）
   - **Type of App**: `Web App, Automated App or Bot`
   - **Callback URI**: `https://localhost`
   - **Website URL**: 任意の URL
4. 「Save」

### Step 3: Keys & Tokens の取得

1. アプリの「Keys and Tokens」タブ
2. 「Consumer Keys」: API Key と API Secret を「Regenerate」してコピー
3. 「Authentication Tokens」: Access Token と Secret を「Generate」してコピー

**注意**: Access Token & Secret は自分のアカウントとして投稿するためのもの。別アカウントで投稿したい場合は OAuth 2.0 フローが必要。

---

## Anthropic API キーの取得

1. [console.anthropic.com](https://console.anthropic.com) にアクセス
2. 「API Keys」→「Create Key」
3. キー名を入力して「Create Key」
4. 表示されたキーをコピー（再表示不可）

---

## Railway へのデプロイ

### Step 1: リポジトリを GitHub に push

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/your-username/discord-x-bot.git
git push -u origin main
```

### Step 2: Railway に接続

1. [railway.app](https://railway.app) にアクセスして GitHub でサインイン
2. 「New Project」→「Deploy from GitHub repo」
3. リポジトリを選択

### Step 3: 環境変数の設定

1. プロジェクトの「Variables」タブを開く
2. 「RAW Editor」をクリック
3. `.env` の内容を貼り付けて「Update Variables」

### Step 4: デプロイ確認

- 「Deployments」タブでビルドログを確認
- `[Bot] Logged in as ` が表示されれば成功
- Railway はプロセスが落ちると自動で再起動する

### 無料プランの注意点

- 月500時間の実行時間制限（約20日分）
- 常時稼働が必要な場合は有料プラン（$5/月〜）を検討

---

## トラブルシューティング

### Bot がオンラインにならない

- `DISCORD_BOT_TOKEN` が正しいか確認
- Developer Portal でトークンを再発行して更新

### スラッシュコマンドが表示されない

- `DISCORD_GUILD_ID` が正しいか確認
- Bot を一度サーバーから追放して再招待
- Bot 起動後に最大1時間かかる場合がある

### X への投稿が失敗する

- `TWITTER_API_KEY` / `TWITTER_ACCESS_TOKEN` が正しいか確認
- アプリの権限が「Read and Write」になっているか確認
- 同一内容の連続投稿は Twitter 側でブロックされる場合がある

### コンテンツ生成がエラーになる

- `ANTHROPIC_API_KEY` が正しいか確認
- Anthropic のアカウントにクレジットがあるか確認

# discord-x-bot

X (Twitter) のポスト・リプライ・引用リポストの承認フローを Discord で自動化する Bot。

朝7時・昼12時・夜21時に Claude (Anthropic API) でコンテンツを自動生成し、Discord チャンネルに送信。各メッセージのボタンで承認・修正・却下を行える。

## 機能

- スケジュール生成（朝/昼/夜）: 引用リポスト3件・オリジナル2件・リプライ5件
- ✅ 投稿ボタン → X API で即時投稿
- ✏️ 修正ボタン → Claude で再生成
- ❌ 却下ボタン → メッセージ削除
- `/generate` スラッシュコマンドで任意タイミングに手動生成

## セットアップ

### 1. 前提条件

- Node.js 18以上
- Discord Bot Token
- X (Twitter) API v2 認証情報（OAuth 1.0a）
- Anthropic API Key

### 2. インストール

```bash
cd discord-x-bot
npm install
```

### 3. 環境変数の設定

```bash
cp .env.example .env
```

`.env` を編集して各値を設定する（下記「環境変数」セクション参照）。

### 4. 起動

```bash
npm start
```

開発時（ファイル変更で自動再起動）:

```bash
npm run dev
```

## 環境変数

| 変数名 | 説明 |
|--------|------|
| `DISCORD_BOT_TOKEN` | Discord Bot のトークン |
| `DISCORD_CHANNEL_ID` | 投稿先チャンネルの ID |
| `DISCORD_GUILD_ID` | Bot を使うサーバー（ギルド）の ID |
| `TWITTER_API_KEY` | X API の Consumer Key |
| `TWITTER_API_SECRET` | X API の Consumer Secret |
| `TWITTER_ACCESS_TOKEN` | X API の Access Token |
| `TWITTER_ACCESS_SECRET` | X API の Access Token Secret |
| `ANTHROPIC_API_KEY` | Anthropic の API キー |

## Discord Bot Token の取得

1. [Discord Developer Portal](https://discord.com/developers/applications) を開く
2. 「New Application」でアプリ作成
3. 左メニュー「Bot」→「Add Bot」
4. 「Token」セクションの「Reset Token」でトークンをコピー
5. 「Privileged Gateway Intents」で `SERVER MEMBERS INTENT` と `MESSAGE CONTENT INTENT` を ON にする
6. 左メニュー「OAuth2」→「URL Generator」で `bot` と `applications.commands` スコープを選択
7. Bot Permissions で `Send Messages`, `Read Message History`, `Embed Links` を選択
8. 生成された URL でサーバーに招待

**DISCORD_CHANNEL_ID**: Discord でチャンネルを右クリック →「ID をコピー」（開発者モードが必要: 設定 → 詳細設定 → 開発者モード ON）

**DISCORD_GUILD_ID**: サーバーを右クリック →「ID をコピー」

## X API Token の取得

1. [developer.twitter.com](https://developer.twitter.com) でアカウント申請
2. プロジェクト＆アプリを作成
3. アプリの「Keys and Tokens」タブで以下を取得:
   - API Key & Secret（Consumer Keys）
   - Access Token & Secret（自分のアカウント用）
4. アプリの「User authentication settings」で OAuth 1.0a を有効化
   - App permissions: **Read and Write**
   - Callback URL: `https://localhost` （任意）

## デプロイ（Railway 推奨）

1. [Railway](https://railway.app) にサインアップ
2. 「New Project」→「Deploy from GitHub repo」
3. リポジトリを選択して接続
4. 「Variables」タブで `.env` の内容をすべて追加
5. 「Deploy」で自動デプロイ

Railway は Node.js を自動検出し `npm start` を実行する。無料プランは月500時間まで。

## ディレクトリ構成

```
src/
├── index.js              # エントリポイント
├── config/settings.js    # 環境変数・設定
├── discord/
│   ├── client.js         # Discord クライアント初期化
│   ├── commands.js       # スラッシュコマンド登録・処理
│   └── buttons.js        # ボタン操作・Embed 送信
├── twitter/
│   ├── client.js         # X API クライアント初期化
│   └── post.js           # 投稿・リプライ・引用リポスト
├── content/
│   ├── generator.js      # Claude でコンテンツ生成
│   └── templates.js      # 生成プロンプトテンプレート
└── scheduler/
    └── cron.js           # 朝/昼/夜のスケジューラー
```

# TypeScript Admin Sample

TypeScript + Express + SQLite で作った、簡単なログイン付き管理者画面のサンプルシステムです。
外部サービスは不要で、ローカルだけで動きます。

## 機能

- トップページ（`/`）
- ログイン画面（`/login`）
- 管理者画面（`/admin`、管理者権限が必要）
  - ユーザー一覧表示（SQLite のデータを表示）
  - ユーザー追加
  - ユーザー削除（自分自身は削除不可）
- ログアウト
- パスワードは bcrypt でハッシュ化して保存
- セッション管理（express-session、Cookie は httpOnly）

## 起動方法

前提：Node.js 20 以上（Mac / Windows / Linux 共通）

```bash
npm install
npm run build
npm start
```

ブラウザで http://localhost:3000 を開いてください。

開発中はビルドなしでも起動できます。

```bash
npm run dev
```

ポートを変える場合は環境変数 `PORT` を指定してください（例：`PORT=8080 npm start`）。
Windows のコマンドプロンプトでは `set PORT=8080 && npm start`、PowerShell では `$env:PORT=8080; npm start` です。

## 初期管理者アカウント

初回起動時に SQLite データベース（`data/app.db`）が自動作成され、管理者が登録されます。

| ユーザー名 | パスワード | 権限 |
|---|---|---|
| `admin` | `admin1234` | admin |

※ サンプル用の初期パスワードです。実際に使う場合は必ず変更してください。
データベースを初期化したい場合は、サーバーを止めて `data/app.db` を削除してから再起動してください。

## 構成

```
typescript-admin-sample/
├── package.json
├── tsconfig.json
├── README.md
├── src/
│   ├── index.ts    # Express サーバー、ルーティング、認証
│   └── db.ts       # SQLite 接続、テーブル作成、ユーザー CRUD
├── views/
│   ├── index.ejs   # トップページ
│   ├── login.ejs   # ログイン画面
│   └── admin.ejs   # 管理者画面
├── public/
│   └── style.css
└── data/
    └── app.db      # 初回起動時に自動作成（Git 管理外）
```

## 技術

- TypeScript 5
- Express 4
- SQLite（better-sqlite3）
- EJS（テンプレート）
- bcryptjs（パスワードハッシュ）
- express-session（セッション）

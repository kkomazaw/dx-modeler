# DX-Modeler

Digital Transformation Delivery Model Design Tool

## 概要

DX-Modelerは、デジタルトランスフォーメーション（DX）を実践するリーダーが、企業のデジタル戦略から実行計画まで、包括的なデリバリーモデルを設計・管理するためのツールです。

NotebookLMに蓄積されたDX成功企業の知見とClaude Codeを連携させ、実践的なガイダンスを提供します。

## 主要機能

- **デジタル戦略管理**: ビジョン、ミッション、ロードマップの定義
- **OKR管理**: 目標と主要結果の設定と進捗管理
- **イニシアチブ管理**: プロジェクト優先順位付けとリソース配分
- **システムポートフォリオ管理**: システム棚卸と技術負債の可視化
- **KPI管理**: 重要業績評価指標のリアルタイムモニタリング
- **AI支援**: NotebookLMとClaudeによる設計支援とレコメンデーション

## 技術スタック

### バックエンド
- **Python 3.11+**
- **FastAPI 0.104+**: 高速なWebフレームワーク
- **SQLAlchemy 2.0+**: ORM
- **PostgreSQL 15+**: メインデータベース
- **Redis 7+**: キャッシュ
- **Anthropic Claude API**: AI連携

### フロントエンド
- **React 18+**: UIフレームワーク
- **TypeScript 5.0+**: 型安全な開発
- **Vite 5.0+**: ビルドツール
- **Material-UI v5**: UIコンポーネント
- **Zustand**: 状態管理

### インフラ
- **Docker & Docker Compose**: コンテナ化
- **Kubernetes**: オーケストレーション
- **GitHub Actions**: CI/CD

## プロジェクト構造

```
dx-modeler/
├── backend/              # バックエンドアプリケーション
│   ├── app/
│   │   ├── api/         # APIエンドポイント
│   │   ├── core/        # コア機能
│   │   ├── domain/      # ドメインモデル
│   │   ├── services/    # ビジネスロジック
│   │   ├── integrations/# 外部連携（NotebookLM, Claude）
│   │   └── infrastructure/ # インフラ層
│   └── tests/           # テスト
├── frontend/            # フロントエンドアプリケーション
│   └── src/
├── k8s/                 # Kubernetes設定
├── docs/                # ドキュメント
└── docker-compose.yml   # Docker Compose設定
```

## セットアップ

### 前提条件

- **Podman 4.0+** (コンテナエンジン)
- **podman-compose** (Compose互換ツール)
- **Git**
- **Make** (オプション: 便利なコマンドラッパー)
- (オプション) Python 3.11+
- (オプション) Node.js 18+

#### Podmanのインストール

**macOS:**
```bash
brew install podman
podman machine init
podman machine start
```

**Linux:**
```bash
# Fedora/RHEL/CentOS
sudo dnf install podman podman-compose

# Ubuntu/Debian
sudo apt-get install podman podman-compose

# Arch Linux
sudo pacman -S podman podman-compose
```

**podman-composeのインストール:**
```bash
pip3 install --user podman-compose
```

### 環境変数の設定

1. バックエンドの環境変数をコピー:

```bash
cp backend/.env.example backend/.env
```

2. `.env`ファイルを編集して、必要な値を設定:

```env
# AI Services
NOTEBOOKLM_API_KEY=your-notebooklm-api-key
CLAUDE_API_KEY=your-claude-api-key

# Security
SECRET_KEY=your-secret-key-change-in-production
```

### Podman Composeでの起動

#### 方法1: Makefileを使用（推奨）

```bash
# 開発環境のセットアップと起動
make dev

# サービスの起動
make up

# ログを確認
make logs

# サービスの停止
make down

# その他のコマンドを確認
make help
```

#### 方法2: podman-composeを直接使用

```bash
# 全サービスを起動
podman-compose up -d

# ログを確認
podman-compose logs -f

# 特定のサービスのログを確認
podman-compose logs -f api

# サービスの停止
podman-compose down
```

#### アクセスURL

サービスが起動したら以下のURLでアクセス可能:
- **API**: http://localhost:8000
- **API ドキュメント (Swagger)**: http://localhost:8000/docs
- **フロントエンド**: http://localhost:3000
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

#### ヘルスチェック

```bash
make health
# または
curl http://localhost:8000/health
```

### ローカル開発環境でのセットアップ

#### バックエンド

```bash
cd backend

# 仮想環境を作成
python -m venv venv
source venv/bin/activate  # Windowsの場合: venv\Scripts\activate

# 依存関係をインストール
pip install -r requirements.txt

# データベースマイグレーション
alembic upgrade head

# 開発サーバーを起動
uvicorn app.main:app --reload
```

#### フロントエンド

```bash
cd frontend

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

## API ドキュメント

FastAPIの自動生成ドキュメントが利用可能:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

主要なエンドポイント:

### 認証
- `POST /api/v1/auth/register` - ユーザー登録
- `POST /api/v1/auth/login` - ログイン
- `POST /api/v1/auth/refresh` - トークン更新
- `GET /api/v1/auth/me` - 現在のユーザー情報取得

### デジタル戦略
- `POST /api/v1/strategies` - 戦略作成
- `GET /api/v1/strategies` - 戦略一覧取得
- `GET /api/v1/strategies/{id}` - 戦略詳細取得
- `PUT /api/v1/strategies/{id}` - 戦略更新
- `DELETE /api/v1/strategies/{id}` - 戦略削除

### OKR
- `POST /api/v1/okrs` - OKR作成
- `GET /api/v1/okrs` - OKR一覧取得
- `GET /api/v1/okrs/{id}` - OKR詳細取得
- `PUT /api/v1/okrs/{id}` - OKR更新
- `POST /api/v1/okrs/progress` - 進捗更新

## 開発

### コード品質

```bash
# バックエンド
cd backend

# リント
flake8 app/

# フォーマット
black app/

# 型チェック
mypy app/
```

### テスト

```bash
# バックエンド
cd backend
pytest

# カバレッジ付き
pytest --cov=app tests/

# フロントエンド
cd frontend
npm test
```

### データベースマイグレーション

```bash
# Makefileを使用
make db-migrate

# または直接実行
podman exec -it dx-modeler-api alembic upgrade head

# ロールバック
make db-rollback
# または
podman exec -it dx-modeler-api alembic downgrade -1
```

## デプロイ

### Kubernetes YAMLの生成（Podman）

Podmanでは、実行中のコンテナから直接Kubernetes YAMLを生成できます:

```bash
# Kubernetes YAML生成
make generate-k8s

# 生成されたYAMLをKubernetesに適用
kubectl apply -f k8s/generated/
```

### Systemd統合（Podman Quadlet）

Podmanコンテナをsystemdサービスとして管理:

```bash
# systemd unit files生成
make generate-systemd

# systemdサービスとしてインストール
sudo cp *.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now container-dx-modeler-api.service

# サービスの状態確認
systemctl status container-dx-modeler-api.service
```

### Kubernetesへのデプロイ（マニュアル）

```bash
# Kubernetes設定を適用
kubectl apply -f k8s/

# デプロイメントの状態確認
kubectl get deployments
kubectl get pods
kubectl get services

# ログ確認
kubectl logs -f deployment/dx-modeler-api
```

## ドキュメント

詳細なドキュメントは以下を参照:

- [要件定義書](REQUIREMENTS.md)
- [設計書](DESIGN.md)
- [開発計画書](DEVELOPMENT_PLAN.md)
- [CLAUDE.md](CLAUDE.md) - プロジェクト基本情報

## ライセンス

[ライセンス情報を追加]

## コントリビューション

[コントリビューションガイドラインを追加]

## サポート

問い合わせ先: [連絡先情報を追加]

---

**バージョン**: 1.0.0
**最終更新日**: 2026-04-30

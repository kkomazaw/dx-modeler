# Podman使用ガイド

このドキュメントでは、DX-ModelerでPodmanを使用する方法について説明します。

## Podmanとは

Podmanは、OCI（Open Container Initiative）準拠のコンテナエンジンで、以下の特徴があります：

- **デーモンレス**: バックグラウンドデーモンが不要
- **Rootless**: 特権なしで実行可能（セキュリティ向上）
- **Docker互換**: ほとんどのDockerコマンドが使用可能
- **Systemd統合**: ネイティブなLinuxサービス管理
- **Kubernetes YAML生成**: コンテナからK8s定義を生成可能

## インストール

### macOS

```bash
# Homebrewを使用
brew install podman

# Podman Machineを初期化
podman machine init
podman machine start

# 確認
podman --version
```

### Linux（Fedora/RHEL/CentOS）

```bash
sudo dnf install podman podman-compose

# 確認
podman --version
```

### Linux（Ubuntu/Debian）

```bash
sudo apt-get update
sudo apt-get install -y podman

# podman-composeをpipでインストール
pip3 install --user podman-compose
```

## 基本的な使い方

### コンテナの起動

```bash
# Makefileを使用（推奨）
make up

# または直接podman-composeを使用
podman-compose up -d
```

### ログの確認

```bash
make logs
# または
podman-compose logs -f
```

### コンテナの停止

```bash
make down
# または
podman-compose down
```

## 便利なMakeコマンド

```bash
# 利用可能なコマンドを確認
make help

# 開発環境のセットアップと起動
make dev

# サービスの起動/停止
make up
make down
make restart

# ログ確認
make logs              # すべてのサービス
make logs-api          # APIのみ
make logs-db           # データベースのみ
make logs-frontend     # フロントエンドのみ

# コンテナのビルド
make build             # 通常のビルド
make rebuild           # キャッシュなしで再ビルド

# シェルアクセス
make shell-api         # APIコンテナのシェル
make shell-db          # PostgreSQLシェル
make shell-frontend    # フロントエンドコンテナのシェル

# テスト実行
make backend-test
make frontend-test

# データベース操作
make db-migrate        # マイグレーション適用
make db-rollback       # ロールバック
make db-reset          # データベースリセット（注意！）

# ヘルスチェック
make health

# クリーンアップ
make clean             # コンテナ・ボリューム・イメージを削除
```

## Rootless実行

Podmanの大きな利点の一つは、rootlessで実行できることです。

```bash
# 現在のユーザーでコンテナを実行
podman-compose up -d

# コンテナが非rootユーザーで実行されていることを確認
podman ps --format "{{.ID}} {{.Names}} {{.RunningFor}} (User: {{.User}})"
```

## Systemd統合

Podmanコンテナをsystemdサービスとして管理できます。

### 1. Systemd unit filesの生成

```bash
make generate-systemd
```

これにより、各コンテナのsystemd unit fileが生成されます。

### 2. Systemdサービスとしてインストール

```bash
# 生成されたunit fileをコピー
sudo cp *.service /etc/systemd/system/

# systemdをリロード
sudo systemctl daemon-reload

# サービスを有効化して起動
sudo systemctl enable --now container-dx-modeler-api.service
sudo systemctl enable --now container-dx-modeler-db.service
sudo systemctl enable --now container-dx-modeler-redis.service
sudo systemctl enable --now container-dx-modeler-frontend.service
```

### 3. サービスの管理

```bash
# ステータス確認
systemctl status container-dx-modeler-api.service

# ログ確認
journalctl -u container-dx-modeler-api.service -f

# サービスの再起動
sudo systemctl restart container-dx-modeler-api.service

# サービスの停止
sudo systemctl stop container-dx-modeler-api.service
```

## Kubernetes YAML生成

実行中のPodmanコンテナからKubernetes YAMLを生成できます。

```bash
# すべてのコンテナのK8s YAMLを生成
make generate-k8s

# 個別に生成する場合
podman generate kube dx-modeler-api > k8s/generated/api.yaml
podman generate kube dx-modeler-db > k8s/generated/db.yaml
```

生成されたYAMLはKubernetesで直接使用できます：

```bash
kubectl apply -f k8s/generated/
```

## DockerからPodmanへの移行

### コマンドの対応

| Docker | Podman | 説明 |
|--------|--------|------|
| `docker run` | `podman run` | コンテナ実行 |
| `docker ps` | `podman ps` | コンテナ一覧 |
| `docker images` | `podman images` | イメージ一覧 |
| `docker build` | `podman build` | イメージビルド |
| `docker-compose up` | `podman-compose up` | Composeで起動 |
| `docker exec` | `podman exec` | コンテナ内でコマンド実行 |

### エイリアスの設定（オプション）

Dockerコマンドに慣れている場合、エイリアスを設定できます：

```bash
# ~/.bashrc または ~/.zshrc に追加
alias docker=podman
alias docker-compose=podman-compose
```

## トラブルシューティング

### ポート権限エラー

Rootlessモードで1024以下のポートを使用する場合：

```bash
# ポート範囲を設定（Linux）
echo 'net.ipv4.ip_unprivileged_port_start=80' | sudo tee /etc/sysctl.d/podman-ports.conf
sudo sysctl --system
```

### ボリュームの権限問題

```bash
# SELinux使用時（Fedora/RHEL）
# podman-compose.ymlのボリュームに :z フラグを追加
volumes:
  - ./backend:/app:z
```

### コンテナが起動しない

```bash
# ログを確認
podman logs <container-name>

# 詳細情報を確認
podman inspect <container-name>

# イベントログを確認
podman events
```

### Podman Machine（macOS）

```bash
# Machineの状態確認
podman machine list

# Machineの再起動
podman machine stop
podman machine start

# Machineの削除と再作成
podman machine rm
podman machine init
podman machine start
```

## パフォーマンス最適化

### イメージのキャッシュ

```bash
# ビルドキャッシュを活用
podman build --cache-from dx-modeler-api:latest -t dx-modeler-api:new .
```

### マルチステージビルド

Dockerfileでマルチステージビルドを使用してイメージサイズを削減：

```dockerfile
# ビルドステージ
FROM python:3.11-slim AS builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

# 実行ステージ
FROM python:3.11-slim
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . .
ENV PATH=/root/.local/bin:$PATH
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0"]
```

## セキュリティベストプラクティス

1. **Rootlessモードを使用**
   ```bash
   podman-compose up -d
   ```

2. **最小権限の原則**
   ```yaml
   # podman-compose.yml
   services:
     api:
       cap_drop:
         - ALL
       cap_add:
         - NET_BIND_SERVICE
   ```

3. **読み取り専用ルートファイルシステム**
   ```yaml
   services:
     api:
       read_only: true
       tmpfs:
         - /tmp
   ```

4. **定期的なイメージ更新**
   ```bash
   # ベースイメージを更新
   podman pull docker.io/library/python:3.11-slim
   make rebuild
   ```

## 参考リンク

- [Podman公式サイト](https://podman.io/)
- [Podman Documentation](https://docs.podman.io/)
- [podman-compose GitHub](https://github.com/containers/podman-compose)
- [Podman Tutorial](https://github.com/containers/podman/blob/main/docs/tutorials/podman_tutorial.md)

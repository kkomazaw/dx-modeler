# DX-Modeler 開発計画書

## 1. ドキュメント情報

**バージョン**: 1.0
**作成日**: 2026-04-30
**作成者**: DX-Modeler開発チーム
**ステータス**: Draft
**参照ドキュメント**: REQUIREMENTS.md, DESIGN.md

---

## 2. プロジェクト概要

### 2.1 プロジェクト目標
DXリーダーが企業のデジタル戦略から実行計画まで、包括的なデリバリーモデルを設計・管理できるツールを開発する。NotebookLMの成功事例とClaude Codeを連携させ、実践的なガイダンスを提供する。

### 2.2 主要な成果物
- Webベースのデリバリーモデル設計ツール
- NotebookLM連携機能
- Claude Code統合によるAI支援機能
- 包括的なドキュメント・テスト

### 2.3 開発期間
**全体**: 6ヶ月（2026年5月 〜 2026年10月）
- Phase 1 (MVP): 2ヶ月
- Phase 2 (コア機能): 2ヶ月
- Phase 3 (高度な機能): 1ヶ月
- Phase 4 (最適化): 1ヶ月

---

## 3. 開発体制

### 3.1 チーム構成

| 役割 | 人数 | 主な責任 |
|------|------|----------|
| プロジェクトマネージャー | 1名 | 全体管理、ステークホルダー調整 |
| テックリード | 1名 | アーキテクチャ設計、技術的意思決定 |
| バックエンドエンジニア | 2名 | API開発、NotebookLM/Claude連携 |
| フロントエンドエンジニア | 2名 | React UI開発、UX実装 |
| フルスタックエンジニア | 1名 | 統合作業、補完開発 |
| QAエンジニア | 1名 | テスト計画、品質保証 |
| UX/UIデザイナー | 1名 | デザインシステム、ユーザー体験 |

**合計**: 9名

### 3.2 開発プロセス
- **方法論**: アジャイル開発（スクラム）
- **スプリント期間**: 2週間
- **リリースサイクル**: フェーズごとにリリース

### 3.3 コミュニケーション
- **デイリースタンドアップ**: 毎朝10:00 (15分)
- **スプリントプランニング**: スプリント初日
- **スプリントレビュー**: スプリント最終日
- **レトロスペクティブ**: スプリント最終日

---

## 4. 開発フェーズとスケジュール

### Phase 1: MVP開発（2026年5月 〜 2026年6月）
**期間**: 8週間（4スプリント）
**目標**: 基本機能の実装とNotebookLM連携の実証

#### Sprint 1-2（Week 1-4）: 基盤構築
**Week 1-2: 環境構築とアーキテクチャ実装**
- [x] 開発環境セットアップ
  - Podman環境構築
  - PostgreSQL/Redis セットアップ
  - Makefile作成（便利な操作コマンド）
  - CI/CDパイプライン構築（GitHub Actions）
- [ ] バックエンド基盤実装
  - FastAPIプロジェクト構築
  - データベーススキーマ実装（users, organizations, digital_strategies）
  - 認証・認可機能（JWT実装）
  - APIミドルウェア（ロギング、エラーハンドリング）
- [ ] フロントエンド基盤実装
  - Reactプロジェクト構築（Vite + TypeScript）
  - ルーティング設定（React Router）
  - 状態管理セットアップ（Zustand）
  - 認証フロー実装

**Week 3-4: NotebookLM連携実装**
- [ ] NotebookLM統合層開発
  - NotebookLM Clientクラス実装（`app/integrations/notebooklm/client.py`）
  - APIリクエスト/レスポンス処理
  - エラーハンドリングとリトライロジック
  - レート制限実装
- [ ] キャッシュ戦略実装
  - Redisキャッシュ実装
  - キャッシュキー生成ロジック
  - TTL管理
- [ ] 単体テスト作成
  - NotebookLM Client テスト
  - モック実装

#### Sprint 3-4（Week 5-8）: コア機能実装
**Week 5-6: 戦略管理機能**
- [ ] バックエンドAPI開発
  - 戦略CRUD API実装（`/api/v1/strategies`）
  - OKR CRUD API実装（`/api/v1/okrs`）
  - Key Results API実装
  - バリデーション実装（Pydantic schemas）
- [ ] フロントエンド実装
  - 戦略一覧画面（StrategyList）
  - 戦略作成/編集フォーム（StrategyForm）
  - OKRボード画面（OKRBoard）
  - 進捗表示コンポーネント

**Week 7-8: Claude連携とMVP完成**
- [ ] Claude統合実装
  - Claude Clientクラス実装（`app/integrations/claude/client.py`）
  - プロンプトテンプレート作成
  - コスト追跡機能実装
- [ ] AIサービス実装
  - 統合AIサービス（`app/services/ai_service.py`）
  - NotebookLM + Claude連携フロー
  - AIアシスタントUI実装
- [ ] MVP統合テスト
  - E2Eテストシナリオ作成
  - パフォーマンステスト
  - セキュリティテスト

**Phase 1 成果物**:
- 動作するMVPアプリケーション
- 戦略・OKR管理機能
- NotebookLM/Claude連携機能
- 基本的なテストカバレッジ（60%以上）

---

### Phase 2: コア機能拡張（2026年7月 〜 2026年8月）
**期間**: 8週間（4スプリント）
**目標**: イニシアチブ、システムポートフォリオ、KPI管理の実装

#### Sprint 5-6（Week 9-12）: イニシアチブ・エピック管理
**Week 9-10: イニシアチブ管理**
- [ ] データベーススキーマ拡張
  - initiatives, epics, user_stories テーブル実装
  - リレーション設定
  - マイグレーションスクリプト
- [ ] バックエンドAPI開発
  - イニシアチブCRUD API（`/api/v1/initiatives`）
  - エピックCRUD API（`/api/v1/epics`）
  - ユーザーストーリーAPI
  - 依存関係管理API
- [ ] フロントエンド実装
  - イニシアチブ一覧・詳細画面
  - エピック管理画面
  - 依存関係可視化（グラフ表示）
  - ドラッグ&ドロップによる優先順位変更

**Week 11-12: ワークストリーム管理**
- [ ] ワークストリーム機能実装
  - workstreams, workstream_epics テーブル
  - ワークストリームCRUD API
  - キャパシティ管理ロジック
- [ ] フロントエンド実装
  - ワークストリーム管理画面
  - チーム割り当て機能
  - キャパシティ可視化

#### Sprint 7-8（Week 13-16）: システムポートフォリオ・KPI
**Week 13-14: システムポートフォリオ管理**
- [ ] システムポートフォリオ実装
  - systems, system_initiatives テーブル
  - システムCRUD API（`/api/v1/systems`）
  - ポートフォリオ分析API
  - 技術負債スコアリング実装
- [ ] フロントエンド実装
  - システム一覧・詳細画面
  - ポートフォリオマトリクス表示
  - 技術負債ヒートマップ
  - モダナイゼーション計画表示

**Week 15-16: KPI管理とダッシュボード**
- [ ] KPI機能実装
  - kpis, kpi_measurements テーブル
  - KPI CRUD API（`/api/v1/kpis`）
  - 測定値記録API
  - トレンド分析API
  - ダッシュボードデータ集計API
- [ ] ダッシュボード実装
  - メインダッシュボード画面
  - KPIウィジェット（チャート表示）
  - リアルタイム更新機能
  - カスタマイズ可能なレイアウト

**Phase 2 成果物**:
- イニシアチブ・エピック管理機能
- システムポートフォリオ管理機能
- KPI管理とダッシュボード
- テストカバレッジ 70%以上

---

### Phase 3: 高度な機能（2026年9月）
**期間**: 4週間（2スプリント）
**目標**: 人材配置、ユーザーリサーチ、課題管理の実装

#### Sprint 9-10（Week 17-20）
**Week 17-18: 人材配置管理**
- [ ] チーム・メンバー管理
  - teams, members, skills, member_skills テーブル
  - チームCRUD API（`/api/v1/teams`）
  - メンバー管理API
  - スキルマトリクスAPI
- [ ] フロントエンド実装
  - チーム管理画面
  - スキルマトリクス表示
  - キャパシティプランニング画面
  - チーム編成最適化提案（AI活用）

**Week 19-20: ユーザーリサーチ・課題管理**
- [ ] ユーザーリサーチ機能
  - user_researches, insights, personas テーブル
  - リサーチCRUD API（`/api/v1/researches`）
  - インサイト管理API
  - ペルソナ管理API
- [ ] 課題管理機能
  - issues, solutions テーブル
  - 課題CRUD API（`/api/v1/issues`）
  - 解決策管理API
  - 根本原因分析支援（AI活用）
- [ ] フロントエンド実装
  - リサーチ管理画面
  - インサイト収集・分析画面
  - 課題管理ボード
  - 解決策提案画面

**Phase 3 成果物**:
- 人材配置管理機能
- ユーザーリサーチ機能
- 課題・解決策管理機能
- テストカバレッジ 75%以上

---

### Phase 4: 最適化と拡張（2026年10月）
**期間**: 4週間（2スプリント）
**目標**: 振り返り機能、パフォーマンス最適化、外部連携

#### Sprint 11（Week 21-22）: 振り返りとナレッジベース
**Week 21-22**
- [ ] 振り返り機能
  - retrospectives, action_items テーブル
  - 振り返りCRUD API（`/api/v1/retrospectives`）
  - アクションアイテム追跡
- [ ] ナレッジベース
  - knowledge_articles, knowledge_links テーブル
  - ナレッジ検索API（全文検索）
  - タグ管理
  - AIによるナレッジ推奨
- [ ] フロントエンド実装
  - 振り返り管理画面
  - ナレッジベース検索・閲覧画面
  - ナレッジ投稿画面

#### Sprint 12（Week 23-24）: 最適化とリリース準備
**Week 23: パフォーマンス最適化**
- [ ] データベース最適化
  - インデックス最適化
  - クエリチューニング
  - パーティショニング実装（kpi_measurements）
  - マテリアライズドビュー作成
- [ ] キャッシュ戦略最適化
  - キャッシュヒット率分析
  - キャッシュウォーミング実装
- [ ] フロントエンド最適化
  - コード分割（React.lazy）
  - 画像最適化
  - バンドルサイズ削減
  - パフォーマンス監視実装

**Week 24: リリース準備**
- [ ] セキュリティ監査
  - 脆弱性スキャン
  - ペネトレーションテスト
  - セキュリティヘッダー設定
- [ ] ドキュメント整備
  - APIドキュメント（OpenAPI/Swagger）
  - ユーザーマニュアル
  - 運用ガイド
  - デプロイメントガイド
- [ ] プロダクション環境準備
  - Kubernetes設定
  - モニタリング設定（Prometheus/Grafana）
  - ログ集約（ELKスタック）
  - バックアップ設定

**Phase 4 成果物**:
- 完全な機能セット
- 最適化されたパフォーマンス
- プロダクション対応システム
- 包括的なドキュメント
- テストカバレッジ 80%以上

---

## 5. 技術実装計画

### 5.1 バックエンド実装タスク

#### 5.1.1 アーキテクチャ実装
```
app/
├── api/v1/          # APIエンドポイント（Week 1-2）
├── domain/          # ドメインモデル（Week 2-3）
├── services/        # ビジネスロジック（Week 3-16）
├── integrations/    # 外部連携（Week 3-4, 7-8）
├── infrastructure/  # インフラ層（Week 1-2）
└── core/           # 共通機能（Week 1-2）
```

#### 5.1.2 API開発優先順位
1. **認証API**（Week 1-2）
2. **戦略・OKR API**（Week 5-6）
3. **イニシアチブ・エピックAPI**（Week 9-12）
4. **システムポートフォリオAPI**（Week 13-14）
5. **KPI・ダッシュボードAPI**（Week 15-16）
6. **チーム・人材API**（Week 17-18）
7. **リサーチ・課題API**（Week 19-20）
8. **振り返り・ナレッジAPI**（Week 21-22）

#### 5.1.3 データベースマイグレーション計画
| Phase | Tables | Migration Script |
|-------|--------|------------------|
| Phase 1 | users, organizations, digital_strategies, okrs, key_results | `001_initial_schema.sql` |
| Phase 2 | initiatives, epics, user_stories, workstreams, systems, kpis | `002_core_features.sql` |
| Phase 3 | teams, members, skills, user_researches, issues, solutions | `003_advanced_features.sql` |
| Phase 4 | retrospectives, knowledge_articles | `004_optimization.sql` |

### 5.2 フロントエンド実装タスク

#### 5.2.1 コンポーネント開発順序
1. **共通コンポーネント**（Week 1-4）
   - Layout, Button, Input, Table, Modal
   - チャートコンポーネント（Chart.js / Recharts）
2. **戦略・OKR画面**（Week 5-6）
3. **イニシアチブ・エピック画面**（Week 9-12）
4. **ダッシュボード画面**（Week 15-16）
5. **チーム・人材画面**（Week 17-18）
6. **その他画面**（Week 19-22）

#### 5.2.2 状態管理設計
```typescript
// Zustand stores
- authStore: 認証状態
- strategyStore: 戦略管理
- okrStore: OKR管理
- initiativeStore: イニシアチブ管理
- kpiStore: KPI管理
- teamStore: チーム管理
- uiStore: UI状態（モーダル、通知等）
```

### 5.3 AI連携実装タスク

#### NotebookLM連携（Week 3-4）
- [ ] NotebookLM Client実装
- [ ] クエリ最適化
- [ ] レスポンスパース処理
- [ ] キャッシュ実装

#### Claude連携（Week 7-8）
- [ ] Claude Client実装
- [ ] プロンプトエンジニアリング
- [ ] ストリーミング対応
- [ ] コスト最適化

#### AI統合サービス（Week 8）
- [ ] 統合AIサービス実装
- [ ] コンテキスト構築ロジック
- [ ] レスポンス統合処理

---

## 6. 品質保証計画

### 6.1 テスト戦略

#### 6.1.1 ユニットテスト
- **カバレッジ目標**: 80%以上
- **ツール**: pytest（バックエンド）、Vitest（フロントエンド）
- **実施タイミング**: 各機能実装と同時
- **責任者**: 各担当エンジニア

**テスト項目例**:
- ドメインロジックのテスト
- APIエンドポイントのテスト
- バリデーションのテスト
- Reactコンポーネントのテスト

#### 6.1.2 統合テスト
- **カバレッジ目標**: 主要フロー100%
- **ツール**: pytest + httpx（API）、React Testing Library（UI）
- **実施タイミング**: スプリント終了時
- **責任者**: QAエンジニア + 開発者

**テスト項目例**:
- API統合テスト
- データベーストランザクションテスト
- 外部API連携テスト（NotebookLM、Claude）

#### 6.1.3 E2Eテスト
- **カバレッジ目標**: クリティカルパス100%
- **ツール**: Playwright
- **実施タイミング**: Phase終了時
- **責任者**: QAエンジニア

**テストシナリオ例**:
1. ユーザー登録 → ログイン → 戦略作成 → OKR設定
2. イニシアチブ作成 → エピック追加 → 進捗更新
3. AIアシスタントでの問い合わせ → ナレッジ保存

#### 6.1.4 パフォーマンステスト
- **ツール**: Locust（負荷テスト）、Lighthouse（フロントエンド）
- **実施タイミング**: Phase 2, 4
- **目標**:
  - 同時接続100ユーザー対応
  - API応答時間 < 2秒
  - ページロード時間 < 3秒

#### 6.1.5 セキュリティテスト
- **ツール**: OWASP ZAP、Bandit
- **実施タイミング**: Phase 4（Week 24）
- **チェック項目**:
  - SQLインジェクション
  - XSS
  - CSRF
  - 認証・認可の検証
  - APIレート制限

### 6.2 コードレビュー
- **プロセス**: GitHub Pull Request
- **レビュアー**: 最低2名（テックリード + 1名）
- **チェックリスト**:
  - コーディング規約準拠
  - テストカバレッジ
  - セキュリティ考慮
  - パフォーマンス考慮
  - ドキュメント更新

### 6.3 CI/CD
```yaml
# GitHub Actions ワークフロー
1. コミット時:
   - リント実行（flake8, ESLint）
   - ユニットテスト実行
   - コードカバレッジチェック

2. PR作成時:
   - 統合テスト実行
   - セキュリティスキャン
   - ビルドテスト

3. マージ時（main）:
   - E2Eテスト実行
   - Dockerイメージビルド
   - 開発環境デプロイ

4. リリースタグ時:
   - プロダクションビルド
   - デプロイ実行
```

---

## 7. リソース計画

### 7.1 人的リソース配分

| Phase | PM | TL | BE | FE | FS | QA | UX | 合計工数（人日） |
|-------|----|----|----|----|----|----|----|----|
| Phase 1 (8週) | 40 | 40 | 80 | 80 | 40 | 20 | 20 | 320 |
| Phase 2 (8週) | 40 | 40 | 80 | 80 | 40 | 30 | 10 | 320 |
| Phase 3 (4週) | 20 | 20 | 40 | 40 | 20 | 20 | 5 | 165 |
| Phase 4 (4週) | 20 | 20 | 40 | 40 | 20 | 30 | 5 | 175 |
| **合計** | **120** | **120** | **240** | **240** | **120** | **100** | **40** | **980** |

### 7.2 インフラリソース

#### 開発環境
- **サーバー**: AWS/GCP（開発用）
  - EC2/Compute Engine: t3.medium x 2
  - RDS/Cloud SQL: PostgreSQL 15（db.t3.small）
  - ElastiCache/Memorystore: Redis（cache.t3.micro）
- **コスト見積**: $300/月

#### ステージング環境
- **サーバー**: 本番相当
  - Application: t3.large x 2
  - Database: db.t3.medium
  - Cache: cache.t3.small
- **コスト見積**: $500/月

#### 本番環境（Phase 4以降）
- **サーバー**:
  - Application: t3.large x 3（Auto Scaling）
  - Database: db.r5.large（Multi-AZ）
  - Cache: cache.r5.large
  - CDN: CloudFront/Cloud CDN
- **コスト見積**: $1,200/月

### 7.3 外部サービスコスト

| サービス | 用途 | 月額コスト見積 |
|----------|------|----------------|
| NotebookLM API | AI連携 | $200-500 |
| Claude API (Anthropic) | AI生成 | $300-800 |
| GitHub | リポジトリ・CI/CD | $0（無料枠） |
| Figma | デザイン | $45（3ライセンス） |
| Sentry | エラー監視 | $26（チームプラン） |
| **合計** | | **$571-1,371** |

### 7.4 開発ツール

| ツール | 用途 | ライセンス |
|--------|------|------------|
| Visual Studio Code | IDE | 無料 |
| PyCharm Professional | Python IDE | $89/年 x 2 |
| Postman | API開発 | 無料 |
| DBeaver | DB管理 | 無料 |
| Docker Desktop | コンテナ | 無料 |

---

## 8. リスク管理

### 8.1 リスク一覧と対策

| ID | リスク | 影響度 | 発生確率 | 対策 | 担当 |
|----|--------|--------|----------|------|------|
| R1 | NotebookLM API仕様変更 | 高 | 中 | 抽象化層実装、モック対応 | テックリード |
| R2 | Claude APIコスト超過 | 中 | 高 | キャッシュ強化、使用量監視 | PM |
| R3 | スケジュール遅延 | 高 | 中 | バッファ確保、優先順位管理 | PM |
| R4 | キーメンバー離脱 | 高 | 低 | ドキュメント整備、ペアプロ | PM |
| R5 | パフォーマンス問題 | 中 | 中 | 早期パフォーマンステスト | QA |
| R6 | セキュリティ脆弱性 | 高 | 低 | セキュリティレビュー、定期スキャン | テックリード |
| R7 | ユーザー要件変更 | 中 | 高 | アジャイル対応、早期フィードバック | PM |
| R8 | 外部API障害 | 中 | 低 | リトライロジック、フォールバック | BE |

### 8.2 リスク監視
- **頻度**: 週次スプリントレビューで確認
- **エスカレーション**: 影響度「高」リスクが顕在化した場合は即座にPMへ報告

---

## 9. コミュニケーション計画

### 9.1 定例会議

| 会議名 | 頻度 | 参加者 | 時間 | 目的 |
|--------|------|--------|------|------|
| デイリースタンドアップ | 毎日 | 開発チーム全員 | 15分 | 進捗共有、ブロッカー特定 |
| スプリントプランニング | 2週間毎 | 開発チーム全員 | 2時間 | スプリント計画 |
| スプリントレビュー | 2週間毎 | チーム+ステークホルダー | 1時間 | デモ、フィードバック |
| レトロスペクティブ | 2週間毎 | 開発チーム全員 | 1時間 | プロセス改善 |
| 技術レビュー会 | 週次 | テックリード+エンジニア | 1時間 | 技術的課題検討 |
| ステークホルダー報告 | 月次 | PM+ステークホルダー | 30分 | 進捗報告 |

### 9.2 ドキュメント管理
- **場所**: GitHub Wiki + Notion
- **更新頻度**:
  - 設計ドキュメント: 機能追加時
  - API仕様: リリース時
  - 議事録: 会議後24時間以内

### 9.3 コミュニケーションツール
- **Slack**: 日常コミュニケーション
  - #dx-modeler-dev: 開発全般
  - #dx-modeler-qa: QA関連
  - #dx-modeler-alerts: CI/CD通知
- **GitHub**: コードレビュー、Issue管理
- **Figma**: デザインレビュー
- **Notion**: ドキュメント集約

---

## 10. 成果物一覧

### 10.1 コード成果物
- [ ] バックエンドアプリケーション（FastAPI）
- [ ] フロントエンドアプリケーション（React + TypeScript）
- [ ] データベースマイグレーションスクリプト
- [ ] Dockerfiles & docker-compose.yml
- [ ] Kubernetes設定ファイル
- [ ] CI/CDパイプライン設定

### 10.2 ドキュメント成果物
- [ ] API仕様書（OpenAPI/Swagger）
- [ ] データベース設計書（ER図含む）
- [ ] システムアーキテクチャドキュメント
- [ ] ユーザーマニュアル
- [ ] 運用マニュアル
- [ ] デプロイメントガイド
- [ ] テスト計画書・テストレポート

### 10.3 テスト成果物
- [ ] ユニットテストスイート
- [ ] 統合テストスイート
- [ ] E2Eテストスイート
- [ ] パフォーマンステストレポート
- [ ] セキュリティテストレポート

---

## 11. マイルストーン

| マイルストーン | 予定日 | 成果物 | 成功基準 |
|----------------|--------|--------|----------|
| M1: 開発環境完成 | 2026-05-14 (Week 2) | 開発環境、CI/CD | チーム全員が開発開始可能 |
| M2: NotebookLM連携動作 | 2026-05-28 (Week 4) | NotebookLM Client | API経由でデータ取得成功 |
| M3: MVP完成 | 2026-06-25 (Week 8) | 戦略・OKR管理機能 | エンドツーエンドで動作 |
| M4: Phase 2完成 | 2026-08-20 (Week 16) | イニシアチブ、KPI機能 | ダッシュボード表示可能 |
| M5: Phase 3完成 | 2026-09-17 (Week 20) | 人材、リサーチ機能 | 全主要機能動作 |
| M6: リリース準備完了 | 2026-10-15 (Week 24) | 最適化、ドキュメント | プロダクション展開可能 |

---

## 12. 品質基準

### 12.1 コード品質
- [ ] Pythonコード: flake8準拠、型ヒント使用
- [ ] TypeScriptコード: ESLint準拠、strict mode
- [ ] テストカバレッジ: 80%以上
- [ ] コードレビュー: 100%実施

### 12.2 パフォーマンス基準
- [ ] API応答時間: 95パーセンタイルで2秒以内
- [ ] ページロード時間: 3秒以内（Lighthouse スコア > 90）
- [ ] データベースクエリ: 100ms以内（複雑なクエリ除く）

### 12.3 セキュリティ基準
- [ ] OWASP Top 10 脆弱性: 0件
- [ ] パスワードハッシュ: bcrypt使用
- [ ] API認証: JWT + HTTPS
- [ ] CORS設定: 適切に設定

### 12.4 可用性基準
- [ ] 稼働率: 99.5%以上（Phase 4以降）
- [ ] バックアップ: 日次自動実行
- [ ] リカバリー: RPO 24h、RTO 4h

---

## 13. デプロイメント計画

### 13.1 環境構成

| 環境 | 用途 | デプロイタイミング | URL例 |
|------|------|-------------------|-------|
| 開発 (dev) | 開発・テスト | コミット毎 | dev.dx-modeler.internal |
| ステージング (staging) | 統合テスト | スプリント終了時 | staging.dx-modeler.com |
| 本番 (production) | 本番運用 | Phase終了時 | app.dx-modeler.com |

### 13.2 デプロイフロー
```
1. 開発者がfeatureブランチにコミット
   ↓
2. PR作成 → CI実行（テスト、ビルド）
   ↓
3. コードレビュー → 承認
   ↓
4. mainブランチにマージ → 開発環境自動デプロイ
   ↓
5. スプリント終了 → ステージング環境デプロイ（手動承認）
   ↓
6. Phase完了 → 本番環境デプロイ（手動承認、Blue-Green）
```

### 13.3 ロールバック戦略
- **方法**: Kubernetes Deployment履歴からロールバック
- **トリガー**: エラー率が閾値超過、重大なバグ発見
- **実行時間**: 5分以内

---

## 14. モニタリング・ロギング

### 14.1 モニタリング項目

| 項目 | ツール | アラート条件 |
|------|--------|--------------|
| アプリケーションメトリクス | Prometheus | エラー率 > 5% |
| レスポンスタイム | Prometheus | 95パーセンタイル > 3秒 |
| CPU/メモリ使用率 | Grafana | 使用率 > 80% |
| データベース接続 | PostgreSQL metrics | 接続数 > 80% |
| AI API使用量 | カスタムメトリクス | コスト > 予算120% |
| エラー追跡 | Sentry | Critical error発生時 |

### 14.2 ログ管理
- **形式**: JSON構造化ログ
- **保存期間**:
  - アプリケーションログ: 30日
  - アクセスログ: 90日
  - 監査ログ: 1年
- **ツール**: ELKスタック（Elasticsearch, Logstash, Kibana）

---

## 15. 次のステップ

### 15.1 Phase 1開始前の準備（Week 0）
- [x] 開発チーム確定
- [x] 開発環境準備（Podman、ハードウェア、アカウント）
- [ ] NotebookLM API アクセス権取得
- [ ] Claude API キー取得
- [x] GitHubリポジトリ作成（想定）
- [ ] Slack ワークスペース準備
- [ ] キックオフミーティング開催

#### Podman環境セットアップ
- [x] Podmanインストール
- [x] podman-composeインストール
- [x] Makefile作成
- [x] 開発用compose設定

### 15.2 継続的改善
- スプリントごとにベロシティ測定
- 技術的負債の定期的な見直し
- ユーザーフィードバックの収集と反映
- パフォーマンス改善の継続

---

## 16. 承認

| 役割 | 氏名 | 承認日 | 署名 |
|------|------|--------|------|
| プロジェクトマネージャー | | | |
| テックリード | | | |
| ステークホルダー | | | |

---

**ドキュメント管理**:
- **バージョン**: 1.0
- **最終更新日**: 2026-04-30
- **次回レビュー予定**: 2026-05-07（Phase 1開始後）
- **変更履歴**:
  - v1.0 (2026-04-30): 初版作成

---

## 付録A: 技術スタック詳細

### バックエンド
- **言語**: Python 3.11+
- **フレームワーク**: FastAPI 0.104+
- **ORM**: SQLAlchemy 2.0+
- **バリデーション**: Pydantic 2.0+
- **認証**: python-jose (JWT)
- **パスワードハッシュ**: passlib + bcrypt
- **非同期HTTP**: httpx
- **リトライ**: tenacity
- **テスト**: pytest, pytest-asyncio, pytest-cov

### フロントエンド
- **言語**: TypeScript 5.0+
- **フレームワーク**: React 18+
- **ビルドツール**: Vite 5.0+
- **状態管理**: Zustand
- **ルーティング**: React Router 6+
- **UIライブラリ**: Material-UI v5
- **チャート**: Recharts
- **フォーム**: React Hook Form + Zod
- **HTTPクライアント**: Axios
- **テスト**: Vitest, React Testing Library, Playwright

### インフラ
- **データベース**: PostgreSQL 15+
- **キャッシュ**: Redis 7+
- **コンテナ**: Docker, docker-compose
- **オーケストレーション**: Kubernetes
- **CI/CD**: GitHub Actions
- **モニタリング**: Prometheus, Grafana
- **ログ**: ELKスタック
- **エラー追跡**: Sentry

### AI連携
- **NotebookLM**: Python API Client
- **Claude**: Anthropic Python SDK

---

## 付録B: ディレクトリ構造

```
dx-modeler/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── __init__.py
│   │   │       ├── auth.py
│   │   │       ├── strategy.py
│   │   │       ├── okr.py
│   │   │       ├── initiative.py
│   │   │       ├── portfolio.py
│   │   │       ├── kpi.py
│   │   │       ├── team.py
│   │   │       ├── research.py
│   │   │       └── analytics.py
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   ├── value_objects/
│   │   │   └── repositories/
│   │   ├── services/
│   │   │   ├── strategy_service.py
│   │   │   ├── okr_service.py
│   │   │   ├── ai_service.py
│   │   │   └── ...
│   │   ├── integrations/
│   │   │   ├── notebooklm/
│   │   │   │   ├── client.py
│   │   │   │   ├── adapter.py
│   │   │   │   └── cache.py
│   │   │   └── claude/
│   │   │       ├── client.py
│   │   │       ├── prompts.py
│   │   │       └── cost_tracker.py
│   │   ├── infrastructure/
│   │   │   ├── database/
│   │   │   ├── cache/
│   │   │   └── messaging/
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   ├── logging.py
│   │   │   └── exceptions.py
│   │   ├── schemas/
│   │   ├── middleware/
│   │   └── main.py
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── e2e/
│   ├── migrations/
│   ├── requirements.txt
│   ├── Dockerfile
│   └── pytest.ini
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── strategy/
│   │   │   ├── okr/
│   │   │   ├── initiative/
│   │   │   ├── portfolio/
│   │   │   ├── team/
│   │   │   └── analytics/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── store/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── tests/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── Dockerfile
├── k8s/
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── ingress.yaml
│   └── configmap.yaml
├── .github/
│   └── workflows/
│       ├── backend-ci.yml
│       ├── frontend-ci.yml
│       └── deploy.yml
├── docs/
│   ├── api/
│   ├── architecture/
│   └── user-guide/
├── docker-compose.yml
├── CLAUDE.md
├── REQUIREMENTS.md
├── DESIGN.md
├── DEVELOPMENT_PLAN.md
└── README.md
```

---

**以上、DX-Modeler開発計画書**

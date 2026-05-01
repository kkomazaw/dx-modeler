# DX-Modeler 設計書

## 1. ドキュメント情報

**バージョン**: 1.0
**最終更新日**: 2026-04-30
**作成者**: DX-Modeler開発チーム
**ステータス**: Draft
**参照**: REQUIREMENTS.md

---

## 2. システムアーキテクチャ

### 2.1 全体アーキテクチャ

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  React SPA   │  │  TypeScript  │  │  Material-UI │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │ HTTPS/REST
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway Layer                         │
│  ┌──────────────────────────────────────────────────┐       │
│  │  Nginx / Kong API Gateway                        │       │
│  │  - Rate Limiting  - Authentication  - CORS       │       │
│  └──────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer (FastAPI)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Strategy │  │Initiative│  │Portfolio │  │Analytics │   │
│  │ Service  │  │ Service  │  │ Service  │  │ Service  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   OKR    │  │   KPI    │  │  Team    │  │ Research │   │
│  │ Service  │  │ Service  │  │ Service  │  │ Service  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Integration  │  │   Data       │  │   Cache      │
│   Layer      │  │   Layer      │  │   Layer      │
│              │  │              │  │              │
│ ┌──────────┐ │  │ ┌──────────┐ │  │ ┌──────────┐ │
│ │NotebookLM│ │  │ │PostgreSQL│ │  │ │  Redis   │ │
│ │  Client  │ │  │ │          │ │  │ │          │ │
│ └──────────┘ │  │ └──────────┘ │  │ └──────────┘ │
│ ┌──────────┐ │  │ ┌──────────┐ │  │              │
│ │  Claude  │ │  │ │SQLAlchemy│ │  │              │
│ │  Client  │ │  │ │   ORM    │ │  │              │
│ └──────────┘ │  │ └──────────┘ │  │              │
└──────────────┘  └──────────────┘  └──────────────┘
```

### 2.2 レイヤー設計

#### 2.2.1 プレゼンテーション層
- **責務**: ユーザーインターフェース、ユーザー操作の処理
- **技術**: React 18+, TypeScript, Material-UI v5
- **主要コンポーネント**:
  - ダッシュボード
  - 戦略管理画面
  - OKR/KPI管理画面
  - システムポートフォリオ管理画面
  - レポート・分析画面

#### 2.2.2 APIゲートウェイ層
- **責務**: リクエストルーティング、認証、レート制限
- **技術**: Nginx + Kong API Gateway
- **機能**:
  - JWT認証
  - Rate Limiting（100 req/min/user）
  - CORS設定
  - APIバージョニング

#### 2.2.3 アプリケーション層
- **責務**: ビジネスロジック、ドメインモデル
- **技術**: FastAPI 0.104+, Python 3.10+
- **パターン**: Clean Architecture + DDD
- **構造**:
```
app/
├── api/              # APIエンドポイント
│   ├── v1/
│   │   ├── strategy.py
│   │   ├── okr.py
│   │   ├── initiative.py
│   │   ├── portfolio.py
│   │   ├── team.py
│   │   └── analytics.py
├── domain/           # ドメインモデル
│   ├── entities/
│   ├── value_objects/
│   └── repositories/
├── services/         # ビジネスロジック
│   ├── strategy_service.py
│   ├── okr_service.py
│   ├── initiative_service.py
│   └── analytics_service.py
├── integrations/     # 外部連携
│   ├── notebooklm/
│   │   ├── client.py
│   │   └── adapter.py
│   └── claude/
│       ├── client.py
│       └── adapter.py
├── infrastructure/   # インフラ層
│   ├── database/
│   ├── cache/
│   └── messaging/
└── core/            # 共通機能
    ├── config.py
    ├── security.py
    └── logging.py
```

#### 2.2.4 データ層
- **責務**: データ永続化、トランザクション管理
- **技術**: PostgreSQL 15+, SQLAlchemy 2.0+
- **パターン**: Repository Pattern

#### 2.2.5 統合層
- **責務**: 外部サービス連携
- **技術**: httpx（非同期HTTP）, tenacity（リトライ）
- **対象**:
  - NotebookLM API
  - Claude API（Anthropic）

---

## 3. データベース設計

### 3.1 ER図概要

```
┌─────────────────┐
│  organizations  │
└────────┬────────┘
         │
    ┌────┴────────────────────┬──────────────────┬───────────────┐
    ▼                         ▼                  ▼               ▼
┌────────────┐        ┌──────────────┐   ┌───────────┐   ┌──────────┐
│digital_    │        │ initiatives  │   │  teams    │   │ systems  │
│strategies  │        └──────┬───────┘   └─────┬─────┘   └────┬─────┘
└─────┬──────┘               │                 │              │
      │                      │                 │              │
 ┌────┴────┐           ┌─────┴─────┐     ┌─────┴──────┐      │
 ▼         ▼           ▼           ▼     ▼            ▼      │
┌────┐  ┌────┐    ┌────────┐  ┌────────────┐  ┌─────────┐   │
│okrs│  │kpis│    │ epics  │  │workstreams │  │ members │   │
└────┘  └────┘    └────┬───┘  └────────────┘  └─────────┘   │
                       │                                      │
                  ┌────┴────┐                                │
                  ▼         ▼                                ▼
           ┌──────────┐  ┌────────────┐         ┌──────────────────┐
           │user_     │  │user_       │         │system_initiative │
           │stories   │  │researches  │         │(junction)        │
           └──────────┘  └────────────┘         └──────────────────┘
```

### 3.2 テーブル定義

#### 3.2.1 organizations（組織）
```sql
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    industry VARCHAR(100),
    size VARCHAR(50),  -- small, medium, large, enterprise
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_organizations_name ON organizations(name);
CREATE INDEX idx_organizations_created_at ON organizations(created_at);
```

#### 3.2.2 digital_strategies（デジタル戦略）
```sql
CREATE TABLE digital_strategies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    vision TEXT NOT NULL,
    mission TEXT,
    maturity_level VARCHAR(50),  -- initial, developing, defined, managed, optimizing
    roadmap JSONB,  -- {phases: [{name, start, end, objectives}]}
    status VARCHAR(50) DEFAULT 'draft',  -- draft, active, archived
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),

    CONSTRAINT valid_dates CHECK (end_date >= start_date)
);

CREATE INDEX idx_strategies_org ON digital_strategies(organization_id);
CREATE INDEX idx_strategies_status ON digital_strategies(status);
```

#### 3.2.3 okrs（目標と主要結果）
```sql
CREATE TABLE okrs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    strategy_id UUID NOT NULL REFERENCES digital_strategies(id) ON DELETE CASCADE,
    parent_okr_id UUID REFERENCES okrs(id),  -- 階層構造のサポート
    objective TEXT NOT NULL,
    description TEXT,
    quarter VARCHAR(10),  -- 2024-Q1, 2024-Q2, etc.
    year INTEGER NOT NULL,
    owner_id UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'draft',  -- draft, active, completed, cancelled
    progress INTEGER DEFAULT 0,  -- 0-100
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_progress CHECK (progress BETWEEN 0 AND 100)
);

CREATE TABLE key_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    okr_id UUID NOT NULL REFERENCES okrs(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    metric_name VARCHAR(255) NOT NULL,
    baseline_value DECIMAL(15,2),
    target_value DECIMAL(15,2) NOT NULL,
    current_value DECIMAL(15,2) DEFAULT 0,
    unit VARCHAR(50),  -- %, count, revenue, etc.
    progress INTEGER DEFAULT 0,  -- 0-100
    due_date DATE,
    status VARCHAR(50) DEFAULT 'on_track',  -- on_track, at_risk, behind, completed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_okrs_strategy ON okrs(strategy_id);
CREATE INDEX idx_okrs_quarter ON okrs(quarter, year);
CREATE INDEX idx_key_results_okr ON key_results(okr_id);
```

#### 3.2.4 kpis（重要業績評価指標）
```sql
CREATE TABLE kpis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    strategy_id UUID REFERENCES digital_strategies(id) ON DELETE CASCADE,
    key_result_id UUID REFERENCES key_results(id),  -- OKRとの紐付け
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),  -- business, operational, technical, customer
    metric_type VARCHAR(50),  -- counter, gauge, rate, percentage
    baseline_value DECIMAL(15,2),
    target_value DECIMAL(15,2),
    current_value DECIMAL(15,2),
    unit VARCHAR(50),
    measurement_frequency VARCHAR(50),  -- daily, weekly, monthly, quarterly
    data_source VARCHAR(255),
    calculation_method TEXT,
    threshold_warning DECIMAL(15,2),
    threshold_critical DECIMAL(15,2),
    owner_id UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE kpi_measurements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kpi_id UUID NOT NULL REFERENCES kpis(id) ON DELETE CASCADE,
    value DECIMAL(15,2) NOT NULL,
    measured_at TIMESTAMP WITH TIME ZONE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_kpis_strategy ON kpis(strategy_id);
CREATE INDEX idx_kpis_key_result ON kpis(key_result_id);
CREATE INDEX idx_kpi_measurements_kpi ON kpi_measurements(kpi_id, measured_at DESC);
```

#### 3.2.5 initiatives（イニシアチブ）
```sql
CREATE TABLE initiatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    strategy_id UUID REFERENCES digital_strategies(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    business_value TEXT,
    priority INTEGER,  -- 1 (highest) to 10 (lowest)
    status VARCHAR(50) DEFAULT 'planned',  -- planned, active, on_hold, completed, cancelled
    investment_amount DECIMAL(15,2),
    expected_roi DECIMAL(10,2),
    risk_level VARCHAR(50),  -- low, medium, high, critical
    start_date DATE,
    end_date DATE,
    owner_id UUID REFERENCES users(id),
    dependencies JSONB,  -- [{initiative_id, type: 'blocks'/'blocked_by'}]
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_dates CHECK (end_date >= start_date),
    CONSTRAINT valid_priority CHECK (priority BETWEEN 1 AND 10)
);

CREATE INDEX idx_initiatives_org ON initiatives(organization_id);
CREATE INDEX idx_initiatives_strategy ON initiatives(strategy_id);
CREATE INDEX idx_initiatives_priority ON initiatives(priority, status);
```

#### 3.2.6 systems（システムポートフォリオ）
```sql
CREATE TABLE systems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),  -- core, supporting, innovation, legacy
    technology_stack JSONB,  -- {languages: [], frameworks: [], databases: []}
    deployment_type VARCHAR(50),  -- on_premise, cloud, hybrid
    cloud_provider VARCHAR(50),  -- aws, azure, gcp, etc.
    business_criticality VARCHAR(50),  -- low, medium, high, critical
    technical_debt_score INTEGER,  -- 0-100
    modernization_priority VARCHAR(50),  -- low, medium, high
    annual_cost DECIMAL(15,2),
    users_count INTEGER,
    health_status VARCHAR(50),  -- healthy, warning, critical
    last_major_update DATE,
    eol_date DATE,  -- end of life
    owner_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_debt_score CHECK (technical_debt_score BETWEEN 0 AND 100)
);

-- システムとイニシアチブの多対多リレーション
CREATE TABLE system_initiatives (
    system_id UUID REFERENCES systems(id) ON DELETE CASCADE,
    initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50),  -- replacement, integration, enhancement, retirement
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (system_id, initiative_id)
);

CREATE INDEX idx_systems_org ON systems(organization_id);
CREATE INDEX idx_systems_category ON systems(category);
CREATE INDEX idx_systems_criticality ON systems(business_criticality);
```

#### 3.2.7 epics（エピック）
```sql
CREATE TABLE epics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    initiative_id UUID NOT NULL REFERENCES initiatives(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    business_value TEXT,
    acceptance_criteria TEXT,
    priority INTEGER,
    status VARCHAR(50) DEFAULT 'backlog',  -- backlog, ready, in_progress, done, cancelled
    story_points INTEGER,
    estimated_hours DECIMAL(10,2),
    actual_hours DECIMAL(10,2),
    start_date DATE,
    target_date DATE,
    completion_date DATE,
    owner_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    epic_id UUID NOT NULL REFERENCES epics(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    user_role VARCHAR(100),  -- as a...
    goal TEXT,  -- I want to...
    benefit TEXT,  -- so that...
    acceptance_criteria TEXT,
    priority INTEGER,
    story_points INTEGER,
    status VARCHAR(50) DEFAULT 'backlog',
    assigned_to UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_epics_initiative ON epics(initiative_id);
CREATE INDEX idx_epics_status ON epics(status);
CREATE INDEX idx_user_stories_epic ON user_stories(epic_id);
```

#### 3.2.8 workstreams（ワークストリーム）
```sql
CREATE TABLE workstreams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    objective TEXT,
    deliverables JSONB,  -- [{name, description, due_date}]
    status VARCHAR(50) DEFAULT 'planned',
    start_date DATE,
    end_date DATE,
    lead_id UUID REFERENCES users(id),
    budget DECIMAL(15,2),
    actual_cost DECIMAL(15,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ワークストリームとエピックの多対多リレーション
CREATE TABLE workstream_epics (
    workstream_id UUID REFERENCES workstreams(id) ON DELETE CASCADE,
    epic_id UUID REFERENCES epics(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (workstream_id, epic_id)
);

CREATE INDEX idx_workstreams_org ON workstreams(organization_id);
CREATE INDEX idx_workstreams_status ON workstreams(status);
```

#### 3.2.9 teams（チーム）
```sql
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    team_type VARCHAR(50),  -- stream_aligned, platform, enabling, complicated_subsystem
    mission TEXT,
    capacity_points INTEGER,  -- スプリントごとのポイント
    location VARCHAR(100),
    timezone VARCHAR(50),
    lead_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    team_id UUID REFERENCES teams(id),
    role VARCHAR(100),  -- developer, designer, pm, architect, etc.
    allocation_percentage INTEGER DEFAULT 100,  -- 0-100
    join_date DATE,
    leave_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_allocation CHECK (allocation_percentage BETWEEN 0 AND 100)
);

CREATE TABLE skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(50),  -- technical, domain, soft_skill
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE member_skills (
    member_id UUID REFERENCES members(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE CASCADE,
    proficiency_level INTEGER,  -- 1-5
    years_of_experience DECIMAL(4,2),
    last_used_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (member_id, skill_id),

    CONSTRAINT valid_proficiency CHECK (proficiency_level BETWEEN 1 AND 5)
);

-- チームとワークストリームの多対多リレーション
CREATE TABLE team_workstreams (
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    workstream_id UUID REFERENCES workstreams(id) ON DELETE CASCADE,
    capacity_allocated INTEGER,  -- ポイント
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (team_id, workstream_id)
);

CREATE INDEX idx_teams_org ON teams(organization_id);
CREATE INDEX idx_members_team ON members(team_id);
CREATE INDEX idx_members_user ON members(user_id);
```

#### 3.2.10 user_researches（ユーザーリサーチ）
```sql
CREATE TABLE user_researches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    research_type VARCHAR(50),  -- interview, survey, usability_test, observation
    objective TEXT,
    methodology TEXT,
    participants_count INTEGER,
    conducted_date DATE,
    conducted_by UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'planned',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    research_id UUID REFERENCES user_researches(id) ON DELETE CASCADE,
    epic_id UUID REFERENCES epics(id),  -- リサーチとエピックの紐付け
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),  -- pain_point, need, behavior, preference
    impact_level VARCHAR(50),  -- low, medium, high
    evidence TEXT,  -- supporting quotes or data
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE personas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    demographics JSONB,  -- {age, location, occupation, etc.}
    goals JSONB,  -- [goal1, goal2, ...]
    pain_points JSONB,
    behaviors JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_researches_org ON user_researches(organization_id);
CREATE INDEX idx_insights_research ON insights(research_id);
CREATE INDEX idx_insights_epic ON insights(epic_id);
```

#### 3.2.11 issues（課題）と solutions（解決策）
```sql
CREATE TABLE issues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    initiative_id UUID REFERENCES initiatives(id),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),  -- technical, process, people, business
    severity VARCHAR(50),  -- low, medium, high, critical
    impact TEXT,
    root_cause TEXT,
    status VARCHAR(50) DEFAULT 'open',  -- open, in_progress, resolved, closed
    reported_by UUID REFERENCES users(id),
    assigned_to UUID REFERENCES users(id),
    reported_date DATE,
    resolved_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE solutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    approach TEXT,
    estimated_effort INTEGER,  -- story points or hours
    estimated_cost DECIMAL(15,2),
    expected_benefit TEXT,
    priority INTEGER,
    status VARCHAR(50) DEFAULT 'proposed',  -- proposed, approved, implementing, implemented, rejected
    proposed_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_issues_org ON issues(organization_id);
CREATE INDEX idx_issues_initiative ON issues(initiative_id);
CREATE INDEX idx_issues_status ON issues(status, severity);
CREATE INDEX idx_solutions_issue ON solutions(issue_id);
```

#### 3.2.12 retrospectives（振り返り）
```sql
CREATE TABLE retrospectives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    workstream_id UUID REFERENCES workstreams(id),
    team_id UUID REFERENCES teams(id),
    title VARCHAR(255) NOT NULL,
    retrospective_type VARCHAR(50),  -- sprint, release, project, incident
    conducted_date DATE NOT NULL,
    facilitator_id UUID REFERENCES users(id),
    participants JSONB,  -- [user_ids]
    what_went_well TEXT,
    what_needs_improvement TEXT,
    insights TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE action_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    retrospective_id UUID NOT NULL REFERENCES retrospectives(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),  -- process, technical, communication, team
    priority VARCHAR(50),  -- low, medium, high
    status VARCHAR(50) DEFAULT 'open',  -- open, in_progress, done, cancelled
    assigned_to UUID REFERENCES users(id),
    due_date DATE,
    completion_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_retrospectives_org ON retrospectives(organization_id);
CREATE INDEX idx_retrospectives_team ON retrospectives(team_id);
CREATE INDEX idx_action_items_retro ON action_items(retrospective_id);
```

#### 3.2.13 knowledge_base（ナレッジベース）
```sql
CREATE TABLE knowledge_articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    source VARCHAR(50),  -- internal, notebooklm, claude, external
    source_reference TEXT,  -- URL or reference ID
    category VARCHAR(100),
    tags JSONB,  -- [tag1, tag2, ...]
    context JSONB,  -- metadata about when/how this was retrieved
    relevance_score DECIMAL(5,2),
    view_count INTEGER DEFAULT 0,
    helpful_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE knowledge_links (
    knowledge_id UUID REFERENCES knowledge_articles(id) ON DELETE CASCADE,
    linked_entity_type VARCHAR(50),  -- strategy, okr, initiative, epic, etc.
    linked_entity_id UUID NOT NULL,
    link_type VARCHAR(50),  -- reference, template, best_practice
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (knowledge_id, linked_entity_type, linked_entity_id)
);

CREATE INDEX idx_knowledge_org ON knowledge_articles(organization_id);
CREATE INDEX idx_knowledge_tags ON knowledge_articles USING GIN (tags);
CREATE INDEX idx_knowledge_links_entity ON knowledge_links(linked_entity_type, linked_entity_id);
```

#### 3.2.14 users（ユーザー）と認証
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(100) UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    hashed_password VARCHAR(255),  -- NULL for SSO users
    is_active BOOLEAN DEFAULT TRUE,
    is_superuser BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    permissions JSONB,  -- {resource: [actions]}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    granted_by UUID REFERENCES users(id),
    PRIMARY KEY (user_id, role_id, organization_id)
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    changes JSONB,  -- before/after values
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id, created_at DESC);
```

### 3.3 データベース最適化

#### 3.3.1 インデックス戦略
- 主キー: UUID（デフォルト）
- 外部キー: 自動インデックス作成
- 検索頻度の高いカラム: 個別インデックス
- 複合検索: 複合インデックス
- JSONB: GINインデックス

#### 3.3.2 パーティショニング
```sql
-- 大量データが予想されるテーブルの時系列パーティショニング
CREATE TABLE kpi_measurements_partitioned (
    LIKE kpi_measurements INCLUDING ALL
) PARTITION BY RANGE (measured_at);

CREATE TABLE kpi_measurements_2024_q1 PARTITION OF kpi_measurements_partitioned
    FOR VALUES FROM ('2024-01-01') TO ('2024-04-01');

CREATE TABLE kpi_measurements_2024_q2 PARTITION OF kpi_measurements_partitioned
    FOR VALUES FROM ('2024-04-01') TO ('2024-07-01');
```

#### 3.3.3 マテリアライズドビュー
```sql
-- ダッシュボード用の集計ビュー
CREATE MATERIALIZED VIEW mv_initiative_progress AS
SELECT
    i.id,
    i.name,
    i.status,
    COUNT(DISTINCT e.id) as total_epics,
    COUNT(DISTINCT CASE WHEN e.status = 'done' THEN e.id END) as completed_epics,
    COALESCE(SUM(e.story_points), 0) as total_points,
    COALESCE(SUM(CASE WHEN e.status = 'done' THEN e.story_points ELSE 0 END), 0) as completed_points
FROM initiatives i
LEFT JOIN epics e ON e.initiative_id = i.id
GROUP BY i.id, i.name, i.status;

CREATE UNIQUE INDEX ON mv_initiative_progress (id);
```

---

## 4. API設計

### 4.1 API設計原則
- RESTful設計
- バージョニング（/api/v1/）
- 一貫したレスポンス形式
- ページネーション対応
- フィルタリング・ソート機能
- エラーハンドリング標準化

### 4.2 共通レスポンス形式

#### 成功レスポンス
```json
{
    "success": true,
    "data": {...},
    "meta": {
        "timestamp": "2026-04-30T10:00:00Z",
        "request_id": "uuid"
    }
}
```

#### エラーレスポンス
```json
{
    "success": false,
    "error": {
        "code": "ERROR_CODE",
        "message": "Human readable message",
        "details": {...}
    },
    "meta": {
        "timestamp": "2026-04-30T10:00:00Z",
        "request_id": "uuid"
    }
}
```

### 4.3 主要APIエンドポイント

#### 4.3.1 戦略管理API
```
POST   /api/v1/strategies              # 戦略作成
GET    /api/v1/strategies              # 戦略一覧取得
GET    /api/v1/strategies/{id}         # 戦略詳細取得
PUT    /api/v1/strategies/{id}         # 戦略更新
DELETE /api/v1/strategies/{id}         # 戦略削除
GET    /api/v1/strategies/{id}/roadmap # ロードマップ取得
```

**リクエスト例: POST /api/v1/strategies**
```json
{
    "organization_id": "uuid",
    "name": "DX戦略 2024-2026",
    "vision": "デジタルファーストな組織への変革",
    "mission": "顧客体験の向上とビジネス効率化",
    "maturity_level": "developing",
    "start_date": "2024-01-01",
    "end_date": "2026-12-31",
    "roadmap": {
        "phases": [
            {
                "name": "Phase 1: 基盤構築",
                "start": "2024-01-01",
                "end": "2024-06-30",
                "objectives": ["クラウド移行", "アジャイル導入"]
            }
        ]
    }
}
```

#### 4.3.2 OKR管理API
```
POST   /api/v1/okrs                    # OKR作成
GET    /api/v1/okrs                    # OKR一覧取得
GET    /api/v1/okrs/{id}               # OKR詳細取得
PUT    /api/v1/okrs/{id}               # OKR更新
DELETE /api/v1/okrs/{id}               # OKR削除
POST   /api/v1/okrs/{id}/key-results   # Key Result追加
PUT    /api/v1/key-results/{id}/progress  # 進捗更新
GET    /api/v1/okrs/quarter/{quarter}  # 四半期別OKR取得
```

**リクエスト例: POST /api/v1/okrs**
```json
{
    "strategy_id": "uuid",
    "objective": "顧客満足度を大幅に向上させる",
    "description": "NPS向上を通じた顧客体験の改善",
    "quarter": "2024-Q2",
    "year": 2024,
    "owner_id": "uuid",
    "key_results": [
        {
            "description": "NPS スコアを40から60に向上",
            "metric_name": "NPS",
            "baseline_value": 40,
            "target_value": 60,
            "unit": "score",
            "due_date": "2024-06-30"
        },
        {
            "description": "カスタマーサポート応答時間を50%削減",
            "metric_name": "response_time",
            "baseline_value": 120,
            "target_value": 60,
            "unit": "minutes",
            "due_date": "2024-06-30"
        }
    ]
}
```

#### 4.3.3 イニシアチブ管理API
```
POST   /api/v1/initiatives             # イニシアチブ作成
GET    /api/v1/initiatives             # イニシアチブ一覧取得
GET    /api/v1/initiatives/{id}        # イニシアチブ詳細取得
PUT    /api/v1/initiatives/{id}        # イニシアチブ更新
DELETE /api/v1/initiatives/{id}        # イニシアチブ削除
GET    /api/v1/initiatives/{id}/dependencies  # 依存関係取得
POST   /api/v1/initiatives/{id}/systems      # システム紐付け
```

#### 4.3.4 システムポートフォリオAPI
```
POST   /api/v1/systems                 # システム登録
GET    /api/v1/systems                 # システム一覧取得
GET    /api/v1/systems/{id}            # システム詳細取得
PUT    /api/v1/systems/{id}            # システム更新
DELETE /api/v1/systems/{id}            # システム削除
GET    /api/v1/systems/portfolio/analysis  # ポートフォリオ分析
GET    /api/v1/systems/{id}/debt-analysis  # 技術負債分析
```

#### 4.3.5 エピック・ストーリーAPI
```
POST   /api/v1/epics                   # エピック作成
GET    /api/v1/epics                   # エピック一覧取得
GET    /api/v1/epics/{id}              # エピック詳細取得
PUT    /api/v1/epics/{id}              # エピック更新
DELETE /api/v1/epics/{id}              # エピック削除
POST   /api/v1/epics/{id}/stories      # ストーリー追加
GET    /api/v1/epics/{id}/story-map    # ストーリーマップ取得
```

#### 4.3.6 KPI管理API
```
POST   /api/v1/kpis                    # KPI作成
GET    /api/v1/kpis                    # KPI一覧取得
GET    /api/v1/kpis/{id}               # KPI詳細取得
PUT    /api/v1/kpis/{id}               # KPI更新
DELETE /api/v1/kpis/{id}               # KPI削除
POST   /api/v1/kpis/{id}/measurements  # 測定値記録
GET    /api/v1/kpis/{id}/trend         # トレンド取得
GET    /api/v1/kpis/dashboard          # ダッシュボードデータ
```

#### 4.3.7 チーム・人材API
```
POST   /api/v1/teams                   # チーム作成
GET    /api/v1/teams                   # チーム一覧取得
GET    /api/v1/teams/{id}              # チーム詳細取得
PUT    /api/v1/teams/{id}              # チーム更新
POST   /api/v1/teams/{id}/members      # メンバー追加
GET    /api/v1/teams/{id}/capacity     # キャパシティ取得
GET    /api/v1/teams/{id}/skills-matrix # スキルマトリクス取得
POST   /api/v1/members/{id}/skills     # スキル追加
```

#### 4.3.8 ユーザーリサーチAPI
```
POST   /api/v1/researches              # リサーチ作成
GET    /api/v1/researches              # リサーチ一覧取得
GET    /api/v1/researches/{id}         # リサーチ詳細取得
POST   /api/v1/researches/{id}/insights # インサイト追加
GET    /api/v1/insights                # インサイト一覧取得
POST   /api/v1/personas                # ペルソナ作成
GET    /api/v1/personas                # ペルソナ一覧取得
```

#### 4.3.9 課題・解決策API
```
POST   /api/v1/issues                  # 課題登録
GET    /api/v1/issues                  # 課題一覧取得
GET    /api/v1/issues/{id}             # 課題詳細取得
PUT    /api/v1/issues/{id}             # 課題更新
POST   /api/v1/issues/{id}/solutions   # 解決策提案
PUT    /api/v1/solutions/{id}/status   # 解決策ステータス更新
```

#### 4.3.10 振り返りAPI
```
POST   /api/v1/retrospectives          # 振り返り作成
GET    /api/v1/retrospectives          # 振り返り一覧取得
GET    /api/v1/retrospectives/{id}     # 振り返り詳細取得
POST   /api/v1/retrospectives/{id}/actions  # アクション追加
GET    /api/v1/retrospectives/insights # インサイト集計
```

#### 4.3.11 AI連携API（NotebookLM & Claude）
```
POST   /api/v1/ai/query                # AI問い合わせ
POST   /api/v1/ai/generate-template    # テンプレート生成
POST   /api/v1/ai/recommendations      # レコメンデーション取得
POST   /api/v1/ai/analyze              # 分析実行
GET    /api/v1/knowledge               # ナレッジ検索
POST   /api/v1/knowledge               # ナレッジ保存
```

**リクエスト例: POST /api/v1/ai/query**
```json
{
    "query": "製造業のDX戦略でよくある課題と解決策は？",
    "context": {
        "organization_id": "uuid",
        "industry": "manufacturing",
        "current_maturity": "developing"
    },
    "sources": ["notebooklm", "internal"],
    "max_results": 5
}
```

**レスポンス例**
```json
{
    "success": true,
    "data": {
        "answer": "製造業のDX戦略における主な課題は...",
        "sources": [
            {
                "title": "製造業DX成功事例集",
                "source": "notebooklm",
                "relevance": 0.95,
                "excerpt": "...",
                "reference_url": "..."
            }
        ],
        "recommendations": [
            {
                "type": "okr_template",
                "title": "製造業向けOKRテンプレート",
                "content": {...}
            }
        ]
    }
}
```

### 4.4 認証・認可

#### 4.4.1 認証フロー
```
POST   /api/v1/auth/login              # ログイン
POST   /api/v1/auth/logout             # ログアウト
POST   /api/v1/auth/refresh            # トークン更新
POST   /api/v1/auth/register           # ユーザー登録
POST   /api/v1/auth/forgot-password    # パスワードリセット
GET    /api/v1/auth/me                 # 現在のユーザー情報
```

#### 4.4.2 JWT構造
```json
{
    "sub": "user_id",
    "email": "user@example.com",
    "roles": ["dx_leader"],
    "org_id": "organization_id",
    "exp": 1234567890,
    "iat": 1234567890
}
```

#### 4.4.3 権限モデル（RBAC）
```
Roles:
- superadmin: システム全体の管理
- org_admin: 組織管理者
- dx_leader: DXリーダー
- pm: プロダクトマネージャー
- architect: アーキテクト
- team_lead: チームリード
- team_member: チームメンバー
- viewer: 閲覧のみ

Permissions:
- strategies:read, strategies:write, strategies:delete
- okrs:read, okrs:write, okrs:delete
- initiatives:read, initiatives:write, initiatives:delete
- systems:read, systems:write, systems:delete
- teams:read, teams:write, teams:delete
- analytics:read
- ai:query
```

---

## 5. NotebookLM連携設計

### 5.1 アーキテクチャ

```
┌─────────────────────────────────────────────────────────┐
│  Application Layer (FastAPI)                            │
│  ┌───────────────────────────────────────────────┐     │
│  │  AI Service                                   │     │
│  │  - Query handling                             │     │
│  │  - Context building                           │     │
│  │  - Response processing                        │     │
│  └──────────────┬────────────────────────────────┘     │
└─────────────────┼──────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────┐
│  Integration Layer                                       │
│  ┌──────────────────────────────────────────────┐       │
│  │  NotebookLM Adapter                          │       │
│  │  - API client                                │       │
│  │  - Rate limiting                             │       │
│  │  - Retry logic                               │       │
│  │  - Caching                                   │       │
│  └──────────────┬───────────────────────────────┘       │
└─────────────────┼──────────────────────────────────────┘
                  │ HTTPS
                  ▼
┌─────────────────────────────────────────────────────────┐
│  NotebookLM API (Google)                                │
│  - Knowledge retrieval                                  │
│  - Document search                                      │
│  - Context extraction                                   │
└─────────────────────────────────────────────────────────┘
```

### 5.2 実装詳細

#### 5.2.1 NotebookLM Client
```python
# app/integrations/notebooklm/client.py
from typing import Optional, List, Dict
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

class NotebookLMClient:
    def __init__(self, api_key: str, base_url: str):
        self.api_key = api_key
        self.base_url = base_url
        self.client = httpx.AsyncClient(
            timeout=30.0,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            }
        )

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=10)
    )
    async def query(
        self,
        query: str,
        context: Optional[Dict] = None,
        max_results: int = 5
    ) -> List[Dict]:
        """NotebookLMにクエリを送信して関連情報を取得"""
        payload = {
            "query": query,
            "context": context or {},
            "max_results": max_results,
            "include_sources": True
        }

        response = await self.client.post(
            f"{self.base_url}/query",
            json=payload
        )
        response.raise_for_status()
        return response.json()

    async def get_document(self, document_id: str) -> Dict:
        """特定のドキュメントを取得"""
        response = await self.client.get(
            f"{self.base_url}/documents/{document_id}"
        )
        response.raise_for_status()
        return response.json()

    async def search_documents(
        self,
        query: str,
        filters: Optional[Dict] = None
    ) -> List[Dict]:
        """ドキュメント検索"""
        params = {"q": query}
        if filters:
            params.update(filters)

        response = await self.client.get(
            f"{self.base_url}/documents/search",
            params=params
        )
        response.raise_for_status()
        return response.json()
```

#### 5.2.2 キャッシュ戦略
```python
# app/integrations/notebooklm/cache.py
from typing import Optional
import hashlib
import json
from app.core.cache import redis_client

class NotebookLMCache:
    def __init__(self, ttl: int = 3600):
        self.ttl = ttl

    def _generate_key(self, query: str, context: dict) -> str:
        """キャッシュキーを生成"""
        data = f"{query}:{json.dumps(context, sort_keys=True)}"
        return f"notebooklm:{hashlib.md5(data.encode()).hexdigest()}"

    async def get(self, query: str, context: dict) -> Optional[dict]:
        """キャッシュから取得"""
        key = self._generate_key(query, context)
        cached = await redis_client.get(key)
        if cached:
            return json.loads(cached)
        return None

    async def set(self, query: str, context: dict, data: dict):
        """キャッシュに保存"""
        key = self._generate_key(query, context)
        await redis_client.setex(
            key,
            self.ttl,
            json.dumps(data)
        )
```

### 5.3 レート制限
```python
# app/integrations/notebooklm/rate_limiter.py
from datetime import datetime, timedelta
from app.core.cache import redis_client

class RateLimiter:
    def __init__(self, max_requests: int = 100, window: int = 60):
        self.max_requests = max_requests
        self.window = window  # seconds

    async def check_rate_limit(self, user_id: str) -> bool:
        """レート制限チェック"""
        key = f"rate_limit:notebooklm:{user_id}"
        current = await redis_client.get(key)

        if current is None:
            await redis_client.setex(key, self.window, 1)
            return True

        if int(current) >= self.max_requests:
            return False

        await redis_client.incr(key)
        return True
```

---

## 6. Claude Code連携設計

### 6.1 アーキテクチャ

```
┌─────────────────────────────────────────────────────────┐
│  Application Layer                                       │
│  ┌──────────────────────────────────────────────┐       │
│  │  Claude Service                              │       │
│  │  - Prompt engineering                        │       │
│  │  - Response parsing                          │       │
│  │  - Template generation                       │       │
│  └──────────────┬───────────────────────────────┘       │
└─────────────────┼──────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────┐
│  Integration Layer                                       │
│  ┌──────────────────────────────────────────────┐       │
│  │  Claude Adapter                              │       │
│  │  - API client (Anthropic SDK)                │       │
│  │  - Cost tracking                             │       │
│  │  - Token management                          │       │
│  └──────────────┬───────────────────────────────┘       │
└─────────────────┼──────────────────────────────────────┘
                  │ HTTPS
                  ▼
┌─────────────────────────────────────────────────────────┐
│  Claude API (Anthropic)                                 │
│  - Claude Sonnet 4.5                                    │
│  - Natural language processing                          │
│  - Content generation                                   │
└─────────────────────────────────────────────────────────┘
```

### 6.2 実装詳細

#### 6.2.1 Claude Client
```python
# app/integrations/claude/client.py
from anthropic import AsyncAnthropic
from typing import List, Dict, Optional

class ClaudeClient:
    def __init__(self, api_key: str):
        self.client = AsyncAnthropic(api_key=api_key)
        self.model = "claude-sonnet-4-5-20250929"
        self.max_tokens = 4096

    async def generate_completion(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None
    ) -> Dict:
        """テキスト生成"""
        messages = [{"role": "user", "content": prompt}]

        response = await self.client.messages.create(
            model=self.model,
            max_tokens=max_tokens or self.max_tokens,
            temperature=temperature,
            system=system_prompt,
            messages=messages
        )

        return {
            "content": response.content[0].text,
            "usage": {
                "input_tokens": response.usage.input_tokens,
                "output_tokens": response.usage.output_tokens
            }
        }

    async def chat(
        self,
        messages: List[Dict[str, str]],
        system_prompt: Optional[str] = None
    ) -> Dict:
        """対話形式のやり取り"""
        response = await self.client.messages.create(
            model=self.model,
            max_tokens=self.max_tokens,
            system=system_prompt,
            messages=messages
        )

        return {
            "content": response.content[0].text,
            "usage": {
                "input_tokens": response.usage.input_tokens,
                "output_tokens": response.usage.output_tokens
            }
        }
```

#### 6.2.2 プロンプトテンプレート
```python
# app/integrations/claude/prompts.py

SYSTEM_PROMPT = """
あなたはデジタルトランスフォーメーション（DX）の専門家です。
企業のDX戦略立案、実行計画の策定、組織変革の支援を行います。

以下の原則に従って回答してください：
1. 実践的で具体的なアドバイスを提供する
2. 業界のベストプラクティスに基づく
3. 段階的なアプローチを推奨する
4. リスクと対策を明示する
5. 測定可能な目標を設定する
"""

STRATEGY_GENERATION_PROMPT = """
以下の情報に基づいて、デジタル戦略を策定してください：

【組織情報】
業種: {industry}
規模: {size}
現在の成熟度: {maturity_level}

【目標】
{objectives}

【制約条件】
{constraints}

以下の形式で戦略を提案してください：
1. ビジョンとミッション
2. 戦略目標（3-5個）
3. ロードマップ（フェーズごと）
4. 成功指標
5. リスクと対策
"""

OKR_GENERATION_PROMPT = """
以下の戦略目標に基づいて、OKRを作成してください：

【戦略目標】
{strategic_objective}

【コンテキスト】
業種: {industry}
期間: {timeframe}

以下の形式でOKRを提案してください：
- Objective: 定性的な目標（1つ）
- Key Results: 測定可能な成果（3-5個）
  - それぞれにベースライン値、目標値、測定方法を含める
"""

TEMPLATE_GENERATION_PROMPT = """
{entity_type}のテンプレートを生成してください。

【要件】
業種: {industry}
目的: {purpose}
参考情報: {reference_data}

実用的で、すぐに使えるテンプレートを提供してください。
"""
```

#### 6.2.3 コスト追跡
```python
# app/integrations/claude/cost_tracker.py
from datetime import datetime
from app.infrastructure.database import get_db

class CostTracker:
    # Claude Sonnet 4.5 pricing (2026年想定)
    INPUT_TOKEN_COST = 0.003 / 1000  # per token
    OUTPUT_TOKEN_COST = 0.015 / 1000  # per token

    async def track_usage(
        self,
        user_id: str,
        organization_id: str,
        input_tokens: int,
        output_tokens: int,
        operation: str
    ):
        """使用量とコストを記録"""
        cost = (
            input_tokens * self.INPUT_TOKEN_COST +
            output_tokens * self.OUTPUT_TOKEN_COST
        )

        async with get_db() as db:
            await db.execute(
                """
                INSERT INTO ai_usage_logs
                (user_id, organization_id, operation,
                 input_tokens, output_tokens, cost, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                """,
                user_id, organization_id, operation,
                input_tokens, output_tokens, cost, datetime.utcnow()
            )

    async def get_monthly_usage(
        self,
        organization_id: str,
        year: int,
        month: int
    ) -> Dict:
        """月次使用量を取得"""
        async with get_db() as db:
            result = await db.fetchrow(
                """
                SELECT
                    SUM(input_tokens) as total_input_tokens,
                    SUM(output_tokens) as total_output_tokens,
                    SUM(cost) as total_cost,
                    COUNT(*) as request_count
                FROM ai_usage_logs
                WHERE organization_id = $1
                  AND EXTRACT(YEAR FROM created_at) = $2
                  AND EXTRACT(MONTH FROM created_at) = $3
                """,
                organization_id, year, month
            )
            return dict(result)
```

### 6.3 統合サービス

#### 6.3.1 AI Service
```python
# app/services/ai_service.py
from app.integrations.notebooklm import NotebookLMClient, NotebookLMCache
from app.integrations.claude import ClaudeClient, CostTracker
from typing import List, Dict, Optional

class AIService:
    def __init__(
        self,
        notebooklm_client: NotebookLMClient,
        claude_client: ClaudeClient,
        cache: NotebookLMCache,
        cost_tracker: CostTracker
    ):
        self.notebooklm = notebooklm_client
        self.claude = claude_client
        self.cache = cache
        self.cost_tracker = cost_tracker

    async def query_with_context(
        self,
        query: str,
        context: Dict,
        user_id: str,
        organization_id: str
    ) -> Dict:
        """NotebookLMとClaudeを組み合わせた問い合わせ"""

        # 1. キャッシュチェック
        cached = await self.cache.get(query, context)
        if cached:
            return cached

        # 2. NotebookLMから関連情報を取得
        notebook_results = await self.notebooklm.query(
            query=query,
            context=context,
            max_results=5
        )

        # 3. Claudeで情報を統合・分析
        prompt = self._build_prompt(query, notebook_results, context)
        claude_response = await self.claude.generate_completion(
            prompt=prompt,
            system_prompt=SYSTEM_PROMPT
        )

        # 4. コスト追跡
        await self.cost_tracker.track_usage(
            user_id=user_id,
            organization_id=organization_id,
            input_tokens=claude_response["usage"]["input_tokens"],
            output_tokens=claude_response["usage"]["output_tokens"],
            operation="query_with_context"
        )

        # 5. 結果の構築
        result = {
            "answer": claude_response["content"],
            "sources": notebook_results,
            "timestamp": datetime.utcnow().isoformat()
        }

        # 6. キャッシュに保存
        await self.cache.set(query, context, result)

        return result

    def _build_prompt(
        self,
        query: str,
        sources: List[Dict],
        context: Dict
    ) -> str:
        """プロンプトを構築"""
        sources_text = "\n\n".join([
            f"【ソース {i+1}】\n{source['content']}"
            for i, source in enumerate(sources)
        ])

        return f"""
ユーザーからの質問: {query}

【参考情報】
{sources_text}

【コンテキスト】
業種: {context.get('industry', '不明')}
組織規模: {context.get('size', '不明')}
成熟度: {context.get('maturity_level', '不明')}

上記の参考情報とコンテキストを踏まえて、質問に答えてください。
参考情報を引用する場合は、ソース番号を明記してください。
"""

    async def generate_strategy_template(
        self,
        industry: str,
        size: str,
        objectives: str,
        user_id: str,
        organization_id: str
    ) -> Dict:
        """戦略テンプレート生成"""

        # NotebookLMから業界ベストプラクティスを取得
        best_practices = await self.notebooklm.query(
            query=f"{industry}業界のDX戦略ベストプラクティス",
            context={"industry": industry, "size": size}
        )

        # プロンプト生成
        prompt = STRATEGY_GENERATION_PROMPT.format(
            industry=industry,
            size=size,
            maturity_level="developing",
            objectives=objectives,
            constraints="予算とリソースの制約を考慮"
        )

        # Claude で生成
        response = await self.claude.generate_completion(
            prompt=prompt,
            system_prompt=SYSTEM_PROMPT
        )

        # コスト追跡
        await self.cost_tracker.track_usage(
            user_id=user_id,
            organization_id=organization_id,
            input_tokens=response["usage"]["input_tokens"],
            output_tokens=response["usage"]["output_tokens"],
            operation="generate_strategy_template"
        )

        return {
            "template": response["content"],
            "best_practices": best_practices
        }
```

---

## 7. セキュリティ設計

### 7.1 認証セキュリティ

#### 7.1.1 パスワードハッシュ
```python
# app/core/security.py
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)
```

#### 7.1.2 JWT実装
```python
# app/core/jwt.py
from datetime import datetime, timedelta
from jose import JWTError, jwt
from typing import Optional, Dict

SECRET_KEY = "your-secret-key"  # 環境変数から取得
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

def create_access_token(data: Dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def create_refresh_token(data: Dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> Optional[Dict]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None
```

### 7.2 データ暗号化

#### 7.2.1 転送時の暗号化
- TLS 1.3以上を使用
- HTTPS強制（HSTSヘッダー）
- 証明書の定期更新

#### 7.2.2 保存時の暗号化
```python
# app/core/encryption.py
from cryptography.fernet import Fernet
import base64
import os

class DataEncryption:
    def __init__(self):
        key = os.getenv("ENCRYPTION_KEY")
        if not key:
            key = Fernet.generate_key()
        self.cipher = Fernet(key)

    def encrypt(self, data: str) -> str:
        """データを暗号化"""
        encrypted = self.cipher.encrypt(data.encode())
        return base64.b64encode(encrypted).decode()

    def decrypt(self, encrypted_data: str) -> str:
        """データを復号化"""
        encrypted = base64.b64decode(encrypted_data.encode())
        decrypted = self.cipher.decrypt(encrypted)
        return decrypted.decode()
```

### 7.3 APIセキュリティ

#### 7.3.1 レート制限
```python
# app/middleware/rate_limit.py
from fastapi import Request, HTTPException
from app.core.cache import redis_client

async def rate_limit_middleware(request: Request, call_next):
    # IPベースのレート制限
    client_ip = request.client.host
    key = f"rate_limit:{client_ip}"

    current = await redis_client.get(key)
    if current and int(current) > 100:  # 100 req/min
        raise HTTPException(status_code=429, detail="Too many requests")

    if current:
        await redis_client.incr(key)
    else:
        await redis_client.setex(key, 60, 1)

    response = await call_next(request)
    return response
```

#### 7.3.2 CORS設定
```python
# app/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://app.dx-modeler.com"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)
```

#### 7.3.3 入力バリデーション
```python
# app/schemas/strategy.py
from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import date

class StrategyCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    vision: str = Field(..., min_length=10, max_length=5000)
    mission: Optional[str] = Field(None, max_length=5000)
    start_date: date
    end_date: date

    @validator('end_date')
    def validate_dates(cls, v, values):
        if 'start_date' in values and v < values['start_date']:
            raise ValueError('end_date must be after start_date')
        return v

    @validator('name')
    def validate_name(cls, v):
        if '<' in v or '>' in v:
            raise ValueError('Invalid characters in name')
        return v
```

### 7.4 監査ログ

```python
# app/middleware/audit_log.py
from fastapi import Request
from app.infrastructure.database import get_db
from datetime import datetime

async def audit_log_middleware(request: Request, call_next):
    # リクエスト情報を取得
    user_id = request.state.user.id if hasattr(request.state, 'user') else None

    response = await call_next(request)

    # 書き込み操作のみログ記録
    if request.method in ["POST", "PUT", "DELETE"]:
        async with get_db() as db:
            await db.execute(
                """
                INSERT INTO audit_logs
                (user_id, action, path, method, ip_address, user_agent, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                """,
                user_id,
                f"{request.method} {request.url.path}",
                str(request.url.path),
                request.method,
                request.client.host,
                request.headers.get("user-agent"),
                datetime.utcnow()
            )

    return response
```

---

## 8. フロントエンド設計

### 8.1 コンポーネント構造

```
src/
├── components/
│   ├── common/           # 共通コンポーネント
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Table/
│   │   ├── Modal/
│   │   └── Layout/
│   ├── strategy/         # 戦略関連
│   │   ├── StrategyList/
│   │   ├── StrategyForm/
│   │   └── StrategyDetail/
│   ├── okr/             # OKR関連
│   │   ├── OKRBoard/
│   │   ├── OKRForm/
│   │   └── KeyResultProgress/
│   ├── initiative/      # イニシアチブ関連
│   ├── portfolio/       # ポートフォリオ関連
│   ├── team/           # チーム関連
│   └── analytics/      # 分析・レポート
├── pages/
│   ├── Dashboard/
│   ├── Strategy/
│   ├── OKR/
│   ├── Initiatives/
│   ├── Portfolio/
│   ├── Teams/
│   └── Analytics/
├── hooks/              # カスタムフック
│   ├── useAuth.ts
│   ├── useStrategy.ts
│   ├── useOKR.ts
│   └── useAI.ts
├── services/           # APIサービス
│   ├── api.ts
│   ├── strategyService.ts
│   ├── okrService.ts
│   └── aiService.ts
├── store/             # 状態管理
│   ├── auth/
│   ├── strategy/
│   ├── okr/
│   └── ui/
├── types/             # TypeScript型定義
├── utils/             # ユーティリティ
└── App.tsx
```

### 8.2 状態管理（Zustand使用例）

```typescript
// src/store/strategy/strategyStore.ts
import { create } from 'zustand';
import { Strategy } from '@/types';

interface StrategyState {
  strategies: Strategy[];
  currentStrategy: Strategy | null;
  loading: boolean;
  error: string | null;

  fetchStrategies: () => Promise<void>;
  fetchStrategy: (id: string) => Promise<void>;
  createStrategy: (data: Partial<Strategy>) => Promise<void>;
  updateStrategy: (id: string, data: Partial<Strategy>) => Promise<void>;
  deleteStrategy: (id: string) => Promise<void>;
}

export const useStrategyStore = create<StrategyState>((set) => ({
  strategies: [],
  currentStrategy: null,
  loading: false,
  error: null,

  fetchStrategies: async () => {
    set({ loading: true, error: null });
    try {
      const response = await strategyService.getAll();
      set({ strategies: response.data, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // ... other methods
}));
```

### 8.3 AIアシスタント統合

```typescript
// src/components/ai/AIAssistant.tsx
import React, { useState } from 'react';
import { useAIQuery } from '@/hooks/useAI';

export const AIAssistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const { mutate: askAI, data, isLoading } = useAIQuery();

  const handleSubmit = () => {
    askAI({
      query,
      context: {
        industry: 'manufacturing',
        maturity_level: 'developing'
      }
    });
  };

  return (
    <div className="ai-assistant">
      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="DX戦略について質問してください..."
      />
      <button onClick={handleSubmit} disabled={isLoading}>
        {isLoading ? '考え中...' : '質問する'}
      </button>

      {data && (
        <div className="ai-response">
          <div className="answer">{data.answer}</div>
          <div className="sources">
            {data.sources.map((source, i) => (
              <div key={i} className="source">
                <strong>{source.title}</strong>
                <p>{source.excerpt}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
```

---

## 9. デプロイメント設計

### 9.1 コンテナ化

#### 9.1.1 Dockerfile（バックエンド）
```dockerfile
# Dockerfile
FROM python:3.11-slim

WORKDIR /app

# 依存関係のインストール
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# アプリケーションコードのコピー
COPY ./app ./app

# 非rootユーザーで実行
RUN useradd -m -u 1000 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### 9.1.2 docker-compose.yml
```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/dxmodeler
      - REDIS_URL=redis://redis:6379
      - NOTEBOOKLM_API_KEY=${NOTEBOOKLM_API_KEY}
      - CLAUDE_API_KEY=${CLAUDE_API_KEY}
    depends_on:
      - db
      - redis

  db:
    image: postgres:15
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=dxmodeler
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - api

volumes:
  postgres_data:
  redis_data:
```

### 9.2 Kubernetes デプロイメント

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: dx-modeler-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: dx-modeler-api
  template:
    metadata:
      labels:
        app: dx-modeler-api
    spec:
      containers:
      - name: api
        image: dx-modeler/api:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: dx-modeler-secrets
              key: database-url
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: dx-modeler-api-service
spec:
  selector:
    app: dx-modeler-api
  ports:
  - port: 80
    targetPort: 8000
  type: LoadBalancer
```

### 9.3 CI/CD パイプライン

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: pip install -r requirements.txt
      - name: Run tests
        run: pytest tests/ --cov=app

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build Docker image
        run: docker build -t dx-modeler/api:${{ github.sha }} .
      - name: Push to registry
        run: docker push dx-modeler/api:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/dx-modeler-api \
            api=dx-modeler/api:${{ github.sha }}
          kubectl rollout status deployment/dx-modeler-api
```

---

## 10. テスト戦略

### 10.1 テストピラミッド

```
         ┌─────────────┐
         │  E2E Tests  │  10%
         └─────────────┘
       ┌─────────────────┐
       │ Integration Tests│  30%
       └─────────────────┘
     ┌───────────────────────┐
     │    Unit Tests         │  60%
     └───────────────────────┘
```

### 10.2 ユニットテスト例

```python
# tests/services/test_strategy_service.py
import pytest
from app.services.strategy_service import StrategyService
from app.domain.entities.strategy import Strategy

@pytest.fixture
def strategy_service():
    return StrategyService()

@pytest.mark.asyncio
async def test_create_strategy(strategy_service):
    strategy_data = {
        "name": "Test Strategy",
        "vision": "Test vision",
        "organization_id": "test-org-id"
    }

    strategy = await strategy_service.create(strategy_data)

    assert strategy.id is not None
    assert strategy.name == "Test Strategy"
    assert strategy.status == "draft"

@pytest.mark.asyncio
async def test_validate_dates(strategy_service):
    strategy_data = {
        "name": "Test",
        "vision": "Test",
        "start_date": "2024-12-31",
        "end_date": "2024-01-01"  # Invalid: before start_date
    }

    with pytest.raises(ValueError):
        await strategy_service.create(strategy_data)
```

### 10.3 統合テスト例

```python
# tests/integration/test_api_endpoints.py
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_create_and_get_strategy():
    async with AsyncClient(app=app, base_url="http://test") as client:
        # Create strategy
        response = await client.post(
            "/api/v1/strategies",
            json={
                "name": "Integration Test Strategy",
                "vision": "Test vision",
                "organization_id": "test-org"
            },
            headers={"Authorization": "Bearer test-token"}
        )
        assert response.status_code == 201
        strategy_id = response.json()["data"]["id"]

        # Get strategy
        response = await client.get(
            f"/api/v1/strategies/{strategy_id}",
            headers={"Authorization": "Bearer test-token"}
        )
        assert response.status_code == 200
        assert response.json()["data"]["name"] == "Integration Test Strategy"
```

---

## 11. モニタリング・ロギング

### 11.1 ロギング設定

```python
# app/core/logging.py
import logging
import json
from datetime import datetime

class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_data = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "message": record.getMessage(),
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno
        }

        if hasattr(record, "request_id"):
            log_data["request_id"] = record.request_id

        if record.exc_info:
            log_data["exception"] = self.formatException(record.exc_info)

        return json.dumps(log_data)

# Configure logging
logging.basicConfig(level=logging.INFO)
handler = logging.StreamHandler()
handler.setFormatter(JSONFormatter())
logger = logging.getLogger("dx-modeler")
logger.addHandler(handler)
```

### 11.2 メトリクス収集

```python
# app/middleware/metrics.py
from prometheus_client import Counter, Histogram
from fastapi import Request
import time

request_count = Counter(
    'http_requests_total',
    'Total HTTP requests',
    ['method', 'endpoint', 'status']
)

request_duration = Histogram(
    'http_request_duration_seconds',
    'HTTP request duration',
    ['method', 'endpoint']
)

async def metrics_middleware(request: Request, call_next):
    start_time = time.time()

    response = await call_next(request)

    duration = time.time() - start_time

    request_count.labels(
        method=request.method,
        endpoint=request.url.path,
        status=response.status_code
    ).inc()

    request_duration.labels(
        method=request.method,
        endpoint=request.url.path
    ).observe(duration)

    return response
```

---

## 12. ドキュメントバージョン管理

**変更履歴**:
- v1.0 (2026-04-30): 初版作成

**次のステップ**:
1. プロトタイプ開発
2. MVP機能の実装
3. ユーザーテスト
4. フィードバック反映

---

**承認**: _____________
**日付**: _____________

# 営業日報システム 要件定義書

## 1. システム概要

営業担当者が日々の顧客訪問内容を報告し、上長がコメント・承認を行う日報管理システム。

## 2. ユーザーロール

| ロール | 説明 |
|--------|------|
| 営業担当 (sales) | 日報の作成・提出を行う |
| 上長 (manager) | 日報の閲覧・コメント・承認を行う |

## 3. 機能一覧

### 3.1 日報管理

| No | 機能 | 説明 |
|----|------|------|
| F-01 | 日報作成 | 営業担当者が日報を作成する（下書き保存可能） |
| F-02 | 訪問記録登録 | 1日の日報に対し、訪問した顧客と訪問内容を複数行追加できる |
| F-03 | 課題・計画記入 | 今の課題/相談(Problem)、明日やること(Plan) を記入する |
| F-04 | 日報提出 | 下書きの日報を上長に提出する |
| F-05 | 日報承認 | 上長が提出された日報を確認し承認する |
| F-06 | コメント | 上長が日報に対しコメントを追加できる |
| F-07 | 日報一覧 | 自分の日報一覧を閲覧する。上長は部下の日報も閲覧可能 |

### 3.2 マスタ管理

| No | 機能 | 説明 |
|----|------|------|
| M-01 | 顧客マスタ管理 | 顧客情報の登録・編集・一覧 |
| M-02 | 営業マスタ管理 | 営業担当者の登録・編集・一覧（ロール管理含む） |

## 4. ステータスフロー

```
下書き (draft) → 提出済み (submitted) → 承認済み (approved)
```

- **下書き**: 営業担当者が編集可能。まだ上長には見えない（または見えるが未提出扱い）
- **提出済み**: 上長がレビュー可能。営業担当者は編集不可
- **承認済み**: 上長が承認完了。確定状態

## 5. ER図

```mermaid
erDiagram
    users ||--o{ daily_reports : "作成する"
    users ||--o{ comments : "投稿する"
    daily_reports ||--o{ visit_records : "含む"
    daily_reports ||--o{ comments : "付く"
    customers ||--o{ visit_records : "訪問される"

    users {
        int id PK
        string name "氏名"
        string email "メールアドレス"
        string password_hash "パスワード"
        enum role "ロール(sales/manager)"
        string department "部署"
        datetime created_at "作成日時"
        datetime updated_at "更新日時"
    }

    customers {
        int id PK
        string name "顧客名"
        string company_name "会社名"
        string phone "電話番号"
        string email "メールアドレス"
        string address "住所"
        datetime created_at "作成日時"
        datetime updated_at "更新日時"
    }

    daily_reports {
        int id PK
        int user_id FK "作成者(営業担当)"
        date report_date "日報日付"
        text problem "課題・相談"
        text plan "明日やること"
        enum status "ステータス(draft/submitted/approved)"
        datetime created_at "作成日時"
        datetime updated_at "更新日時"
    }

    visit_records {
        int id PK
        int daily_report_id FK "日報ID"
        int customer_id FK "顧客ID"
        text content "訪問内容"
        int sort_order "表示順"
        datetime created_at "作成日時"
    }

    comments {
        int id PK
        int daily_report_id FK "日報ID"
        int user_id FK "コメント者(上長)"
        text content "コメント内容"
        datetime created_at "作成日時"
    }
```

## 6. テーブル定義

### 6.1 users（営業マスタ）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | INT (PK) | YES | 自動採番 |
| name | VARCHAR(100) | YES | 氏名 |
| email | VARCHAR(255) | YES | メールアドレス（ユニーク） |
| password_hash | VARCHAR(255) | YES | ハッシュ化パスワード |
| role | ENUM('sales','manager') | YES | ロール |
| department | VARCHAR(100) | NO | 部署 |
| created_at | DATETIME | YES | 作成日時 |
| updated_at | DATETIME | YES | 更新日時 |

### 6.2 customers（顧客マスタ）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | INT (PK) | YES | 自動採番 |
| name | VARCHAR(100) | YES | 顧客名（担当者名） |
| company_name | VARCHAR(200) | YES | 会社名 |
| phone | VARCHAR(20) | NO | 電話番号 |
| email | VARCHAR(255) | NO | メールアドレス |
| address | TEXT | NO | 住所 |
| created_at | DATETIME | YES | 作成日時 |
| updated_at | DATETIME | YES | 更新日時 |

### 6.3 daily_reports（日報）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | INT (PK) | YES | 自動採番 |
| user_id | INT (FK) | YES | 作成者ID → users.id |
| report_date | DATE | YES | 日報日付 |
| problem | TEXT | NO | 課題・相談 |
| plan | TEXT | NO | 明日やること |
| status | ENUM('draft','submitted','approved') | YES | ステータス（デフォルト: draft） |
| created_at | DATETIME | YES | 作成日時 |
| updated_at | DATETIME | YES | 更新日時 |

### 6.4 visit_records（訪問記録）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | INT (PK) | YES | 自動採番 |
| daily_report_id | INT (FK) | YES | 日報ID → daily_reports.id |
| customer_id | INT (FK) | YES | 顧客ID → customers.id |
| content | TEXT | YES | 訪問内容 |
| sort_order | INT | YES | 表示順（デフォルト: 0） |
| created_at | DATETIME | YES | 作成日時 |

### 6.5 comments（コメント）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | INT (PK) | YES | 自動採番 |
| daily_report_id | INT (FK) | YES | 日報ID → daily_reports.id |
| user_id | INT (FK) | YES | コメント者ID → users.id |
| content | TEXT | YES | コメント内容 |
| created_at | DATETIME | YES | 作成日時 |

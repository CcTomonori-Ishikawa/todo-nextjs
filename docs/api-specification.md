# 営業日報システム API仕様書

## 共通仕様

### ベースURL

```
/api
```

### 認証

- Cookie ベースのセッション認証（NextAuth.js を想定）
- 認証が必要なエンドポイントでセッションが無い場合は `401` を返す

### 共通レスポンス形式

**成功時:**
```json
{
  "data": { ... }
}
```

**一覧取得時:**
```json
{
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 58,
    "total_pages": 3
  }
}
```

**エラー時:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "日付は必須です",
    "details": [
      { "field": "report_date", "message": "日付は必須です" }
    ]
  }
}
```

### 共通エラーコード

| HTTPステータス | code | 説明 |
|---------------|------|------|
| 400 | VALIDATION_ERROR | バリデーションエラー |
| 401 | UNAUTHORIZED | 未認証 |
| 403 | FORBIDDEN | 権限不足 |
| 404 | NOT_FOUND | リソースが見つからない |
| 409 | CONFLICT | 競合（重複登録など） |
| 500 | INTERNAL_ERROR | サーバーエラー |

---

## API一覧

| No | メソッド | エンドポイント | 説明 | 認証 | ロール |
|----|---------|---------------|------|------|--------|
| 1 | POST | `/api/auth/login` | ログイン | 不要 | - |
| 2 | POST | `/api/auth/logout` | ログアウト | 必要 | 全員 |
| 3 | GET | `/api/auth/me` | ログインユーザー情報取得 | 必要 | 全員 |
| 4 | GET | `/api/dashboard` | ダッシュボード情報取得 | 必要 | 全員 |
| 5 | GET | `/api/reports` | 日報一覧取得 | 必要 | 全員 |
| 6 | POST | `/api/reports` | 日報作成 | 必要 | sales |
| 7 | GET | `/api/reports/:id` | 日報詳細取得 | 必要 | 全員 |
| 8 | PUT | `/api/reports/:id` | 日報更新 | 必要 | sales |
| 9 | PATCH | `/api/reports/:id/submit` | 日報提出 | 必要 | sales |
| 10 | PATCH | `/api/reports/:id/approve` | 日報承認 | 必要 | manager |
| 11 | GET | `/api/reports/:id/comments` | コメント一覧取得 | 必要 | 全員 |
| 12 | POST | `/api/reports/:id/comments` | コメント追加 | 必要 | manager |
| 13 | GET | `/api/customers` | 顧客一覧取得 | 必要 | 全員 |
| 14 | POST | `/api/customers` | 顧客登録 | 必要 | manager |
| 15 | GET | `/api/customers/:id` | 顧客詳細取得 | 必要 | 全員 |
| 16 | PUT | `/api/customers/:id` | 顧客更新 | 必要 | manager |
| 17 | DELETE | `/api/customers/:id` | 顧客削除 | 必要 | manager |
| 18 | GET | `/api/users` | 営業担当者一覧取得 | 必要 | manager |
| 19 | POST | `/api/users` | 営業担当者登録 | 必要 | manager |
| 20 | GET | `/api/users/:id` | 営業担当者詳細取得 | 必要 | manager |
| 21 | PUT | `/api/users/:id` | 営業担当者更新 | 必要 | manager |
| 22 | DELETE | `/api/users/:id` | 営業担当者削除 | 必要 | manager |

---

## 1. 認証 API

### POST `/api/auth/login`

ログイン認証を行う。

**リクエスト:**
```json
{
  "email": "yamada@example.com",
  "password": "password123"
}
```

| フィールド | 型 | 必須 | バリデーション |
|-----------|-----|------|---------------|
| email | string | YES | メール形式 |
| password | string | YES | 8文字以上 |

**レスポンス (200):**
```json
{
  "data": {
    "id": 1,
    "name": "山田太郎",
    "email": "yamada@example.com",
    "role": "sales",
    "department": "営業1課"
  }
}
```

**エラー (401):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "メールアドレスまたはパスワードが正しくありません"
  }
}
```

---

### POST `/api/auth/logout`

セッションを破棄しログアウトする。

**リクエスト:** なし

**レスポンス (200):**
```json
{
  "data": { "message": "ログアウトしました" }
}
```

---

### GET `/api/auth/me`

ログイン中のユーザー情報を返す。

**レスポンス (200):**
```json
{
  "data": {
    "id": 1,
    "name": "山田太郎",
    "email": "yamada@example.com",
    "role": "sales",
    "department": "営業1課"
  }
}
```

---

## 2. ダッシュボード API

### GET `/api/dashboard`

ダッシュボードに表示するサマリ情報を返す。

**レスポンス (200) — 営業担当の場合:**
```json
{
  "data": {
    "monthly_report_count": 15,
    "pending_approval_count": 3,
    "today_report": {
      "id": 42,
      "status": "draft"
    },
    "recent_reports": [
      {
        "id": 41,
        "report_date": "2026-02-14",
        "status": "approved",
        "visit_count": 3
      },
      {
        "id": 40,
        "report_date": "2026-02-13",
        "status": "submitted",
        "visit_count": 2
      }
    ]
  }
}
```

| フィールド | 型 | 説明 |
|-----------|-----|------|
| monthly_report_count | number | 当月の日報件数 |
| pending_approval_count | number | 未承認の日報件数（上長: 部下の件数、担当: 自分の件数） |
| today_report | object\|null | 本日の日報。未作成なら null |
| recent_reports | array | 直近5件の日報サマリ |

---

## 3. 日報 API

### GET `/api/reports`

日報一覧を取得する。営業担当は自分の日報のみ、上長は全員の日報を取得可能。

**クエリパラメータ:**

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|-----|------|-----------|------|
| page | number | NO | 1 | ページ番号 |
| per_page | number | NO | 20 | 1ページあたりの件数（最大100） |
| date_from | string | NO | - | 開始日（YYYY-MM-DD） |
| date_to | string | NO | - | 終了日（YYYY-MM-DD） |
| status | string | NO | - | draft / submitted / approved |
| user_id | number | NO | - | 担当者ID（上長のみ指定可） |

**レスポンス (200):**
```json
{
  "data": [
    {
      "id": 42,
      "user": {
        "id": 1,
        "name": "山田太郎"
      },
      "report_date": "2026-02-15",
      "status": "draft",
      "visit_count": 3,
      "created_at": "2026-02-15T09:00:00Z",
      "updated_at": "2026-02-15T09:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 42,
    "total_pages": 3
  }
}
```

---

### POST `/api/reports`

日報を新規作成する。訪問記録も同時に登録する。

**リクエスト:**
```json
{
  "report_date": "2026-02-15",
  "problem": "○○商事への見積もりの値引き幅について相談したい",
  "plan": "○○商事の見積もり作成、△△工業へ電話",
  "visit_records": [
    {
      "customer_id": 1,
      "content": "新商品の提案を実施。前向きに検討いただける様子。",
      "sort_order": 1
    },
    {
      "customer_id": 2,
      "content": "定期訪問。来月の発注について確認。",
      "sort_order": 2
    }
  ]
}
```

| フィールド | 型 | 必須 | バリデーション |
|-----------|-----|------|---------------|
| report_date | string | YES | YYYY-MM-DD形式、未来日不可 |
| problem | string | NO | - |
| plan | string | NO | - |
| visit_records | array | NO | - |
| visit_records[].customer_id | number | YES | 顧客マスタに存在すること |
| visit_records[].content | string | YES | 1文字以上 |
| visit_records[].sort_order | number | YES | 正の整数 |

**レスポンス (201):**
```json
{
  "data": {
    "id": 43,
    "user_id": 1,
    "report_date": "2026-02-15",
    "problem": "...",
    "plan": "...",
    "status": "draft",
    "visit_records": [ ... ],
    "created_at": "2026-02-15T10:00:00Z",
    "updated_at": "2026-02-15T10:00:00Z"
  }
}
```

**エラー (409):**
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "この日付の日報は既に存在します"
  }
}
```

---

### GET `/api/reports/:id`

日報の詳細を取得する。訪問記録・コメントも含む。

**レスポンス (200):**
```json
{
  "data": {
    "id": 42,
    "user": {
      "id": 1,
      "name": "山田太郎",
      "department": "営業1課"
    },
    "report_date": "2026-02-15",
    "problem": "○○商事への見積もりの値引き幅について相談したい",
    "plan": "○○商事の見積もり作成、△△工業へ電話",
    "status": "submitted",
    "visit_records": [
      {
        "id": 101,
        "customer": {
          "id": 1,
          "name": "佐藤",
          "company_name": "○○商事"
        },
        "content": "新商品の提案を実施。前向きに検討いただける様子。",
        "sort_order": 1
      },
      {
        "id": 102,
        "customer": {
          "id": 2,
          "name": "田中",
          "company_name": "△△工業"
        },
        "content": "定期訪問。来月の発注について確認。",
        "sort_order": 2
      }
    ],
    "comments": [
      {
        "id": 10,
        "user": {
          "id": 5,
          "name": "鈴木一郎"
        },
        "content": "値引きは最大10%まで。見積もりできたらレビューします。",
        "created_at": "2026-02-15T10:30:00Z"
      }
    ],
    "created_at": "2026-02-15T09:00:00Z",
    "updated_at": "2026-02-15T09:30:00Z"
  }
}
```

---

### PUT `/api/reports/:id`

日報を更新する。ステータスが `draft` の場合のみ更新可能。
訪問記録は全件差し替え（送信された内容で置き換え）。

**リクエスト:**
```json
{
  "report_date": "2026-02-15",
  "problem": "更新後の課題",
  "plan": "更新後の計画",
  "visit_records": [
    {
      "customer_id": 1,
      "content": "更新後の訪問内容",
      "sort_order": 1
    }
  ]
}
```

| フィールド | 型 | 必須 | バリデーション |
|-----------|-----|------|---------------|
| report_date | string | YES | YYYY-MM-DD形式、未来日不可 |
| problem | string | NO | - |
| plan | string | NO | - |
| visit_records | array | NO | - |

**レスポンス (200):** 日報詳細と同じ形式

**エラー (403):**
```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "提出済みまたは承認済みの日報は編集できません"
  }
}
```

---

### PATCH `/api/reports/:id/submit`

日報を提出する。ステータスを `draft` → `submitted` に変更する。

**リクエスト:** なし

**バリデーション:**
- ステータスが `draft` であること
- 訪問記録が1件以上存在すること

**レスポンス (200):**
```json
{
  "data": {
    "id": 42,
    "status": "submitted",
    "updated_at": "2026-02-15T11:00:00Z"
  }
}
```

**エラー (400):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "提出するには訪問記録が1件以上必要です"
  }
}
```

---

### PATCH `/api/reports/:id/approve`

日報を承認する。ステータスを `submitted` → `approved` に変更する。上長のみ実行可能。

**リクエスト:** なし

**バリデーション:**
- 実行者のロールが `manager` であること
- ステータスが `submitted` であること

**レスポンス (200):**
```json
{
  "data": {
    "id": 42,
    "status": "approved",
    "updated_at": "2026-02-15T12:00:00Z"
  }
}
```

---

## 4. コメント API

### GET `/api/reports/:id/comments`

指定した日報のコメント一覧を取得する。

**レスポンス (200):**
```json
{
  "data": [
    {
      "id": 10,
      "user": {
        "id": 5,
        "name": "鈴木一郎"
      },
      "content": "値引きは最大10%まで。",
      "created_at": "2026-02-15T10:30:00Z"
    }
  ]
}
```

---

### POST `/api/reports/:id/comments`

日報にコメントを追加する。上長のみ実行可能。

**リクエスト:**
```json
{
  "content": "値引きは最大10%まで。見積もりできたらレビューします。"
}
```

| フィールド | 型 | 必須 | バリデーション |
|-----------|-----|------|---------------|
| content | string | YES | 1文字以上 |

**レスポンス (201):**
```json
{
  "data": {
    "id": 11,
    "user": {
      "id": 5,
      "name": "鈴木一郎"
    },
    "content": "値引きは最大10%まで。見積もりできたらレビューします。",
    "created_at": "2026-02-15T14:00:00Z"
  }
}
```

---

## 5. 顧客マスタ API

### GET `/api/customers`

顧客一覧を取得する。

**クエリパラメータ:**

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|-----|------|-----------|------|
| page | number | NO | 1 | ページ番号 |
| per_page | number | NO | 20 | 1ページあたりの件数 |
| keyword | string | NO | - | 会社名・顧客名の部分一致検索 |

**レスポンス (200):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "佐藤",
      "company_name": "○○商事",
      "phone": "03-1234-5678",
      "email": "sato@example.com",
      "address": "東京都千代田区...",
      "created_at": "2026-01-10T09:00:00Z",
      "updated_at": "2026-01-10T09:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 35,
    "total_pages": 2
  }
}
```

---

### POST `/api/customers`

顧客を新規登録する。上長のみ実行可能。

**リクエスト:**
```json
{
  "name": "佐藤",
  "company_name": "○○商事",
  "phone": "03-1234-5678",
  "email": "sato@example.com",
  "address": "東京都千代田区..."
}
```

| フィールド | 型 | 必須 | バリデーション |
|-----------|-----|------|---------------|
| name | string | YES | 1〜100文字 |
| company_name | string | YES | 1〜200文字 |
| phone | string | NO | 電話番号形式 |
| email | string | NO | メール形式 |
| address | string | NO | - |

**レスポンス (201):** 顧客オブジェクト

---

### GET `/api/customers/:id`

顧客詳細を取得する。

**レスポンス (200):** 顧客オブジェクト

---

### PUT `/api/customers/:id`

顧客情報を更新する。上長のみ実行可能。

**リクエスト:** POST と同じ形式

**レスポンス (200):** 顧客オブジェクト

---

### DELETE `/api/customers/:id`

顧客を削除する。上長のみ実行可能。

**バリデーション:**
- 訪問記録に紐付いている顧客は削除不可

**レスポンス (200):**
```json
{
  "data": { "message": "削除しました" }
}
```

**エラー (409):**
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "訪問記録が紐付いているため削除できません"
  }
}
```

---

## 6. 営業マスタ API

### GET `/api/users`

営業担当者の一覧を取得する。上長のみ実行可能。

**クエリパラメータ:**

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|-----|------|-----------|------|
| page | number | NO | 1 | ページ番号 |
| per_page | number | NO | 20 | 1ページあたりの件数 |
| role | string | NO | - | sales / manager でフィルタ |

**レスポンス (200):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "山田太郎",
      "email": "yamada@example.com",
      "role": "sales",
      "department": "営業1課",
      "created_at": "2026-01-01T09:00:00Z",
      "updated_at": "2026-01-01T09:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 12,
    "total_pages": 1
  }
}
```

---

### POST `/api/users`

営業担当者を新規登録する。上長のみ実行可能。

**リクエスト:**
```json
{
  "name": "山田太郎",
  "email": "yamada@example.com",
  "password": "password123",
  "role": "sales",
  "department": "営業1課"
}
```

| フィールド | 型 | 必須 | バリデーション |
|-----------|-----|------|---------------|
| name | string | YES | 1〜100文字 |
| email | string | YES | メール形式、ユニーク |
| password | string | YES | 8文字以上 |
| role | string | YES | "sales" または "manager" |
| department | string | NO | 1〜100文字 |

**レスポンス (201):** ユーザーオブジェクト（password_hash は含まない）

**エラー (409):**
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "このメールアドレスは既に登録されています"
  }
}
```

---

### GET `/api/users/:id`

営業担当者の詳細を取得する。上長のみ実行可能。

**レスポンス (200):** ユーザーオブジェクト（password_hash は含まない）

---

### PUT `/api/users/:id`

営業担当者を更新する。上長のみ実行可能。

**リクエスト:**
```json
{
  "name": "山田太郎",
  "email": "yamada@example.com",
  "password": "newpassword123",
  "role": "sales",
  "department": "営業1課"
}
```

| フィールド | 型 | 必須 | バリデーション |
|-----------|-----|------|---------------|
| name | string | YES | 1〜100文字 |
| email | string | YES | メール形式、ユニーク（自分以外） |
| password | string | NO | 8文字以上（未指定時は変更しない） |
| role | string | YES | "sales" または "manager" |
| department | string | NO | 1〜100文字 |

**レスポンス (200):** ユーザーオブジェクト

---

### DELETE `/api/users/:id`

営業担当者を削除する。上長のみ実行可能。

**バリデーション:**
- 日報が紐付いているユーザーは削除不可
- 自分自身は削除不可

**レスポンス (200):**
```json
{
  "data": { "message": "削除しました" }
}
```

**エラー (409):**
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "日報が紐付いているため削除できません"
  }
}
```

import os
import psycopg
from psycopg.rows import dict_row

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5432/edu_news",
)


def get_conn():
    return psycopg.connect(DATABASE_URL, row_factory=dict_row)


def init_db():
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS articles (
                    id SERIAL PRIMARY KEY,
                    source_url TEXT UNIQUE NOT NULL,
                    raw_title TEXT NOT NULL,
                    original_published_at TIMESTAMPTZ,
                    status VARCHAR(30) NOT NULL DEFAULT 'DISCOVERED',
                    is_education BOOLEAN,
                    raw_content TEXT,
                    formatted_title TEXT,
                    formatted_content TEXT,
                    created_at TIMESTAMPTZ DEFAULT NOW(),
                    updated_at TIMESTAMPTZ DEFAULT NOW()
                );
                CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
            """)


def save_discovered_articles(articles: list[dict]):
    sql = """
        INSERT INTO articles (source_url, raw_title, original_published_at, status)
        VALUES (%(url)s, %(raw_title)s, %(published_at)s, 'DISCOVERED')
        ON CONFLICT (source_url) DO NOTHING;
    """
    with get_conn() as conn:
        with conn.cursor() as cur:
            for item in articles:
                cur.execute(sql, {
                    "url": item["url"],
                    "raw_title": item["raw_title"],
                    "published_at": item.get("original_published_at"),
                })


def get_pending_articles(limit: int = 10) -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, source_url AS url, raw_title
                FROM articles
                WHERE status = 'DISCOVERED'
                ORDER BY id ASC
                LIMIT %s;
                """,
                (limit,),
            )
            return cur.fetchall()


def update_raw_content(article_id: int, raw_content: str | None, original_published_at=None):
    new_status = "SCRAPED" if raw_content else "FAILED"
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE articles
                SET raw_content = %s,
                    original_published_at = %s,
                    status = %s,
                    updated_at = NOW()
                WHERE id = %s;
                """,
                (raw_content, original_published_at, new_status, article_id),
            )


def update_classification(article_id: int, is_education: bool):
    new_status = "EDU_MATCHED" if is_education else "SKIPPED_NOT_EDU"
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE articles
                SET is_education = %s,
                    status = %s,
                    updated_at = NOW()
                WHERE id = %s;
                """,
                (is_education, new_status, article_id),
            )


def update_validation(article_id: int, is_valid: bool):
    new_status = "VALIDATED" if is_valid else "VALIDATION_FAILED"
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE articles
                SET status = %s,
                    updated_at = NOW()
                WHERE id = %s;
                """,
                (new_status, article_id),
            )


def update_formatted_content(article_id: int, formatted_title: str, formatted_content: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE articles
                SET formatted_title = %s,
                    formatted_content = %s,
                    status = 'FORMATTED',
                    updated_at = NOW()
                WHERE id = %s;
                """,
                (formatted_title, formatted_content, article_id),
            )         

def get_published_articles(limit: int = 50) -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, formatted_title, formatted_content, source_url, original_published_at
                FROM articles
                WHERE status = 'PUBLISHED'
                ORDER BY original_published_at DESC NULLS LAST, updated_at DESC
                LIMIT %s;
                """,
                (limit,),
            )
            return cur.fetchall()

def get_article_by_id(article_id: int) -> dict | None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, formatted_title, formatted_content, source_url, original_published_at
                FROM articles
                WHERE id = %s AND status = 'PUBLISHED';
                """,
                (article_id,),
            )
            return cur.fetchone()         
def update_published_status(article_id: int, published: bool):
    new_status = "PUBLISHED" if published else "PUBLISH_FAILED"
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                UPDATE articles
                SET status = %s,
                    updated_at = NOW()
                WHERE id = %s;
                """,
                (new_status, article_id),
            )       
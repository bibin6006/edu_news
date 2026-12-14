from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from db import get_published_articles, get_article_by_id

app = FastAPI(title="Education News API")

# Allow React dev server (Vite/CRA) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/articles")
def list_articles(limit: int = 50):
    articles = get_published_articles(limit=limit)
    for a in articles:
        dt = a["original_published_at"]
        a["published_date"] = dt.strftime("%Y-%m-%d") if dt else None
    return articles


@app.get("/api/articles/{article_id}")
def read_article(article_id: int):
    article = get_article_by_id(article_id)
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    dt = article["original_published_at"]
    article["published_date"] = dt.strftime("%Y-%m-%d") if dt else None
    return article
import asyncio
from langgraph.graph import StateGraph, START, END

from db import init_db, save_discovered_articles, get_pending_articles
from nodes import classify_node, fetch_content_node,validate_node, format_node,publish_node
from state import ArticleState
from tools import fetch_pib_titles_tool


def route_after_classify(state: ArticleState):
    if state["is_education"]:
        return "fetch_content"
    return END

def route_after_validate(state: ArticleState):
    if state["is_valid"]:
        return "format"
    return END


builder = StateGraph(ArticleState)
builder.add_node("classify", classify_node)
builder.add_node("fetch_content", fetch_content_node)
builder.add_node("validate", validate_node)
builder.add_node("format", format_node)
builder.add_node("publish", publish_node)

builder.add_edge(START, "classify")
builder.add_conditional_edges("classify", route_after_classify)
builder.add_edge("fetch_content", "validate")
builder.add_conditional_edges("validate", route_after_validate)
builder.add_edge("format", "publish")
builder.add_edge("publish", END)

graph = builder.compile()


# async def main():
#     # 1. Initialize PostgreSQL table
#     init_db()

#     # 2. Run Tool 1 to fetch PIB titles & URLs (change limit=0 for full month)
#     print("Running Tool 1: Fetching PIB titles...")
#     articles = await fetch_pib_titles_tool.ainvoke({"months": 1, "limit": 230})
#     print(f"Fetched {len(articles)} articles from PIB.")

#     # 3. Save to PostgreSQL (duplicates ignored automatically)
#     save_discovered_articles(articles)

#     # 4. Pull pending articles from DB and run LangGraph
#     pending = get_pending_articles(limit=10)
#     print(f"Processing {len(pending)} pending articles...\n")

#     for article in pending:
#         await graph.ainvoke(article)


# if __name__ == "__main__":
#     asyncio.run(main())

async def main():
    # 1. Initialize PostgreSQL table
    init_db()

    # 2. Fetch today's PIB releases (default view on PIB)
    print("Running Tool 1: Fetching today's PIB titles...")
    articles = await fetch_pib_titles_tool.ainvoke({"limit": 0})
    print(f"Fetched {len(articles)} articles for today from PIB.")

    # 3. Save to PostgreSQL (duplicates ignored automatically)
    save_discovered_articles(articles)

    # 4. Pull pending articles from DB and run LangGraph
    pending = get_pending_articles(limit=100)
    print(f"Processing {len(pending)} pending articles...\n")

    for article in pending:
        await graph.ainvoke(article)

if __name__ == "__main__":
    asyncio.run(main())        
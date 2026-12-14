from langchain_ollama import ChatOllama
from pydantic import BaseModel, Field

from db import update_classification, update_raw_content,update_validation,update_formatted_content,update_published_status
from state import ArticleState
from tools import fetch_pib_content_tool

import re
from datetime import date, datetime
class ClassificationResult(BaseModel):
    is_education: bool = Field(
        description="True if the news title is about education, schools, colleges, universities, exams, scholarships, or education policy. Otherwise False."
    )


llm = ChatOllama(model="llama3.2:3b", temperature=0)
classifier_llm = llm.with_structured_output(ClassificationResult)


def classify_node(state: ArticleState) -> dict:
    prompt = (
        "Determine if the following news headline is related to education "
        "(schools, colleges, universities, exams, results, scholarships, or education policy).\n\n"
        f"Headline: {state['raw_title']}"
    )
    result = classifier_llm.invoke(prompt)
    update_classification(state["id"], result.is_education)
    print(f"[Classify] ID={state['id']} | is_education={result.is_education} | {state['raw_title']}")
    return {"is_education": result.is_education}



def parse_pib_date(text: str | None) -> date | None:
    if not text:
        return None
    # Matches only the date, e.g., "12 DEC 2026"
    match = re.search(r"(\d{1,2}\s+[A-Za-z]{3}\s+\d{4})", text)
    if match:
        dt_str = " ".join(match.group(1).split())
        try:
            return datetime.strptime(dt_str, "%d %b %Y").date()
        except ValueError:
            return None
    return None


async def fetch_content_node(state: ArticleState) -> dict:
    print(f"[Fetch Content] ID={state['id']} | Scraping {state['url']}...")
    result_data = await fetch_pib_content_tool.ainvoke({"url": state["url"]})

    content = result_data.get("content")
    parsed_date = parse_pib_date(result_data.get("published_at_str"))

    update_raw_content(state["id"], content, parsed_date)

    if content:
        print(f"[Fetch Content] ID={state['id']} | Saved {len(content)} chars.")
    else:
        print(f"[Fetch Content] ID={state['id']} | Failed to extract content.")

    return {"raw_content": content}


class ValidationResult(BaseModel):
    is_valid: bool = Field(
        description="True if the article has complete, readable content and is genuinely about education. False if it is too short, broken, or not education news."
    )


class FormattedArticle(BaseModel):
    formatted_title: str = Field(
        description="A clean, concise, reader-friendly headline for a news website."
    )
    formatted_content: str = Field(
        description="Well-structured article body in clean Markdown with short paragraphs and bullet points for key details."
    )


validator_llm = llm.with_structured_output(ValidationResult)
formatter_llm = llm.with_structured_output(FormattedArticle)


def validate_node(state: ArticleState) -> dict:
    raw_content = state.get("raw_content") or ""

    # Fast Python check first (saves an LLM call if scraping failed or text is too short)
    if len(raw_content.strip()) < 150:
        update_validation(state["id"], False)
        print(f"[Validate] ID={state['id']} | FAILED (content too short)")
        return {"is_valid": False}

    prompt = (
        "Check if this scraped press release is complete, readable, and genuinely about education "
        "(schools, colleges, universities, exams, scholarships, or education policy).\n\n"
        f"Title: {state['raw_title']}\n\n"
        f"Content:\n{raw_content[:2000]}"
    )
    result = validator_llm.invoke(prompt)
    update_validation(state["id"], result.is_valid)
    print(f"[Validate] ID={state['id']} | is_valid={result.is_valid}")
    return {"is_valid": result.is_valid}






def format_node(state: ArticleState) -> dict:
    prompt = (
        "Rewrite this official government press release into a clean, easy-to-read news article "
        "for students and educators. Keep all facts, dates, and numbers accurate. "
        "Do not invent any information.\n\n"
        f"Original Title: {state['raw_title']}\n\n"
        f"Original Content:\n{state['raw_content']}"
    )
    result = formatter_llm.invoke(prompt)
    update_formatted_content(
        state["id"],
        result.formatted_title,
        result.formatted_content,
    )
    print(f"[Format] ID={state['id']} | Formatted title: {result.formatted_title}")
    return {
        "formatted_title": result.formatted_title,
        "formatted_content": result.formatted_content,
    }

def publish_node(state: ArticleState) -> dict:
    update_published_status(state["id"], True)
    print(f"[Publish] ID={state['id']} | Live on website!")
    return {"published": True}
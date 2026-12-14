import asyncio
from typing import Optional
from urllib.parse import parse_qs, urljoin, urlparse

from bs4 import BeautifulSoup
from crawl4ai import AsyncWebCrawler, BrowserConfig, CacheMode, CrawlerRunConfig
from crawl4ai.markdown_generation_strategy import DefaultMarkdownGenerator
from langchain_core.tools import tool

PIB_ALL_RELEASES_URL = "https://www.pib.gov.in/allRel.aspx?reg=3&lang=1"
PIB_BASE_URL = "https://www.pib.gov.in/"
CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/124.0.0.0 Safari/537.36"
)


# async def _postback_select(page, select_id: str, event_target: str, target_value: str) -> bool:
#     await page.wait_for_selector(f"#{select_id}", timeout=15000)

#     current_val = await page.locator(f"#{select_id}").input_value()
#     if current_val == target_value:
#         return True

#     triggered = await page.evaluate(
#         """([sid, target, val]) => {
#             const sel = document.getElementById(sid);
#             if (!sel) return false;
#             const hasOption = Array.from(sel.options).some(o => o.value === val);
#             if (!hasOption) return false;

#             window.__pib_old = true;
#             sel.value = val;

#             if (typeof window.__doPostBack === "function") {
#                 window.__doPostBack(target, "");
#                 return true;
#             }

#             const form = document.forms["form1"] || sel.form || document.querySelector("form");
#             if (!form) return false;
#             let eventTargetInput = form.querySelector("input[name='__EVENTTARGET']");
#             if (!eventTargetInput) {
#                 eventTargetInput = document.createElement("input");
#                 eventTargetInput.type = "hidden";
#                 eventTargetInput.name = "__EVENTTARGET";
#                 form.appendChild(eventTargetInput);
#             }
#             eventTargetInput.value = target;
#             form.submit();
#             return true;
#         }""",
#         [select_id, event_target, target_value],
#     )
#     if not triggered:
#         return False

#     for _ in range(60):
#         await asyncio.sleep(0.5)
#         try:
#             is_old = await page.evaluate("window.__pib_old === true")
#             if not is_old:
#                 await page.wait_for_load_state("domcontentloaded")
#                 await page.wait_for_selector(f"#{select_id}", timeout=15000)
#                 if await page.locator(f"#{select_id}").input_value() == target_value:
#                     return True
#         except Exception:
#             continue

#     return False


# def _extract_articles_from_html(
#     html: str,
#     seen_keys: set[str],
#     articles: list[dict],
#     limit: int | None = None,
# ) -> None:
#     soup = BeautifulSoup(html, "html.parser")
#     for anchor in soup.select("a[href*='PressReleaseDetail']"):
#         href = (anchor.get("href") or "").strip()
#         title = " ".join(anchor.get_text(" ", strip=True).split())
#         if not href or not title:
#             continue

#         full_url = urljoin(PIB_BASE_URL, href)
#         prid = parse_qs(urlparse(full_url).query).get("PRID", [None])[0]
#         dedup_key = f"PRID:{prid}" if prid else full_url
#         if dedup_key in seen_keys:
#             continue

#         seen_keys.add(dedup_key)
#         articles.append({"raw_title": title, "url": full_url})
#         if limit is not None and len(articles) >= limit:
#             break


# async def _step_to_previous_month(page) -> bool:
#     month = int(await page.locator("#ContentPlaceHolder1_ddlMonth").input_value())
#     year = int(await page.locator("#ContentPlaceHolder1_ddlYear").input_value())

#     if month > 1:
#         ok = await _postback_select(
#             page,
#             "ContentPlaceHolder1_ddlMonth",
#             "ctl00$ContentPlaceHolder1$ddlMonth",
#             str(month - 1),
#         )
#     else:
#         ok = await _postback_select(
#             page,
#             "ContentPlaceHolder1_ddlYear",
#             "ctl00$ContentPlaceHolder1$ddlYear",
#             str(year - 1),
#         )
#         if ok:
#             ok = await _postback_select(
#                 page,
#                 "ContentPlaceHolder1_ddlMonth",
#                 "ctl00$ContentPlaceHolder1$ddlMonth",
#                 "12",
#             )

#     if ok:
#         await _postback_select(
#             page,
#             "ContentPlaceHolder1_ddlday",
#             "ctl00$ContentPlaceHolder1$ddlday",
#             "0",
#         )
#     return ok


# @tool
# async def fetch_pib_titles_tool(months: int = 1, limit: int = 0) -> list[dict]:
#     """Tool 1: Fetch PIB press release titles and URLs."""
#     max_articles = limit if limit > 0 else None
#     browser_cfg = BrowserConfig(headless=True, verbose=False, user_agent=CHROME_UA)
#     run_cfg = CrawlerRunConfig(
#         cache_mode=CacheMode.BYPASS,
#         wait_until="load",
#         page_timeout=60000,
#     )

#     seen_keys: set[str] = set()
#     articles: list[dict] = []

#     async with AsyncWebCrawler(config=browser_cfg) as crawler:
#         async def collect_all_releases(page, **kwargs):
#             for month_idx in range(months):
#                 if month_idx == 0:
#                     await _postback_select(
#                         page,
#                         "ContentPlaceHolder1_ddlday",
#                         "ctl00$ContentPlaceHolder1$ddlday",
#                         "0",
#                     )
#                 else:
#                     if not await _step_to_previous_month(page):
#                         break

#                 _extract_articles_from_html(await page.content(), seen_keys, articles, max_articles)
#                 if max_articles is not None and len(articles) >= max_articles:
#                     break
#             return page

#         crawler.crawler_strategy.set_hook("before_retrieve_html", collect_all_releases)
#         result = await crawler.arun(url=PIB_ALL_RELEASES_URL, config=run_cfg)

#         if not result.success and not articles:
#             print(f"[Tool 1 Error] Failed to crawl PIB releases: {result.error_message}")
#             return []

#     return articles

def _extract_articles_from_html(
    html: str,
    seen_keys: set[str],
    articles: list[dict],
    limit: int | None = None,
) -> None:
    soup = BeautifulSoup(html, "html.parser")
    for anchor in soup.select("a[href*='PressReleaseDetail']"):
        href = (anchor.get("href") or "").strip()
        title = " ".join(anchor.get_text(" ", strip=True).split())
        if not href or not title:
            continue

        full_url = urljoin(PIB_BASE_URL, href)
        prid = parse_qs(urlparse(full_url).query).get("PRID", [None])[0]
        dedup_key = f"PRID:{prid}" if prid else full_url
        if dedup_key in seen_keys:
            continue

        seen_keys.add(dedup_key)
        articles.append({"raw_title": title, "url": full_url})
        if limit is not None and len(articles) >= limit:
            break


@tool
async def fetch_pib_titles_tool(limit: int = 0) -> list[dict]:
    """Tool 1: Fetch today's PIB press release titles and URLs."""
    max_articles = limit if limit > 0 else None
    browser_cfg = BrowserConfig(headless=True, verbose=False, user_agent=CHROME_UA)
    run_cfg = CrawlerRunConfig(
        cache_mode=CacheMode.BYPASS,
        wait_until="load",
        page_timeout=60000,
    )

    seen_keys: set[str] = set()
    articles: list[dict] = []

    async with AsyncWebCrawler(config=browser_cfg) as crawler:
        result = await crawler.arun(url=PIB_ALL_RELEASES_URL, config=run_cfg)
        if not result.success:
            print(f"[Tool 1 Error] Failed to crawl PIB releases: {result.error_message}")
            return []

        _extract_articles_from_html(result.html or "", seen_keys, articles, max_articles)

    return articles
@tool
async def fetch_pib_content_tool(url: str) -> dict:
    """Tool 2: Fetch full text content and official publish date of a single PIB article URL."""
    clean_input_url = (url or "").strip()
    if not clean_input_url or " " in clean_input_url:
        return {"content": None, "published_at_str": None}

    full_url = urljoin(PIB_BASE_URL, clean_input_url)
    reader_url = full_url.replace("PressReleaseDetail.aspx", "PressReleasePage.aspx")

    browser_cfg = BrowserConfig(headless=True, verbose=False, user_agent=CHROME_UA)
    article_targets = [
        "#MinistryName",
        ".event-heading-background",
        "#PrDateTime",
        "#pibReleaseBody",
    ]
    markdown_gen = DefaultMarkdownGenerator(options={"ignore_links": True})

    async with AsyncWebCrawler(config=browser_cfg) as crawler:
        run_cfg = CrawlerRunConfig(
            cache_mode=CacheMode.BYPASS,
            wait_until="domcontentloaded",
            page_timeout=60000,
            target_elements=article_targets,
            exclude_all_images=True,
            markdown_generator=markdown_gen,
        )
        result = await crawler.arun(url=reader_url, config=run_cfg)
        if not result.success:
            print(f"[Tool 2 Error] {result.error_message}")
            return {"content": None, "published_at_str": None}

        soup = BeautifulSoup(result.html or "", "html.parser")
        date_el = soup.select_one("#PrDateTime")
        published_at_str = date_el.get_text(strip=True) if date_el else None

        content = str(result.markdown or "").strip()
        if not content:
            fallback_cfg = CrawlerRunConfig(
                cache_mode=CacheMode.BYPASS,
                wait_until="domcontentloaded",
                page_timeout=60000,
                exclude_all_images=True,
                markdown_generator=markdown_gen,
            )
            fallback_res = await crawler.arun(url=reader_url, config=fallback_cfg)
            if fallback_res.success:
                content = str(fallback_res.markdown or "").strip()

    return {"content": content if content else None, "published_at_str": published_at_str}
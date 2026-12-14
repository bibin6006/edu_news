from typing import Optional, TypedDict


class ArticleState(TypedDict):
    id: int
    url: str
    raw_title: str
    is_education: Optional[bool]
    raw_content: Optional[str]
    is_valid: Optional[bool]
    formatted_title: Optional[str]
    formatted_content: Optional[str]
    published: Optional[bool]
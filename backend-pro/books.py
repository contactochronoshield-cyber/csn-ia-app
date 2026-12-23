"""Rutas de libros de la comunidad. Se monta desde app.py con build_router(require_admin)."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

import books_core as core


class BookIn(BaseModel):
    title: str = Field(max_length=200)
    author: str = Field(max_length=200)
    license: str = Field(max_length=20)
    language: str = Field(max_length=8)
    summary: Optional[str] = Field(default="", max_length=400)
    body: str = Field(max_length=320000)
    rights_ok: bool = False


class ReportIn(BaseModel):
    reason: str = Field(max_length=400)


class DecisionIn(BaseModel):
    decision: str = Field(max_length=10)
    note: Optional[str] = Field(default=None, max_length=300)


def _run(fn, *a, **k):
    try:
        return fn(*a, **k)
    except core.BookError as exc:
        raise HTTPException(status_code=exc.code, detail=exc.message)


def _ip(request: Request):
    return request.client.host if request.client else "?"


def build_router(require_admin):
    router = APIRouter()

    @router.get("/books")
    def books(q: str = "", language: Optional[str] = None):
        return {"books": core.list_public(q=q[:80], language=language)}

    @router.get("/books/{book_id}")
    def book(book_id: int):
        return _run(core.get_public, book_id)

    @router.post("/books/submit", status_code=201)
    def submit(body: BookIn, request: Request):
        return _run(core.submit, body.model_dump(), _ip(request))

    @router.post("/books/{book_id}/report")
    def report(book_id: int, body: ReportIn, request: Request):
        return _run(core.report, book_id, body.reason, _ip(request))

    @router.get("/admin/books", dependencies=[Depends(require_admin)])
    def admin_list(status: str = "pending"):
        return {"books": core.admin_list(status)}

    @router.post("/admin/books/{book_id}/decision",
                 dependencies=[Depends(require_admin)])
    def admin_decide(book_id: int, body: DecisionIn):
        return _run(core.decide, book_id, body.decision, body.note)

    return router

"""Rutas de la tienda CSN. Se monta desde app.py con build_router(require_admin)."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

import store_core as core


class OrderIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(max_length=320)
    country: str = Field(min_length=2, max_length=2)
    address: str = Field(min_length=10, max_length=300)
    product: str = Field(max_length=40)
    quantity: int = 1
    radio_region: Optional[str] = Field(default=None, max_length=10)
    accepts_terms: bool = False


class QuoteIn(BaseModel):
    shipping_usd: float = Field(ge=0, le=5000)


class StatusIn(BaseModel):
    status: str = Field(max_length=20)
    tracking: Optional[str] = Field(default=None, max_length=80)
    note: Optional[str] = Field(default=None, max_length=300)


def _issue_activation_code(order):
    """Codigo firmado Ed25519 con el motor de licencias existente."""
    from license_engine import create_signed_license, LicenseSignatureError

    try:
        return create_signed_license(
            organization_name="Pocket Node pedido %s" % order["id"],
            plan="pocket-node",
            max_seats=1,
            expires_at=None,
            features=["misiones-especiales"],
            deployment_policy="sovereign",
        )
    except LicenseSignatureError as exc:
        raise core.StoreError(500, "No se pudo firmar la licencia: %s" % exc)


def _run(fn, *args, **kwargs):
    try:
        return fn(*args, **kwargs)
    except core.StoreError as exc:
        raise HTTPException(status_code=exc.code, detail=exc.message)


def build_router(require_admin):
    router = APIRouter()

    @router.get("/store/catalog")
    def catalog():
        cfg = core.load_config()
        return {
            "currency": cfg["currency"],
            "lead_time_weeks": cfg["lead_time_weeks"],
            "products": cfg["products"],
            "terms": core.TERMS,
        }

    @router.get("/store/plans")
    def plans():
        return {"plans": core.load_config()["plans"]}

    @router.post("/store/orders", status_code=201)
    def create_order(body: OrderIn):
        return _run(core.create_order, body.model_dump())

    @router.get("/store/orders/{order_id}")
    def order_status(order_id: int, token: str):
        def go():
            order = core.get_order(order_id)
            core.check_token(order, token)
            return core.public_view(order)
        return _run(go)

    @router.get("/admin/store/orders", dependencies=[Depends(require_admin)])
    def admin_list(status: Optional[str] = None):
        return {"orders": core.list_orders(status)}

    @router.post(
        "/admin/store/orders/{order_id}/quote",
        dependencies=[Depends(require_admin)],
    )
    def admin_quote(order_id: int, body: QuoteIn):
        return _run(core.set_quote, order_id, body.shipping_usd)

    @router.post(
        "/admin/store/orders/{order_id}/status",
        dependencies=[Depends(require_admin)],
    )
    def admin_status(order_id: int, body: StatusIn):
        return _run(
            core.set_status, order_id, body.status,
            tracking=body.tracking, note=body.note,
            issuer=_issue_activation_code,
        )

    return router

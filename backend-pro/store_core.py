"""Lógica de la tienda CSN (pedidos por encargo). Solo librería estándar.

Los pagos NO se procesan aquí: el cliente paga con el checkout del
proveedor (Wompi/PayPal). Este módulo registra el pedido, el envío
cotizado, el avance del armado y el código de activación.
"""

import json
import os
import re
import secrets
import sqlite3
import time
from pathlib import Path

BASE = Path(__file__).parent / "data"
DB_PATH = Path(os.getenv("CSN_STORE_DB", BASE / "store.db"))
CONFIG_PATH = Path(os.getenv("CSN_STORE_CONFIG", BASE / "store_config.json"))

FLOW = [
    "pending_quote",
    "pending_payment",
    "paid",
    "building",
    "testing",
    "shipped",
    "delivered",
]
EMAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,255}\.[^@\s]{2,}$")

TERMS = (
    "Cada unidad se arma a mano despues de recibir tu pago, por lo que "
    "debes esperar el plazo estimado antes del envio. El envio se cobra "
    "al cliente segun el pais de destino y se muestra antes de pagar. "
    "Los impuestos y aranceles de aduana del pais de destino los paga el "
    "cliente. El auditor de Wi-Fi es para redes propias o con autorizacion."
)

DEFAULT_CONFIG = {
    "currency": "USD",
    "home_country": "CO",
    "lead_time_weeks": "por definir",
    "products": {
        "pocket-node": {
            "name": "CSN Pocket Node (ESP32-S3)",
            "price_usd": None,
            "radio_regions": ["US915", "AU915", "EU868"],
        },
        "kit-ciberdefensa": {
            "name": "Kit Ciberdefensa CSN",
            "price_usd": None,
            "radio_regions": [],
        },
    },
    "shipping_usd": {"CO": None},
    "plans": [
        {
            "id": "csn-pro-mensual",
            "name": "CSN Pro mensual",
            "price_usd": 2.99,
            "price_cop": 12900,
            "billing": "google_play",
        },
        {
            "id": "csn-pro-anual",
            "name": "CSN Pro anual",
            "price_usd": None,
            "price_cop": None,
            "billing": "google_play",
        },
    ],
}


class StoreError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code
        self.message = message


def load_config():
    if CONFIG_PATH.exists():
        return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    return DEFAULT_CONFIG


def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute(
        """CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at INTEGER NOT NULL,
            token TEXT NOT NULL,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            country TEXT NOT NULL,
            address TEXT NOT NULL,
            product TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            radio_region TEXT,
            unit_cents INTEGER NOT NULL,
            shipping_cents INTEGER,
            status TEXT NOT NULL,
            tracking TEXT,
            activation_code TEXT,
            customs_notice INTEGER NOT NULL,
            note TEXT
        )"""
    )
    return con


def _cents(value):
    return None if value is None else int(round(float(value) * 100))


def create_order(data, cfg=None):
    cfg = cfg or load_config()
    product = cfg["products"].get(data["product"])
    if product is None:
        raise StoreError(404, "Producto no existe.")
    if product.get("price_usd") is None:
        raise StoreError(409, "Este producto aun no tiene precio publicado.")
    if not data.get("accepts_terms"):
        raise StoreError(422, "Debes aceptar las condiciones del pedido.")
    if not EMAIL_RE.match(data["email"]):
        raise StoreError(422, "Correo invalido.")
    country = data["country"].strip().upper()
    if not re.fullmatch(r"[A-Z]{2}", country):
        raise StoreError(422, "Pais debe ser codigo de 2 letras.")
    qty = int(data["quantity"])
    if not 1 <= qty <= 10:
        raise StoreError(422, "Cantidad entre 1 y 10.")
    region = data.get("radio_region")
    regions = product.get("radio_regions") or []
    if regions and region not in regions:
        raise StoreError(
            422, "Elige region de radio: " + ", ".join(regions) + "."
        )
    ship = _cents(cfg["shipping_usd"].get(country))
    status = "pending_quote" if ship is None else "pending_payment"
    token = secrets.token_urlsafe(16)
    con = connect()
    with con:
        cur = con.execute(
            """INSERT INTO orders (created_at, token, name, email, country,
               address, product, quantity, radio_region, unit_cents,
               shipping_cents, status, customs_notice)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (
                int(time.time()), token, data["name"].strip(),
                data["email"].strip().lower(), country,
                data["address"].strip(), data["product"], qty,
                region, _cents(product["price_usd"]), ship, status,
                0 if country == cfg.get("home_country", "CO") else 1,
            ),
        )
    order_id = cur.lastrowid
    con.close()
    out = public_view(get_order(order_id), cfg)
    out["tracking_token"] = token
    return out


def get_order(order_id):
    con = connect()
    row = con.execute(
        "SELECT * FROM orders WHERE id=?", (order_id,)
    ).fetchone()
    con.close()
    if row is None:
        raise StoreError(404, "Pedido no encontrado.")
    return dict(row)


def check_token(order, token):
    if not token or not secrets.compare_digest(order["token"], token):
        raise StoreError(404, "Pedido no encontrado.")


def public_view(o, cfg=None):
    cfg = cfg or load_config()
    total = None
    if o["shipping_cents"] is not None:
        total = o["unit_cents"] * o["quantity"] + o["shipping_cents"]
    done = o["status"] in ("shipped", "delivered")
    return {
        "id": o["id"],
        "status": o["status"],
        "product": o["product"],
        "quantity": o["quantity"],
        "country": o["country"],
        "currency": cfg.get("currency", "USD"),
        "items_total": o["unit_cents"] * o["quantity"] / 100,
        "shipping": None if o["shipping_cents"] is None
        else o["shipping_cents"] / 100,
        "total": None if total is None else total / 100,
        "lead_time_weeks": cfg.get("lead_time_weeks"),
        "customs_notice": bool(o["customs_notice"]),
        "terms": TERMS,
        "tracking": o["tracking"] if done else None,
        "activation_code": o["activation_code"] if done else None,
    }


def set_quote(order_id, shipping_usd):
    o = get_order(order_id)
    if o["status"] != "pending_quote":
        raise StoreError(409, "El pedido no espera cotizacion.")
    if shipping_usd < 0:
        raise StoreError(422, "Envio invalido.")
    con = connect()
    with con:
        con.execute(
            "UPDATE orders SET shipping_cents=?, status='pending_payment' "
            "WHERE id=?",
            (_cents(shipping_usd), order_id),
        )
    con.close()
    return get_order(order_id)


def set_status(order_id, status, tracking=None, note=None, issuer=None):
    """issuer: funcion(order) -> codigo de activacion (se usa al enviar)."""
    o = get_order(order_id)
    cur = o["status"]
    if cur == "cancelled" or cur == "delivered":
        raise StoreError(409, "El pedido ya esta cerrado.")
    if status == "cancelled":
        if cur in ("shipped", "delivered"):
            raise StoreError(409, "Un pedido enviado no se cancela.")
    else:
        if status not in FLOW:
            raise StoreError(422, "Estado desconocido.")
        if FLOW.index(status) <= FLOW.index(cur):
            raise StoreError(409, "Solo se puede avanzar de estado.")
        if cur == "pending_quote":
            raise StoreError(409, "Primero cotiza el envio.")
    code = o["activation_code"]
    if status == "shipped":
        if not tracking:
            raise StoreError(422, "Falta el numero de guia.")
        if issuer is not None and not code:
            code = issuer(o)
    con = connect()
    with con:
        con.execute(
            "UPDATE orders SET status=?, tracking=COALESCE(?, tracking), "
            "note=COALESCE(?, note), activation_code=? WHERE id=?",
            (status, tracking, note, code, order_id),
        )
    con.close()
    return get_order(order_id)


def list_orders(status=None):
    con = connect()
    if status:
        rows = con.execute(
            "SELECT * FROM orders WHERE status=? ORDER BY id DESC", (status,)
        ).fetchall()
    else:
        rows = con.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()
    con.close()
    return [dict(r) for r in rows]

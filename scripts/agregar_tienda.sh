#!/data/data/com.termux/files/usr/bin/bash
# Agrega la tienda (pedidos por encargo del Pocket Node) a backend-pro.
# Seguro de repetir: no pisa tu config y hace respaldo de app.py.
set -euo pipefail
cd ~/csn-ia-app
BP=backend-pro
mkdir -p "$BP/data" backend/docs

cat > "$BP/store_core.py" <<'CSN_EOF'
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
CSN_EOF

cat > "$BP/store.py" <<'CSN_EOF'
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
CSN_EOF

if [ ! -f "$BP/data/store_config.json" ]; then
cat > "$BP/data/store_config.json" <<'CSN_EOF'
{
  "currency": "USD",
  "home_country": "CO",
  "lead_time_weeks": "por definir",
  "products": {
    "pocket-node": {
      "name": "CSN Pocket Node (ESP32-S3)",
      "price_usd": null,
      "radio_regions": [
        "US915",
        "AU915",
        "EU868"
      ]
    },
    "kit-ciberdefensa": {
      "name": "Kit Ciberdefensa CSN",
      "price_usd": null,
      "radio_regions": []
    }
  },
  "shipping_usd": {
    "CO": null
  },
  "plans": [
    {
      "id": "csn-pro-mensual",
      "name": "CSN Pro mensual",
      "price_usd": 2.99,
      "price_cop": 12900,
      "billing": "google_play"
    },
    {
      "id": "csn-pro-anual",
      "name": "CSN Pro anual",
      "price_usd": null,
      "price_cop": null,
      "billing": "google_play"
    }
  ]
}
CSN_EOF
  echo "Creado $BP/data/store_config.json (pon aqui precios, envios y plazo)"
fi

cat > backend/docs/seguridad_camaras.md <<'CSN_EOF'
# Seguridad en camaras conectadas (guia defensiva)

Las camaras de seguridad conectadas a internet son de los dispositivos mas vulnerables en hogares y negocios. Esta guia explica los riesgos y como protegerse. No explica como atacar equipos.

## Por que son un riesgo
- Muchas salen con usuario y contrasena de fabrica que nadie cambia.
- Reciben pocas actualizaciones de firmware, o ninguna.
- Se exponen a internet sin querer por acceso remoto, UPnP o servicios P2P.
- Una camara comprometida da acceso a la imagen y tambien a la red donde esta conectada.
- Se instalan en todo el mundo, incluidos China, India, Pakistan, Colombia y Brasil, asi que el problema es global.

## Como protegerse
1. Cambia la contrasena de fabrica por una larga y unica.
2. Actualiza el firmware. Si el modelo ya no recibe parches, cambialo.
3. Desactiva UPnP y el acceso remoto que no uses.
4. Pon las camaras en una red de invitados o una red separada.
5. Activa la verificacion en dos pasos en la cuenta de la nube de la camara.
6. Revisa cada cierto tiempo que dispositivos hay en tu red.

## Como ayuda CSN IA
El modulo Mi red lista los dispositivos de tu propia red y avisa cuando uno parece una camara con servicios abiertos o configuracion debil, con una explicacion simple y el paso para corregirlo.

## Limites
Un escaneo de red solo ve camaras que estan conectadas a esa red. No detecta todas las camaras ocultas. Usa estas herramientas solo en redes propias o con autorizacion escrita del dueno.
CSN_EOF

if grep -q "store import build_router" "$BP/app.py"; then
  echo "app.py ya tiene la tienda."
elif grep -q "__main__" "$BP/app.py"; then
  echo "AVISO: app.py tiene bloque __main__. Agrega a mano antes de el:"
  echo "  from store import build_router as _sb"
  echo "  app.include_router(_sb(require_admin))"
else
  cp "$BP/app.py" "$BP/app.py.backup-tienda-$(date +%Y%m%d-%H%M%S)"
  printf '\n# --- Tienda CSN: pedidos por encargo ---\nfrom store import build_router as _build_store_router\napp.include_router(_build_store_router(require_admin))\n' >> "$BP/app.py"
  echo "Tienda montada en app.py"
fi

# Los pedidos tienen datos personales: nunca a GitHub.
touch .gitignore
for l in "backend-pro/data/store.db" "backend-pro/app.py.backup-*"; do
  grep -qxF "$l" .gitignore || echo "$l" >> .gitignore
done

python -m py_compile "$BP/store_core.py" "$BP/store.py" "$BP/app.py" && echo "Sintaxis OK"
echo
echo "Siguiente: reinicia backend-pro y prueba:  curl localhost:PUERTO/store/catalog"

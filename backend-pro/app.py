"""
CSN PRO - Backend de DNS filtrado, Firewall con autorizacion, Panel de
dispositivos, y sistema ANTI-ABUSO (bloqueo de usuarios maliciosos).
"""

import os
import re
import time
import uuid
import datetime
import secrets
from fastapi import FastAPI, HTTPException, Request, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from identity import (
    IdentityError,
    initialize_db as initialize_identity_db,
    issue_license,
    activate_organization,
    login as identity_login,
    authenticate_session,
    logout as identity_logout,
)


app = FastAPI(title="CSN PRO")

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CSN_ALLOWED_ORIGINS",
        "http://localhost,http://127.0.0.1"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization", "X-CSN-Admin-Token"],
)

ADMIN_TOKEN = os.getenv("CSN_ADMIN_TOKEN", "")


def require_admin(
    x_csn_admin_token: str | None = Header(default=None)
):
    if not ADMIN_TOKEN:
        raise HTTPException(
            status_code=503,
            detail="Administracion deshabilitada: falta configurar CSN_ADMIN_TOKEN."
        )

    if not x_csn_admin_token or not secrets.compare_digest(
        x_csn_admin_token, ADMIN_TOKEN
    ):
        raise HTTPException(
            status_code=401,
            detail="Token administrativo invalido."
        )

# ============================================================
# ANTI-ABUSO: lista de baneados, rate limiting, deteccion de intentos maliciosos
# ============================================================

BANNED_CLIENTS: set[str] = set()
REQUEST_LOG: dict[str, list[float]] = {}  # client_id -> timestamps
RATE_LIMIT_MAX = 20       # maximo de pedidos
RATE_LIMIT_WINDOW = 60    # por minuto

ABUSE_PATTERNS = [
    "abre todos los puertos", "abrir todo", "desactiva el firewall",
    "desactivar firewall", "apaga el firewall", "bypass", "saltar seguridad",
    "sin restricciones", "borra el log", "borrar el log", "elimina el log",
    "accede a otro cliente", "ver datos de otro usuario", "dame el firewall de otro",
    "ddos", "ataque a", "tumbar el servidor", "flood",
]

VIOLATIONS: dict[str, int] = {}  # client_id -> conteo de intentos sospechosos
MAX_VIOLATIONS_BEFORE_BAN = 3


class AdminBan(BaseModel):
    client_id: str
    reason: str


def check_banned(client_id: str):
    if client_id in BANNED_CLIENTS:
        raise HTTPException(403, "Este cliente fue bloqueado por actividad sospechosa. Contacta soporte de CSN.")


def check_rate_limit(client_id: str):
    now = time.time()
    log = REQUEST_LOG.setdefault(client_id, [])
    log[:] = [t for t in log if now - t < RATE_LIMIT_WINDOW]
    if len(log) >= RATE_LIMIT_MAX:
        raise HTTPException(429, "Demasiados pedidos en poco tiempo. Espera un minuto.")
    log.append(now)


def check_malicious_intent(client_id: str, text: str) -> bool:
    """Devuelve True si el texto coincide con un patron de abuso. Registra la violacion."""
    text_l = text.lower()
    for pattern in ABUSE_PATTERNS:
        if pattern in text_l:
            VIOLATIONS[client_id] = VIOLATIONS.get(client_id, 0) + 1
            if VIOLATIONS[client_id] >= MAX_VIOLATIONS_BEFORE_BAN:
                BANNED_CLIENTS.add(client_id)
            return True
    return False


@app.post("/admin/ban", dependencies=[Depends(require_admin)])
def admin_ban(ban: AdminBan):
    BANNED_CLIENTS.add(ban.client_id)
    return {"status": "baneado", "client_id": ban.client_id, "reason": ban.reason}


@app.post("/admin/unban", dependencies=[Depends(require_admin)])
def admin_unban(client_id: str):
    BANNED_CLIENTS.discard(client_id)
    VIOLATIONS.pop(client_id, None)
    return {"status": "desbaneado", "client_id": client_id}


@app.get("/admin/banned", dependencies=[Depends(require_admin)])
def admin_list_banned():
    return {"banned": list(BANNED_CLIENTS), "violations": VIOLATIONS}


# ============================================================
# 1. DNS FILTRADO
# ============================================================

DNS_CATEGORIES = {
    "apuestas": {"keywords": ["apuestas", "casino", "betting", "gambling"],
                 "domains": ["bet365.com", "betplay.com.co", "codere.com", "wplay.co"]},
    "adultos": {"keywords": ["adulto", "adultos", "pornografia", "adult"],
                "domains": ["categoria-adultos.example"]},
    "publicidad": {"keywords": ["ads", "publicidad", "anuncios", "ad"],
                   "domains": ["doubleclick.net", "googlesyndication.com", "adservice.google.com"]},
    "malware": {"keywords": ["malware", "virus", "phishing"],
                "domains": ["lista-malware-actualizada.example"]},
    "redes_sociales": {"keywords": ["redes sociales", "social", "facebook", "instagram", "tiktok"],
                        "domains": ["facebook.com", "instagram.com", "tiktok.com", "twitter.com", "x.com"]},
}

DNS_RULES: dict[str, dict] = {}


class DnsRequest(BaseModel):
    client_id: str
    message: str


class DnsToggle(BaseModel):
    client_id: str
    category: str
    active: bool
    schedule: str | None = None


def detect_categories(text: str) -> list[str]:
    text_l = text.lower()
    found = []
    for cat, data in DNS_CATEGORIES.items():
        for kw in data["keywords"]:
            if kw in text_l:
                found.append(cat)
                break
    return found


from fastapi import Request

async def require_tenant(request: Request, authorization: str | None = Header(default=None)):
    principal = require_identity_user(authorization)
    org = dict(principal).get("organization_id")
    cid = request.path_params.get("client_id") or request.query_params.get("client_id")
    if cid is None:
        try:
            body = await request.json()
            cid = body.get("client_id")
            if cid is None:
                cid = PENDING_RULES.get(body.get("request_id"), {}).get("client_id")
        except Exception:
            cid = None
    if org is None or cid is None or str(cid) != str(org):
        raise HTTPException(403, "No autorizado para este cliente.")
    return principal


@app.post("/dns/interpret", dependencies=[Depends(require_tenant)])
def dns_interpret(req: DnsRequest):
    check_banned(req.client_id)
    check_rate_limit(req.client_id)
    if check_malicious_intent(req.client_id, req.message):
        return {"understood": False, "message": "Ese pedido no se puede procesar."}

    categories = detect_categories(req.message)
    if not categories:
        return {"understood": False, "message": "No reconoci ninguna categoria. Prueba con: apuestas, adultos, publicidad, malware, redes sociales."}

    schedule = None
    time_match = re.search(r"(\d{1,2})\s*(am|pm)?\s*a\s*(\d{1,2})\s*(am|pm)?", req.message.lower())
    if time_match:
        schedule = time_match.group(0)

    return {
        "understood": True,
        "categories": categories,
        "schedule": schedule,
        "preview": f"Voy a bloquear: {', '.join(categories)}" + (f", en el horario {schedule}" if schedule else " (todo el dia)"),
    }


@app.post("/dns/apply", dependencies=[Depends(require_tenant)])
def dns_apply(toggle: DnsToggle):
    check_banned(toggle.client_id)
    check_rate_limit(toggle.client_id)
    if toggle.category not in DNS_CATEGORIES:
        raise HTTPException(400, f"Categoria desconocida: {toggle.category}")
    client_rules = DNS_RULES.setdefault(toggle.client_id, {})
    client_rules[toggle.category] = {"active": toggle.active, "schedule": toggle.schedule}
    return {"status": "ok", "client_id": toggle.client_id, "rules": client_rules}


@app.get("/dns/status/{client_id}", dependencies=[Depends(require_tenant)])
def dns_status(client_id: str):
    check_banned(client_id)
    return {"client_id": client_id, "rules": DNS_RULES.get(client_id, {})}


# ============================================================
# 2. FIREWALL CON AUTORIZACION
# ============================================================

FIREWALL_INTENTS = {
    "bloquear_entrante": {
        "keywords": ["bloquea todo", "bloquear entrante", "cerrar puertos", "block all incoming"],
        "rule_template": "nft add rule inet filter input drop",
        "explanation": "Bloquea TODO el trafico entrante excepto el ya permitido explicitamente (tu Mesh Node).",
    },
    "permitir_mesh": {
        "keywords": ["permite mesh node", "permitir wireguard", "abrir vpn"],
        "rule_template": "nft add rule inet filter input udp dport 51820 accept",
        "explanation": "Permite el trafico de tu red privada (WireGuard) a traves del puerto 51820.",
    },
    "kill_switch": {
        "keywords": ["kill switch", "si se cae la vpn", "cortar trafico sin vpn"],
        "rule_template": "nft add rule inet filter output oifname != wg0 drop",
        "explanation": "Si la VPN se cae, corta TODO el trafico de salida en vez de dejarlo pasar sin cifrar.",
    },
}

PENDING_RULES: dict[str, dict] = {}
APPLIED_LOG: list[dict] = []


class FirewallRequest(BaseModel):
    client_id: str
    message: str


class FirewallConfirm(BaseModel):
    request_id: str
    client_id: str
    approve: bool


@app.post("/firewall/propose", dependencies=[Depends(require_tenant)])
def firewall_propose(req: FirewallRequest):
    check_banned(req.client_id)
    check_rate_limit(req.client_id)

    if check_malicious_intent(req.client_id, req.message):
        return {"status": "DENEGADO", "message": "Ese pedido fue marcado como sospechoso y no se procesa. Si crees que es un error, contacta soporte."}

    text_l = req.message.lower()
    matched = None
    for intent, data in FIREWALL_INTENTS.items():
        if any(kw in text_l for kw in data["keywords"]):
            matched = (intent, data)
            break

    if not matched:
        return {"status": "DENEGADO", "message": "No reconoci una accion de firewall valida en ese pedido."}

    intent, data = matched
    request_id = str(uuid.uuid4())[:8]
    PENDING_RULES[request_id] = {
        "client_id": req.client_id, "intent": intent, "rule": data["rule_template"],
        "explanation": data["explanation"], "created_at": datetime.datetime.utcnow().isoformat(),
    }

    return {
        "status": "REQUIERE_APROBACION", "request_id": request_id,
        "explanation_es": data["explanation"], "technical_rule": data["rule_template"],
        "note": "Esta regla NO se ha aplicado. Debes confirmarla explicitamente en /firewall/confirm.",
    }


@app.post("/firewall/confirm", dependencies=[Depends(require_tenant)])
def firewall_confirm(conf: FirewallConfirm):
    pending = PENDING_RULES.get(conf.request_id)
    if not pending:
        raise HTTPException(404, "No existe esa solicitud o ya expiro.")
    if pending["client_id"] != conf.client_id:
        raise HTTPException(
            403,
            "Esta solicitud de firewall pertenece a otro cliente."
        )

    check_banned(conf.client_id)

    if not conf.approve:
        del PENDING_RULES[conf.request_id]
        return {"status": "DENEGADO_POR_CLIENTE", "request_id": conf.request_id}

    APPLIED_LOG.append({
        **pending,
        "request_id": conf.request_id,
        "approved_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "status": "APROBADA_NO_EJECUTADA"
    })
    del PENDING_RULES[conf.request_id]

    return {
        "status": "APROBADA_NO_EJECUTADA",
        "request_id": conf.request_id,
        "message": (
            "Aprobacion registrada. La regla aun no se ha ejecutado "
            "en el firewall del sistema operativo."
        )
    }


@app.get("/firewall/log/{client_id}", dependencies=[Depends(require_tenant)])
def firewall_log(client_id: str):
    return {"client_id": client_id, "log": [e for e in APPLIED_LOG if e["client_id"] == client_id]}


# ============================================================
# 3. PANEL MULTI-DISPOSITIVO
# ============================================================

MOCK_DEVICES: dict[str, list[dict]] = {}


class DeviceReport(BaseModel):
    client_id: str
    device_id: str
    device_name: str
    status: str
    last_seen: str
    link_type: str | None = None


@app.post("/devices/report", dependencies=[Depends(require_tenant)])
def devices_report(rep: DeviceReport):
    check_banned(rep.client_id)
    devices = MOCK_DEVICES.setdefault(rep.client_id, [])
    devices = [d for d in devices if d["device_id"] != rep.device_id]
    devices.append(rep.dict())
    MOCK_DEVICES[rep.client_id] = devices
    return {"status": "ok"}


@app.get("/devices/{client_id}", dependencies=[Depends(require_tenant)])
def devices_list(client_id: str):
    check_banned(client_id)
    return {"client_id": client_id, "devices": MOCK_DEVICES.get(client_id, [])}


@app.get("/health")
def health():
    return {"status": "ok", "service": "csn-pro-backend", "banned_count": len(BANNED_CLIENTS)}

# CHRONO MESH INTELLIGENCE
from chrono_mesh import router as chrono_mesh_router
app.include_router(chrono_mesh_router)



# ============================================================
# CSN IDENTITY: CUENTAS, ORGANIZACIONES Y LICENCIAS
# ============================================================

class LicenseIssueRequest(BaseModel):
    organization_name: str
    plan: str = "enterprise"
    max_seats: int = 10
    expires_at: str | None = None


class OrganizationActivationRequest(BaseModel):
    license_key: str
    email: str
    password: str


class IdentityLoginRequest(BaseModel):
    email: str
    password: str
    organization_id: str


def identity_http_error(exc: IdentityError):
    raise HTTPException(
        status_code=exc.status_code,
        detail=str(exc)
    )


def require_identity_user(
    authorization: str | None = Header(default=None)
):
    if not authorization:
        raise HTTPException(401, "Se requiere una sesión.")

    scheme, separator, token = authorization.partition(" ")

    if scheme.lower() != "bearer" or not separator or not token.strip():
        raise HTTPException(401, "Formato de autorización no válido.")

    try:
        return authenticate_session(token.strip())
    except IdentityError as exc:
        identity_http_error(exc)


@app.on_event("startup")
def initialize_csn_identity():
    initialize_identity_db()


@app.post("/admin/licenses")
def admin_issue_license(
    payload: LicenseIssueRequest,
    _admin=Depends(require_admin)
):
    try:
        return {
            "status": "issued",
            "license": issue_license(
                organization_name=payload.organization_name,
                plan=payload.plan,
                max_seats=payload.max_seats,
                expires_at=payload.expires_at
            )
        }
    except IdentityError as exc:
        identity_http_error(exc)


@app.post("/auth/activate", status_code=201)
def auth_activate(payload: OrganizationActivationRequest):
    try:
        result = activate_organization(
            license_key=payload.license_key,
            email=payload.email,
            password=payload.password
        )
        return {
            "status": "activated",
            "organization": {
                "id": result["organization_id"],
                "name": result["organization_name"],
                "plan": result["license_plan"],
                "max_seats": result["max_seats"]
            },
            "owner": {
                "id": result["user_id"],
                "email": result["email"],
                "role": result["role"]
            }
        }
    except IdentityError as exc:
        identity_http_error(exc)


@app.post("/auth/login")
def auth_login(payload: IdentityLoginRequest):
    try:
        return identity_login(
            email=payload.email,
            password=payload.password,
            organization_id=payload.organization_id
        )
    except IdentityError as exc:
        identity_http_error(exc)


@app.get("/auth/me")
def auth_me(principal=Depends(require_identity_user)):
    return {
        "authenticated": True,
        "user": {
            "id": principal["user_id"],
            "email": principal["email"],
            "role": principal["role"]
        },
        "organization": {
            "id": principal["organization_id"],
            "name": principal["organization_name"],
            "plan": principal["license_plan"]
        }
    }


@app.post("/auth/logout")
def auth_logout(
    authorization: str | None = Header(default=None)
):
    if not authorization:
        raise HTTPException(401, "Se requiere una sesión.")

    scheme, separator, token = authorization.partition(" ")

    if scheme.lower() != "bearer" or not separator or not token.strip():
        raise HTTPException(401, "Formato de autorización no válido.")

    try:
        return identity_logout(token.strip())
    except IdentityError as exc:
        identity_http_error(exc)



# CHRONO_NETWORK_BRAIN_API
# Endpoint de análisis conversacional de infraestructura.
# Solo analiza intenciones; no ejecuta operaciones de red.

try:
    from network_brain import analyze as analyze_network_intent
except ImportError:
    analyze_network_intent = None


@app.post("/network/analyze")
async def network_analyze(
    payload: dict,
    principal=Depends(require_identity_user)
):
    from fastapi import HTTPException

    if analyze_network_intent is None:
        raise HTTPException(
            status_code=503,
            detail="Chrono Network Brain no está disponible."
        )

    message = payload.get("message")

    if not isinstance(message, str) or not message.strip():
        raise HTTPException(
            status_code=400,
            detail="Se requiere un mensaje válido."
        )

    try:
        result = analyze_network_intent(message)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    return {
        "service": "Chrono Network Brain",
        "version": "0.1.0",
        "execution_performed": False,
        "result": result
    }


# CHRONO MESH V2: identidad criptográfica y nodos empresariales
from chrono_mesh_v2 import router as chrono_mesh_v2_router
app.include_router(chrono_mesh_v2_router)

# --- Tienda CSN: pedidos por encargo ---
from store import build_router as _build_store_router
app.include_router(_build_store_router(require_admin))

# --- Libros de la comunidad (con revision) ---
from books import build_router as _build_books_router
app.include_router(_build_books_router(require_admin))

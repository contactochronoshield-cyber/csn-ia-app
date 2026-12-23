"""Libros de la comunidad CSN: propuesta, revisión y publicación. Solo librería estándar.

Flujo: el usuario propone (pending) -> revisa el equipo (approved / rejected)
-> se publica solo lo aprobado. Cualquiera puede reportar un libro publicado:
con 3 reportes pasa a 'under_review' y se oculta hasta que se revise.
El contenido es solo texto y la app lo muestra como texto, nunca como HTML.
"""

import hashlib
import json
import os
import re
import time
from pathlib import Path
import sqlite3

BASE = Path(__file__).parent / "data"
DB_PATH = Path(os.getenv("CSN_BOOKS_DB", BASE / "books.db"))
BANNED_PATH = Path(os.getenv("CSN_BOOKS_BANNED", BASE / "books_banned.txt"))
SALT = os.getenv("CSN_BOOKS_SALT", "csn-books")

LICENSES = ("own", "public_domain", "cc0", "cc-by", "cc-by-sa",
            "cc-by-nc", "cc-by-nc-sa")
LANGS = ("es", "en", "pt", "uk", "other")
MIN_BODY, MAX_BODY = 200, 300000
DAILY_LIMIT = 5
REPORTS_TO_HIDE = 3
URL_RE = re.compile(r"https?://", re.I)
CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


class BookError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code
        self.message = message


def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute(
        """CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at INTEGER NOT NULL,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            language TEXT NOT NULL,
            license TEXT NOT NULL,
            summary TEXT,
            body TEXT NOT NULL,
            body_hash TEXT NOT NULL,
            status TEXT NOT NULL,
            flags TEXT NOT NULL,
            reports INTEGER NOT NULL DEFAULT 0,
            note TEXT,
            submitter TEXT NOT NULL
        )"""
    )
    con.execute(
        "CREATE TABLE IF NOT EXISTS book_reports ("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, book_id INTEGER NOT NULL, "
        "created_at INTEGER NOT NULL, reason TEXT NOT NULL, reporter TEXT NOT NULL)"
    )
    return con


def who(ip):
    return hashlib.sha256((SALT + "|" + str(ip)).encode()).hexdigest()[:24]


def _banned():
    if BANNED_PATH.exists():
        return [w.strip().lower() for w in
                BANNED_PATH.read_text(encoding="utf-8").splitlines()
                if w.strip() and not w.startswith("#")]
    return []


def _clean(s):
    return CTRL_RE.sub("", str(s or "")).strip()


def submit(data, ip):
    title = _clean(data.get("title"))
    author = _clean(data.get("author"))
    summary = _clean(data.get("summary"))[:300]
    body = CTRL_RE.sub("", str(data.get("body") or "")).strip()
    if not 3 <= len(title) <= 120:
        raise BookError(422, "El titulo debe tener entre 3 y 120 caracteres.")
    if not 2 <= len(author) <= 120:
        raise BookError(422, "Indica el autor o autora.")
    if data.get("license") not in LICENSES:
        raise BookError(422, "Elige una licencia valida.")
    if data.get("language") not in LANGS:
        raise BookError(422, "Idioma no valido.")
    if data.get("rights_ok") is not True:
        raise BookError(422, "Debes declarar que tienes derecho a publicarlo.")
    if len(body) < MIN_BODY:
        raise BookError(422, "El texto es muy corto (minimo %d caracteres)." % MIN_BODY)
    if len(body) > MAX_BODY:
        raise BookError(413, "El texto es muy largo (maximo %d caracteres)." % MAX_BODY)
    low = body.lower()
    if "<script" in low or "javascript:" in low or "<iframe" in low:
        raise BookError(422, "No se aceptan scripts ni codigo incrustado.")

    flags = []
    if len(URL_RE.findall(body)) > 5:
        flags.append("muchos_enlaces")
    for w in _banned():
        if w in low or w in title.lower():
            flags.append("palabra_vetada:" + w)
    if len(set(body.split())) < 30:
        flags.append("texto_repetitivo")

    h = hashlib.sha256(body.encode("utf-8")).hexdigest()
    sub = who(ip)
    con = connect()
    if con.execute("SELECT 1 FROM books WHERE body_hash=?", (h,)).fetchone():
        con.close()
        raise BookError(409, "Este texto ya fue enviado.")
    since = int(time.time()) - 86400
    n = con.execute(
        "SELECT COUNT(*) FROM books WHERE submitter=? AND created_at>?",
        (sub, since)).fetchone()[0]
    if n >= DAILY_LIMIT:
        con.close()
        raise BookError(429, "Llegaste al limite diario de envios.")
    with con:
        cur = con.execute(
            "INSERT INTO books (created_at,title,author,language,license,"
            "summary,body,body_hash,status,flags,submitter) "
            "VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (int(time.time()), title, author, data["language"], data["license"],
             summary, body, h, "pending", json.dumps(flags), sub))
    con.close()
    return {"id": cur.lastrowid, "status": "pending",
            "message": "Recibido. Aparecera cuando lo revise el equipo."}


def _pub(row, with_body=False):
    d = {"id": row["id"], "title": row["title"], "author": row["author"],
         "language": row["language"], "license": row["license"],
         "summary": row["summary"]}
    if with_body:
        d["body"] = row["body"]
    return d


def list_public(q="", language=None, limit=60):
    con = connect()
    sql = "SELECT * FROM books WHERE status='approved'"
    args = []
    if language:
        sql += " AND language=?"
        args.append(language)
    if q:
        sql += " AND (title LIKE ? OR author LIKE ? OR summary LIKE ?)"
        like = "%" + q.replace("%", "") + "%"
        args += [like, like, like]
    sql += " ORDER BY id DESC LIMIT ?"
    args.append(min(int(limit), 100))
    rows = con.execute(sql, args).fetchall()
    con.close()
    return [_pub(r) for r in rows]


def get_public(book_id):
    con = connect()
    row = con.execute("SELECT * FROM books WHERE id=? AND status='approved'",
                      (book_id,)).fetchone()
    con.close()
    if row is None:
        raise BookError(404, "Libro no encontrado.")
    return _pub(row, with_body=True)


def report(book_id, reason, ip):
    reason = _clean(reason)[:300]
    if len(reason) < 3:
        raise BookError(422, "Cuentanos brevemente el motivo.")
    con = connect()
    row = con.execute("SELECT status FROM books WHERE id=?", (book_id,)).fetchone()
    if row is None or row["status"] not in ("approved", "under_review"):
        con.close()
        raise BookError(404, "Libro no encontrado.")
    rep = who(ip)
    if con.execute("SELECT 1 FROM book_reports WHERE book_id=? AND reporter=?",
                   (book_id, rep)).fetchone():
        con.close()
        return {"status": "ya_reportado"}
    with con:
        con.execute("INSERT INTO book_reports (book_id,created_at,reason,reporter) "
                    "VALUES (?,?,?,?)", (book_id, int(time.time()), reason, rep))
        con.execute("UPDATE books SET reports=reports+1 WHERE id=?", (book_id,))
        n = con.execute("SELECT reports FROM books WHERE id=?",
                        (book_id,)).fetchone()[0]
        if n >= REPORTS_TO_HIDE:
            con.execute("UPDATE books SET status='under_review' WHERE id=?",
                        (book_id,))
    con.close()
    return {"status": "reportado"}


def admin_list(status="pending"):
    con = connect()
    rows = con.execute("SELECT * FROM books WHERE status=? ORDER BY id",
                       (status,)).fetchall()
    con.close()
    out = []
    for r in rows:
        d = _pub(r)
        d.update(status=r["status"], flags=json.loads(r["flags"]),
                 reports=r["reports"], preview=r["body"][:600], note=r["note"])
        out.append(d)
    return out


def decide(book_id, decision, note=None):
    new = {"approve": "approved", "reject": "rejected", "remove": "removed"}.get(decision)
    if new is None:
        raise BookError(422, "Decision no valida.")
    con = connect()
    if con.execute("SELECT 1 FROM books WHERE id=?", (book_id,)).fetchone() is None:
        con.close()
        raise BookError(404, "Libro no encontrado.")
    with con:
        con.execute("UPDATE books SET status=?, note=COALESCE(?,note), reports=0 "
                    "WHERE id=?", (new, note, book_id))
    con.close()
    return {"id": book_id, "status": new}

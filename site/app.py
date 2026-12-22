"""Serveur du site « Boutique en règle ».

Routes :
- GET  /                    la page d'audit
- POST /api/audit           lance un audit  {"url": "..."}
- POST /api/lead            enregistre un e-mail  {"email", "url", "score", "wants_pack"}
- GET  /api/config          lien du pack (PACK_URL)
- GET  /admin/leads.csv     export des contacts (?token=ADMIN_TOKEN)
- GET  /admin/audits.csv    export des audits   (?token=ADMIN_TOKEN)

Aucun cookie, aucun traceur. Les données restent dans DATA_DIR (jamais dans git).
"""

from __future__ import annotations

import csv
import hmac
import os
import re
import threading
import time
from collections import defaultdict, deque
from datetime import datetime, timezone
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from audit_core import AuditError, audit

BASE_DIR = Path(__file__).parent
STATIC_DIR = BASE_DIR / "static"
DATA_DIR = Path(os.environ.get("DATA_DIR", BASE_DIR / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "")
PACK_URL = os.environ.get("PACK_URL", "")

AUDITS_PER_HOUR = 8
LEADS_PER_HOUR = 20

app = FastAPI(title="Boutique en règle", docs_url=None, redoc_url=None, openapi_url=None)
_lock = threading.Lock()
_hits: dict[str, deque] = defaultdict(deque)


# ---------------------------------------------------------------------------
# Outils
# ---------------------------------------------------------------------------

def client_ip(request: Request) -> str:
    # Render place l'adresse du visiteur en tête de X-Forwarded-For.
    fwd = request.headers.get("x-forwarded-for", "")
    return fwd.split(",")[0].strip() or (request.client.host if request.client else "?")


def rate_limited(key: str, limit: int) -> bool:
    now = time.time()
    with _lock:
        q = _hits[key]
        while q and now - q[0] > 3600:
            q.popleft()
        if len(q) >= limit:
            return True
        q.append(now)
        return False


def safe_cell(value) -> str:
    """Empêche qu'une cellule soit lue comme une formule dans Excel."""
    text = str(value)
    return "'" + text if text[:1] in ("=", "+", "-", "@", "\t", "\r") else text


def append_csv(name: str, header: list[str], row: list) -> None:
    path = DATA_DIR / name
    with _lock:
        new = not path.exists()
        with path.open("a", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            if new:
                w.writerow(header)
            w.writerow([safe_cell(v) for v in row])


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")


@app.middleware("http")
async def security_headers(request: Request, call_next):
    resp = await call_next(request)
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Referrer-Policy"] = "no-referrer"
    resp.headers["X-Frame-Options"] = "DENY"
    resp.headers["Content-Security-Policy"] = (
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
        "frame-ancestors 'none'"
    )
    return resp


# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------

@app.get("/", include_in_schema=False)
def index():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/mentions-legales", include_in_schema=False)
def mentions():
    return FileResponse(STATIC_DIR / "mentions-legales.html")


@app.get("/confidentialite", include_in_schema=False)
def confidentialite():
    return FileResponse(STATIC_DIR / "confidentialite.html")


@app.get("/healthz", include_in_schema=False)
def healthz():
    return {"ok": True}


# ---------------------------------------------------------------------------
# API
# ---------------------------------------------------------------------------

class AuditIn(BaseModel):
    url: str = Field(max_length=300)


class LeadIn(BaseModel):
    email: str = Field(max_length=200)
    url: str = Field(default="", max_length=300)
    score: int | None = None
    wants_pack: bool = False


@app.get("/api/config")
def config():
    return {"pack_url": PACK_URL}


@app.post("/api/audit")
async def api_audit(body: AuditIn, request: Request):
    if rate_limited("audit:" + client_ip(request), AUDITS_PER_HOUR):
        return JSONResponse({"error": "Tu as fait beaucoup d'audits. Réessaie dans une heure."},
                            status_code=429)
    try:
        result = await run_in_threadpool(audit, body.url)
    except AuditError as e:
        return JSONResponse({"error": str(e)}, status_code=400)
    except Exception:
        return JSONResponse({"error": "L'analyse a échoué sur ce site. Réessaie plus tard."},
                            status_code=502)
    missing = [c.id for c in result.checks if not c.found]
    append_csv("audits.csv", ["date", "boutique", "score", "introuvables"],
               [now_iso(), result.url, f"{result.score}/{result.total}", " ".join(missing)])
    return result.as_dict()


EMAIL_RE = re.compile(r"^[^@\s,;]+@[^@\s,;]+\.[a-zA-Z]{2,}$")


@app.post("/api/lead")
def api_lead(body: LeadIn, request: Request):
    if rate_limited("lead:" + client_ip(request), LEADS_PER_HOUR):
        return JSONResponse({"error": "Trop de demandes. Réessaie plus tard."}, status_code=429)
    email = body.email.strip()
    if not EMAIL_RE.match(email):
        return JSONResponse({"error": "Adresse e-mail invalide."}, status_code=400)
    append_csv("leads.csv", ["date", "email", "boutique", "score", "veut_le_pack"],
               [now_iso(), email, body.url, "" if body.score is None else body.score,
                "oui" if body.wants_pack else "non"])
    return {"ok": True, "pack_url": PACK_URL if body.wants_pack else ""}


@app.get("/admin/{name}")
def admin_export(name: str, token: str = ""):
    if not ADMIN_TOKEN or not hmac.compare_digest(token, ADMIN_TOKEN):
        raise HTTPException(status_code=404)
    if name not in ("leads.csv", "audits.csv"):
        raise HTTPException(status_code=404)
    path = DATA_DIR / name
    if not path.exists():
        raise HTTPException(status_code=404, detail="Aucune donnée pour l'instant.")
    return FileResponse(path, media_type="text/csv", filename=name)


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

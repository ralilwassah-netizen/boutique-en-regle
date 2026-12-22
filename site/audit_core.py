"""Moteur d'audit de « Boutique en règle ».

Repérage automatique des 11 informations légales attendues sur une boutique en ligne
française, à partir de ses pages publiques. Ce n'est pas un conseil juridique :
« introuvable » veut dire « non trouvé par le script », jamais « illégal ».
"""

from __future__ import annotations

import ipaddress
import os
import re
import socket
import unicodedata
from dataclasses import dataclass, field
from urllib.parse import urljoin, urlparse

import httpx
from bs4 import BeautifulSoup

MAX_BYTES = 2 * 1024 * 1024  # 2 Mo par page
TIMEOUT_S = 8.0  # 8 s par page
MAX_REDIRECTS = 5
MAX_PAGES = 10
USER_AGENT = "BoutiqueEnRegle-Audit/1.0 (reperage automatique des mentions legales)"

# Pages qu'on essaie même si elles ne sont pas liées depuis l'accueil
# (chemins courants sur Shopify, WooCommerce, PrestaShop, Wix).
CANDIDATE_PATHS = [
    "/policies/legal-notice",
    "/policies/terms-of-service",
    "/policies/refund-policy",
    "/policies/privacy-policy",
    "/pages/mentions-legales",
    "/pages/contact",
    "/mentions-legales",
    "/cgv",
]

# Mots-clés pour repérer les liens utiles (comparés sans accents, en minuscules).
LINK_KEYWORDS = [
    "mentions", "legal", "cgv", "conditions", "terms", "retour", "rembourse",
    "refund", "retract", "confidentialite", "privacy", "donnees", "contact", "garantie",
]


def normalize(text: str) -> str:
    """Minuscules, sans accents, espaces simplifiés."""
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", text.lower())


class AuditError(Exception):
    """Erreur affichable telle quelle au commerçant."""


# ---------------------------------------------------------------------------
# Sécurité : n'analyser que des sites publics
# ---------------------------------------------------------------------------

def _allow_private() -> bool:
    return os.environ.get("ALLOW_PRIVATE") == "1"


def check_public_url(url: str) -> None:
    """Refuse les adresses internes (localhost, réseau privé, métadonnées cloud...)."""
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise AuditError("L'adresse doit commencer par http:// ou https://.")
    host = parsed.hostname
    if not host:
        raise AuditError("Adresse invalide.")
    if parsed.port not in (None, 80, 443) and not _allow_private():
        raise AuditError("Seuls les ports web standards sont acceptés.")
    if _allow_private():
        return
    try:
        infos = socket.getaddrinfo(host, parsed.port or 443, proto=socket.IPPROTO_TCP)
    except socket.gaierror:
        raise AuditError("Ce site est introuvable. Vérifie l'adresse.")
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if not ip.is_global or ip.is_multicast:
            raise AuditError("Cette adresse ne peut pas être analysée.")


def normalize_url(raw: str) -> str:
    raw = (raw or "").strip()
    if not raw:
        raise AuditError("Colle l'adresse de ta boutique.")
    if len(raw) > 300:
        raise AuditError("Adresse trop longue.")
    if not re.match(r"^https?://", raw, re.I):
        raw = "https://" + raw
    parsed = urlparse(raw)
    if not parsed.hostname or "." not in parsed.hostname and not _allow_private():
        raise AuditError("Adresse invalide. Exemple : maboutique.fr")
    return f"{parsed.scheme.lower()}://{parsed.netloc.lower()}/"


def fetch(client: httpx.Client, url: str) -> tuple[str, str] | None:
    """Télécharge une page (2 Mo max), en revérifiant chaque redirection.

    Renvoie (url_finale, html) ou None si la page n'existe pas.
    """
    for _ in range(MAX_REDIRECTS + 1):
        check_public_url(url)
        with client.stream("GET", url) as resp:
            if resp.is_redirect:
                location = resp.headers.get("location")
                if not location:
                    return None
                url = urljoin(url, location)
                continue
            if resp.status_code != 200:
                return None
            ctype = resp.headers.get("content-type", "")
            if "html" not in ctype and "text" not in ctype:
                return None
            chunks, size = [], 0
            for chunk in resp.iter_bytes():
                size += len(chunk)
                if size > MAX_BYTES:
                    break
                chunks.append(chunk)
            body = b"".join(chunks)
            encoding = resp.encoding or "utf-8"
            return str(resp.url), body.decode(encoding, errors="replace")
    return None


# ---------------------------------------------------------------------------
# Les 11 contrôles
# ---------------------------------------------------------------------------

@dataclass
class Page:
    url: str
    text: str  # texte normalisé
    links: list[tuple[str, str]]  # (texte normalisé du lien, url absolue)
    buttons: list[str]  # textes normalisés des boutons et liens


def parse_page(url: str, html: str) -> Page:
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "noscript", "template"]):
        tag.decompose()
    links = []
    buttons = []
    for a in soup.find_all("a", href=True):
        label = normalize(a.get_text(" ") + " " + (a.get("aria-label") or ""))
        links.append((label, urljoin(url, a["href"])))
        buttons.append(label)
    for b in soup.find_all(["button", "input"]):
        buttons.append(normalize(b.get_text(" ") + " " + (b.get("value") or "")))
    return Page(url=url, text=normalize(soup.get_text(" ")), links=links, buttons=buttons)


@dataclass
class Check:
    id: str
    label: str
    found: bool
    fix: str


@dataclass
class AuditResult:
    url: str
    score: int
    total: int
    checks: list[Check] = field(default_factory=list)
    pages_read: int = 0

    def as_dict(self) -> dict:
        return {
            "url": self.url,
            "score": self.score,
            "total": self.total,
            "pages_read": self.pages_read,
            "checks": [c.__dict__ for c in self.checks],
            "disclaimer": "Repérage automatique, pas un conseil juridique. "
                          "« Introuvable » veut dire que le script ne l'a pas trouvé "
                          "(texte en image, page au nom inhabituel...).",
        }


def _any(patterns: list[str], text: str) -> bool:
    return any(re.search(p, text) for p in patterns)


def run_checks(pages: list[Page]) -> list[Check]:
    all_text = " ".join(p.text for p in pages)
    all_links = [lbl for p in pages for lbl, _ in p.links]
    all_urls = [normalize(u) for p in pages for _, u in p.links] + [normalize(p.url) for p in pages]
    all_buttons = [b for p in pages for b in p.buttons]

    def link_or_url(label_patterns, url_patterns) -> bool:
        return any(_any(label_patterns, lbl) for lbl in all_links) or any(
            _any(url_patterns, u) for u in all_urls
        )

    checks = [
        Check(
            "mentions_legales", "Page de mentions légales",
            link_or_url([r"mentions? legales?", r"legal notice", r"informations? legales?"],
                        [r"mentions-legales", r"legal-notice", r"mentions_legales"]),
            "Ajoute une page « Mentions légales » liée en bas de chaque page : identité de "
            "l'entreprise, adresse, contact, immatriculation, hébergeur.",
        ),
        Check(
            "siret", "SIRET / SIREN / RCS / RM",
            _any([r"\bsiret\b", r"\bsiren\b", r"\br\.?c\.?s\b", r"registre du commerce",
                  r"repertoire des metiers", r"\brm\s*\d", r"\b\d{3} ?\d{3} ?\d{3}(?: ?\d{5})?\b(?=.{0,40}(rcs|siren|siret))"],
                 all_text),
            "Indique ton numéro SIREN ou SIRET (et RCS ou RM si tu es immatriculé) dans les "
            "mentions légales.",
        ),
        Check(
            "hebergeur", "Hébergeur identifié",
            _any([r"hebergeur", r"heberge par", r"hebergement du site", r"site heberge",
                  r"\bhost(ed by|ing provider)\b"], all_text),
            "Indique le nom, l'adresse et le téléphone de l'hébergeur du site dans les mentions "
            "légales (ta plateforme les donne dans son aide).",
        ),
        Check(
            "contact", "E-mail ou téléphone de contact",
            _any([r"[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}", r"(?:\+33|0033|\b0)\s?[1-9](?:[\s.-]?\d{2}){4}\b",
                  r"mailto:"], all_text + " " + " ".join(all_urls)),
            "Affiche une adresse e-mail (et si possible un téléphone) facile à trouver, par "
            "exemple dans le pied de page et les mentions légales.",
        ),
        Check(
            "cgv", "Conditions générales de vente (CGV)",
            link_or_url([r"\bcgv\b", r"conditions generales de vente", r"conditions generales",
                         r"terms of (service|sale)"],
                        [r"\bcgv\b", r"terms-of-service", r"conditions-generales"]),
            "Ajoute des CGV liées en bas de chaque page et acceptées avant le paiement.",
        ),
        Check(
            "retractation_14j", "Droit de rétractation de 14 jours",
            bool(re.search(r"retractation", all_text))
            and _any([r"\b14 jours\b", r"quatorze \(?1?4?\)? ?jours", r"\b14 \(quatorze\) jours"], all_text),
            "Explique dans les CGV que le client a 14 jours pour changer d'avis, comment faire, "
            "et qui paie le retour.",
        ),
        Check(
            "garantie_conformite", "Garantie légale de conformité",
            _any([r"garantie legale de conformite", r"l\.? ?217-\d", r"article l217"], all_text),
            "Mentionne la garantie légale de conformité (2 ans, articles L217-3 et suivants du "
            "Code de la consommation) dans les CGV.",
        ),
        Check(
            "vices_caches", "Garantie des vices cachés",
            _any([r"vices? caches?", r"\b1641\b"], all_text),
            "Mentionne la garantie des vices cachés (articles 1641 et suivants du Code civil) "
            "dans les CGV.",
        ),
        Check(
            "mediateur", "Médiateur de la consommation",
            _any([r"mediat(eur|ion) de la consommation", r"\bmediateur\b", r"\bmediation\b"], all_text),
            "Adhère à un médiateur de la consommation et indique son nom et son site dans les CGV.",
        ),
        Check(
            "bouton_retractation", "Lien ou bouton de rétractation visible",
            any(re.search(r"retract|withdraw", b) for b in all_buttons),
            "Ajoute un lien ou bouton bien visible du type « Me rétracter » qui mène au "
            "formulaire de rétractation (obligatoire depuis le 19/06/2026, directive UE 2023/2673).",
        ),
        Check(
            "confidentialite", "Politique de confidentialité",
            link_or_url([r"confidentialite", r"donnees personnelles", r"privacy", r"\brgpd\b"],
                        [r"privacy", r"confidentialite", r"donnees-personnelles"]),
            "Ajoute une politique de confidentialité (quelles données, pourquoi, combien de temps, "
            "comment les supprimer), liée en bas de chaque page.",
        ),
    ]
    return checks


def audit(raw_url: str) -> AuditResult:
    base = normalize_url(raw_url)
    headers = {"User-Agent": USER_AGENT, "Accept-Language": "fr-FR,fr;q=0.9"}
    timeout = httpx.Timeout(TIMEOUT_S)
    with httpx.Client(headers=headers, timeout=timeout, follow_redirects=False) as client:
        try:
            home = fetch(client, base)
        except AuditError:
            raise
        except httpx.HTTPError:
            raise AuditError("Le site n'a pas répondu à temps. Réessaie dans un moment.")
        if not home:
            raise AuditError("Impossible de lire la page d'accueil de ce site.")
        final_url, html = home
        pages = [parse_page(final_url, html)]
        site_host = urlparse(final_url).hostname

        # Liens utiles trouvés sur l'accueil (même site seulement), puis chemins courants.
        to_visit: list[str] = []
        for label, href in pages[0].links:
            parsed = urlparse(href)
            if parsed.hostname != site_host or parsed.scheme not in ("http", "https"):
                continue
            target = normalize(label + " " + parsed.path)
            if any(k in target for k in LINK_KEYWORDS):
                to_visit.append(href.split("#")[0])
        root = f"{urlparse(final_url).scheme}://{urlparse(final_url).netloc}"
        to_visit += [root + p for p in CANDIDATE_PATHS]

        seen = {final_url}
        for href in to_visit:
            if len(pages) >= MAX_PAGES:
                break
            if href in seen:
                continue
            seen.add(href)
            try:
                got = fetch(client, href)
            except (AuditError, httpx.HTTPError):
                continue
            if got and got[0] not in {p.url for p in pages}:
                pages.append(parse_page(*got))

    checks = run_checks(pages)
    score = sum(c.found for c in checks)
    return AuditResult(url=final_url, score=score, total=len(checks), checks=checks,
                       pages_read=len(pages))

# Boutique en règle : le site d'audit gratuit

Le commerçant colle l'adresse de sa boutique et voit en quelques secondes ce qui est introuvable (11 points),
avec la correction à faire. Il peut laisser son e-mail pour le rapport détaillé, et demander le pack à 29 €.
Repérage automatique, pas un conseil juridique.

## Contenu
- `app.py` : le serveur (page, audit, enregistrement des contacts, export).
- `audit_core.py` : le moteur d'audit (les 11 contrôles).
- `static/index.html`, `static/app.js`, `static/style.css` : la page, pensée pour mobile (trafic TikTok).
- `static/mentions-legales.html`, `static/confidentialite.html` : **à compléter** (champs jaunes `[...]`).

## Ce qui est enregistré (dans `DATA_DIR`, jamais dans git)
- `audits.csv` : chaque audit (date, boutique, score, points introuvables).
- `leads.csv` : les e-mails (date, e-mail, boutique, score, veut le pack oui/non).
- Export : `/admin/leads.csv?token=ADMIN_TOKEN` et `/admin/audits.csv?token=ADMIN_TOKEN`.

## Mettre en ligne
Voir `MISE-EN-LIGNE.md` à la racine du dépôt.

## Lancer en local
    pip install -r requirements.txt
    uvicorn app:app --reload
puis ouvrir http://127.0.0.1:8000.
Pour tester sur une fausse boutique servie sur ta machine : `ALLOW_PRIVATE=1 uvicorn app:app --reload`.

## Sécurité
- Seuls les sites publics sont analysés (adresses internes bloquées, chaque redirection revérifiée).
- Pages de 2 Mo maximum, 8 s maximum par page, 10 pages par audit, 8 audits par heure et par adresse IP.
- Aucun cookie, aucun outil de mesure tiers, polices système (pas de Google Fonts).
- Les cellules CSV sont protégées contre les formules Excel.

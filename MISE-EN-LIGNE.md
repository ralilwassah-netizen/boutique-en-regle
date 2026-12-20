# Mettre le site en ligne (sans coder, environ 30 minutes)

Tu n'as rien à programmer. Tu vas remplir quelques champs, cliquer dans Render, et le site sera en ligne.

> Rappel affiché sur le site : **repérage automatique, pas un conseil juridique.**

## Étape 1 : remplir tes informations (10 min)
Sur GitHub, ouvre ces deux fichiers et clique sur le crayon ✏️ pour les modifier :
- `site/static/mentions-legales.html`
- `site/static/confidentialite.html`

Remplace chaque texte entre crochets `[...]` (il apparaît surligné en jaune sur le site) :
ton nom, ton statut, ton SIREN, ton adresse (une domiciliation suffit), ton e-mail, l'hébergeur.
Pour l'hébergeur, recopie le nom et l'adresse de Render indiqués dans leurs conditions (render.com/terms).
Clique ensuite sur « Commit changes » en bas de la page.

**Important :** ne mets jamais en ligne le site avec des `[...]` encore visibles. Un site qui contrôle
les mentions légales des autres doit avoir les siennes complètes.

## Étape 2 : créer le site sur Render (10 min)
1. Va sur **render.com** et crée un compte avec « Sign in with GitHub ».
2. Clique sur **New +** puis **Blueprint**.
3. Choisis le dépôt **boutique-en-regle** (si tu ne le vois pas, clique sur « Configure GitHub » et autorise ce dépôt).
4. Render lit le fichier `render.yaml` et prépare tout. Il te demande la valeur de `PACK_URL` : **laisse vide** pour l'instant.
5. Clique sur **Apply**. Après 2 à 5 minutes, ton site est en ligne à une adresse du type
   `https://boutique-en-regle.onrender.com`.

Le fichier choisit le plus petit plan payant (« Starter ») avec un petit disque. Pourquoi payant :
le plan gratuit s'endort (la première visite met près d'une minute à charger, et un visiteur venu de
TikTok part avant) et il efface les e-mails récoltés à chaque redémarrage. Vérifie le prix exact sur
render.com/pricing avant de valider (quelques dollars par mois).

## Étape 3 : tester (2 min)
Ouvre ton adresse sur ton téléphone, colle l'adresse d'une boutique **que tu as le droit de tester**
(la tienne ou une boutique de démonstration) et vérifie que le score s'affiche.

## Étape 4 : ton nom de domaine (10 min, facultatif mais conseillé)
1. Achète un nom (par exemple chez OVH ou Gandi, quelques euros par an).
2. Dans Render : ton service > **Settings** > **Custom Domains** > ajoute ton nom.
3. Render t'indique une ligne à copier chez ton fournisseur de nom de domaine (enregistrement DNS).
   Le site marche sur ton nom après quelques minutes à quelques heures.

## Récupérer les e-mails et les audits
1. Dans Render : ton service > **Environment** > copie la valeur de `ADMIN_TOKEN` (c'est ton mot de passe, ne le partage pas).
2. Ouvre dans ton navigateur :
   - `https://TON-SITE/admin/leads.csv?token=TON_ADMIN_TOKEN` : les e-mails et qui veut le pack
   - `https://TON-SITE/admin/audits.csv?token=TON_ADMIN_TOKEN` : tous les audits (pour mesurer le test TikTok)
3. Le fichier s'ouvre dans Excel ou Google Sheets.

## Plus tard : le paiement à 29 €
1. Crée un « lien de paiement » à 29 € dans Stripe.
2. Dans Render > **Environment**, colle-le dans `PACK_URL` et enregistre. Le site redémarre tout seul.
3. Le bouton « Je veux le pack » enverra alors directement vers le paiement. Sans lien, il enregistre
   simplement la demande (c'est le test 3).

## Si quelque chose ne marche pas
Dans Render, onglet **Logs** : copie les dernières lignes et envoie-les à Claude.

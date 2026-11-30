# TODO

## Mascotte JUNO — eye-tracking + corps blob (2026-08-21)

- [x] `shared/juno-mascot/blob.spec.ts` — tests des fonctions pures (rouge d'abord)
- [x] `shared/juno-mascot/blob.ts` — `blobRadius`, `blobPath`, `eyeOffset`
- [x] `shared/juno-mascot/pointer-tracker.ts` — 1 listener pointermove + 1 rAF partagés
- [x] `shared/juno-mascot/juno-mascot.ts` — composant standalone (blob, regard, blink, hover)
- [x] Remplacer le SVG dupliqué dans `nav.ts`, `cta-final.ts`, `hero-chat.html`, `intake.html`
- [x] Nettoyer `styles.scss` (`juno-float`, `juno-spin`, `path:first-of-type`)
- [x] Vérifier : tests verts + rendu des 4 instances sur :4200

### Ajout — réaction au clic (2026-08-21)

- [x] `shared/juno-mascot/spring.spec.ts` + `spring.ts` — ressort amorti sous-critique
- [x] Branchement `pointerdown` : écrasement, rebond, sur-amplitude du blob, flinch

### Review

- Composant `<juno-mascot>` : corps régénéré par frame (Catmull-Rom fermé, deux
  sinus non harmoniques), regard lissé, clignement toutes les 4-7 s, squash au
  survol, float du personnage entier avec ombre réactive.
- Un seul `pointermove` et un seul rAF pour les 5 instances ; `IntersectionObserver`,
  pause onglet caché, et sortie immédiate en `prefers-reduced-motion`.
- 13 tests Vitest sur les fonctions pures (`blobRadius`, `blobPath`, `eyeOffset`).
- Régression attrapée en vérification navigateur : perte de l'encapsulation des
  règles de taille → voir `docs/LESSONS.md`.
- Clic : l'écrasement se maintient tant que le bouton est enfoncé, puis un ressort
  amorti (raideur 150, amortissement 7,5, sous-pas à 1/240 s pour ne pas diverger sur
  les frames longues) prend le relais. Mesuré en direct : maintien stable à 0,78 ;
  relâchement 0,78 → 1,08 → 0,97 → repos en ~2,2 s.
- `pointerup`/`pointercancel` sont écoutés sur la fenêtre : relâcher ailleurs ne laisse
  jamais la mascotte coincée à plat.
- Préexistant, non traité : `ng build` échoue sur le budget de `intake.scss`
  (20,08 kB pour 20 kB) — déjà le cas sur `main`.

## Back-office — onglet Tickets (2026-08-23)

Backlog interne JUNO, identifiants `JUNO-01`, `JUNO-02`… Liste filtrable par
statut, pas de lien avec les leads.

### Backend
- [x] Vitest en devDependency + script `test` (première infra de test du backend)
- [x] `tickets/ticket-key.spec.ts` — clé et séquence (rouge d'abord)
- [x] `tickets/ticket-key.ts` — `formatTicketKey`, `nextTicketSeq` (compteur atomique)
- [x] `models.ts` — schémas `Ticket` et `Counter`
- [x] `tickets/ticket.schema.ts` — Zod + OpenAPI
- [x] `tickets/tickets.routes.ts` — CRUD sous `requireAuth`, monté dans `app.ts`

### Frontend
- [x] `models/ticket.model.ts` + `services/ticket.service.ts`
- [x] `components/admin-tickets/` — table, filtres statut, création, édition, suppression
- [x] Route `admin/tickets` + onglet « Tickets » dans `layout.html`

### Vérification
- [x] Tests verts, build back + front
- [x] Essai navigateur : JUNO-01/02/03, filtre, changement de statut, suppression sans recyclage du numéro

### Review

- Backend calqué sur `portfolio/` : schéma Zod → OpenAPI, routes CRUD sous
  `requireAuth`, modèle Mongoose. Rien d'inédit à apprendre pour y revenir.
- Les identifiants viennent d'un compteur dédié (`counters`, `$inc` atomique
  sur un document unique), pas du nombre de tickets : deux créations
  simultanées ne peuvent pas se voir attribuer le même numéro, et un ticket
  supprimé ne libère pas le sien. Vérifié en direct : JUNO-02 supprimé, le
  ticket suivant est JUNO-04.
- Première infrastructure de test du backend (Vitest, 7 tests). Les specs sont
  exclues de `tsconfig` pour ne pas atterrir dans `dist/`.
- Statut et priorité se changent depuis la ligne, écriture optimiste avec
  retour à l'état précédent et message si l'API refuse.
- Régression attrapée en vérification navigateur : les `<select>` affichaient
  tous la première option — voir `docs/LESSONS.md`.
- Vérifié après rechargement complet : création (JUNO-05), persistance du
  statut, filtres et compteurs, suppression confirmée, zéro erreur console.

## Back-office — assignation des tickets (2026-08-23)

- [x] `ticket.schema.spec.ts` — assignation et désassignation (rouge d'abord)
- [x] `assignee` dans le schéma Zod, le modèle Mongoose et le filtre de liste
- [x] Colonne « assigné » éditable sur la ligne + champ dans l'éditeur
- [x] Filtre par personne, avec « Non assignés »
- [x] Vérification navigateur + état réel en base

### Review

- Liste fermée (`NOAH`, `JULIEN`) plutôt qu'un texte libre : à deux, une faute
  de frappe qui invente un troisième assigné coûte plus cher que la souplesse
  ne rapporte. Ajouter quelqu'un = une entrée dans `TICKET_ASSIGNEE`.
- `null` = personne, le ticket est au backlog commun. Le cas piégeux est la
  désassignation : `{ assignee: null }` doit effacer, `{}` ne doit rien
  toucher. Deux tests le figent, et c'est vérifié à l'API.
- Filtre par personne côté client, comme celui par statut, avec une entrée
  « Non assignés » — c'est la vue qui sert à piocher du travail.
- Anomalie constatée une fois pendant les essais (un statut revenu à « À
  faire ») et non reproduite depuis : trois vérifications enchaînées, à l'API
  puis dans l'interface, montrent le statut préservé par un changement
  d'assigné. Cause non établie ; à surveiller.

## Back-office — passage du tableau de tickets en kanban (2026-08-24)

- [x] `@angular/cdk@^21` (la version par défaut, 22, exige Angular 22)
- [x] `models/ticket-sort.spec.ts` + `ticket-sort.ts` — tri de colonne (rouge d'abord)
- [x] Colonnes À faire / En cours / Fait, cartes glissables, `onDrop` → statut
- [x] Sélecteurs conservés sur la carte (statut, priorité, assigné)
- [x] Filtre par personne remonté dans l'en-tête ; filtre par statut supprimé
- [x] Vérification navigateur + état réel en base

### Review

- Le glissé ne transporte que le statut : l'ordre dans une colonne est calculé
  (priorité puis numéro), donc rien à enregistrer et les deux comptes voient la
  même pile. `sortTickets` est pure et testée (5 tests).
- Le sélecteur de statut reste sur la carte : `cdkDrag` ne se pilote pas au
  clavier, sans lui l'écran serait inutilisable sans souris. Vérifié : il
  déplace bien la carte de colonne.
- `applyInline` est réutilisé tel quel — écriture optimiste, retour arrière et
  message si l'API refuse.
- Vérifié en direct : JUNO-03 glissé de « À faire » vers « Fait », `DONE`
  confirmé en base ; tri Haute avant Basse dans une colonne ; filtre par
  personne ; défilement horizontal des colonnes sous 900 px.
- Piège de vérification : `dragTo` de Playwright ne déclenche pas le CDK (pas
  de mouvements intermédiaires), il faut piloter la souris pas à pas. Un
  glissé « qui ne marche pas » en test automatisé n'est pas une preuve de bug.

## Backend — backlog de tickets sur une base séparée (2026-08-24)

- [x] `tickets-connection.spec.ts` + `tickets-connection.ts` (rouge d'abord)
- [x] `TICKETS_DATABASE_URL` dans la config, `Ticket`/`Counter` sur la connexion dédiée
- [x] Fermeture de la connexion dédiée dans `disconnectDb`
- [x] `.env.example` et README
- [x] Vérification avec deux bases réelles

### Review

- Répond à « les tickets sur la prod, le reste en local » sans proxy et sans
  toucher à l'authentification : une seule API, celle qui tourne en local, donc
  le JWT local reste valable pour tout. Rien à ouvrir publiquement.
- Variable absente = comportement d'avant. La production n'est pas concernée.
- La connexion est mémorisée : `Ticket` et `Counter` la partagent, sinon deux
  pools et un compteur potentiellement incohérent.
- Vérifié avec deux bases : le ticket créé atterrit dans `juno_backlog.tickets`
  avec son compteur, les anciens restent dans `juno.tickets`, et un lead créé
  dans la foulée va bien dans `juno.leads` et pas ailleurs.
- Le compteur vit avec les tickets : chaque base a sa séquence, donc aucune
  collision entre backlog local et backlog de production.
- Reste à faire côté Atlas : créer l'utilisateur `juno-tickets` avec un rôle
  limité aux collections `tickets` et `counters`, et fournir l'URI.

## Tarifs — page publique, étape du formulaire, gestion back-office (2026-10-12)

### Backend
- [x] `plans/plan.schema.ts` — Zod, `slugify`, `effectivePrice` (prix après remise)
- [x] `models.ts` — modèle `Plan` (prix mensuel/annuel, contenu, remise) + `abonnement` figé sur le lead
- [x] `plans/plans.routes.ts` — `GET /api/plans` public, CRUD back-office sous `requireAuth`
- [x] `POST /api/leads` accepte `formule` + `periode`, résout la formule côté serveur
- [x] Ligne « Abonnement » dans la notification interne

### Frontend
- [x] `/tarifs` — interrupteur Annuel/Mensuel (annuel par défaut), cartes, prix barrés, FAQ
- [x] Étape « Abonnement » dans `/projet`, préremplie par `?formule=…&periode=…`
- [x] Onglet back-office « Tarifs » — formules, remises, import de la grille de base
- [x] Abonnement affiché dans le détail d'une demande
- [x] Route prérendue + `render.yaml` + `sitemap.xml` + lien dans la nav, traductions EN/DE

### Review
- Prix lus dans le navigateur uniquement : un changement en back-office est en
  ligne tout de suite, sans rebuild. Contrepartie : le HTML prérendu de
  `/tarifs` ne contient pas les prix (Google les voit après exécution du JS).
- Le prix est recalculé et figé côté serveur à l'envoi : si une formule est
  renommée ou supprimée ensuite, la demande garde ce que le visiteur a vu.
  Formule inconnue → la demande est rangée en « À discuter ».
- Une remise avec une durée (« les 2 premiers mois ») ne s'applique qu'au
  mensuel. La logique de prix existe en double (`utils/pricing.ts` et
  `plan.schema.ts`) : les garder alignées.
- Vérifié en navigateur (Chrome headless) : import de la grille, remise −50 %
  sur 2 mois, `/tarifs` desktop et 390 px, parcours complet depuis « Choisir
  Croissance » jusqu'à la demande en base.

## JUNO-03 — Open Graph, Twitter et canonical (2026-09-30)

- [x] Constat reproduit en prod : aucune balise `og:*`, `twitter:*` ni `canonical`
- [x] `seo/seo.spec.ts` — `canonicalUrl` et description de chaque route publique (rouge d'abord)
- [x] `seo/seo.ts` + `seo/seo.service.ts` — balises par page depuis `route.title` et `route.data.description`
- [x] `app.routes.ts` — une description par page publique
- [x] `index.html` — balises communes (`og:type`, `og:image`, `twitter:card`…) + `public/og-image.png` 1200×630
- [x] Vérifier le HTML prérendu des 5 pages et la navigation côté client

### Review

- Les robots de partage n'exécutent pas le JavaScript : tout passe par le prérendu,
  vérifié dans `dist/frontend/browser/*/index.html` et non dans le navigateur seul.
- Bug attrapé à cette vérification : `og:title` reprenait le titre de la landing sur
  les autres pages, `Title.getTitle()` n'étant pas encore à jour à `NavigationEnd`.
  Le titre est maintenant calculé par `TitleStrategy.buildTitle` — voir `docs/LESSONS.md`.
- Hors périmètre : l'hôte du back-office sert la même landing prérendue, donc ces balises
  y figurent aussi (JUNO-07). Les versions EN/DE restent sans URL propre (JUNO-15).

## JUNO-10 — Défauts d'accessibilité Lighthouse (2026-10-02)

- [x] Constat reproduit : landing 98 (`landmark-one-main`), `/realisations` 98 (`heading-order` + `label-content-name-mismatch`, avec 2 projets simulés — la prod n'en a plus), connexion 97, mentions légales 98
- [x] `a11y.spec.ts` — un `<main>` par page, carousel sans `aria-label`, titres en h2 (rouge d'abord)
- [x] `<main>` sur la landing (hors `app-cta-final`, comme le portfolio), la connexion et les pages légales
- [x] Carousel : `h3` → `h2`, `aria-label` supprimé, image décorative, flèche en CSS
- [x] Lighthouse après : 100 sur landing, `/realisations`, `/projet`, mentions légales, confidentialité et connexion ; mise en page inchangée (positions et hauteurs identiques)

### Review

- Le ticket proposait de « faire commencer l'aria-label par le texte visible ». Impossible
  avec cette règle d'axe : elle compare le nom au texte du DOM concaténé **sans séparateur**
  entre les `<span>` (« 2026RestaurationGravaine caféVoir le projet »), qu'aucun libellé
  espacé ne contient. Supprimer l'`aria-label` règle le défaut et donne un nom issu du
  contenu — voir `docs/LESSONS.md`.
- Écart au ticket : le `<main>` manquait aussi sur les pages légales ; ajouté.
- Le « back-office » du ticket, c'est la page de connexion : les pages connectées avaient déjà leur `<main>`.
- Hors périmètre : la règle axe `region` (hors score Lighthouse) signale la section CTA de fin
  de page, qui reste hors `<main>` sur la landing et `/realisations`.

### Ajout — tableau comparatif (2026-10-12)
- [x] `PlanComparison` (un document, lignes groupées, cellules indexées par id de formule) + `GET`/`PUT /api/plans/comparison`
- [x] Tableau « Comparer les formules » sur `/tarifs` : ✓ / — / texte, première colonne figée, défilement horizontal sur téléphone
- [x] Éditeur dans l'onglet Tarifs : groupes, lignes, cellules, ordre, import du tableau de base
- [x] Meta description de `/tarifs` (exigée par `seo.spec.ts`, arrivé avec JUNO-03)


## Feature — abonnements payés en ligne via Stripe (2026-11-14)

### Stripe (compte Juno Agency, live)
- [x] 3 produits (`Abonnement Essentiel / Croissance / Performance`), 6 tarifs récurrents en EUR avec `lookup_key` `<slug>_<periode>`
- [x] Coupon `LANCEMENT_CROISSANCE` (−40 %, 2 mois) + code promo `LANCEMENT`
- [x] 6 liens de paiement (un par tarif), à envoyer à la main à un client

### Backend
- [x] `config.ts` — `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SITE_URL`
- [x] `billing/stripe.ts` — `ensurePrice` (le back-office reste la source des montants : tarif recréé si le prix de la formule a changé) et `ensureCoupon` (remise de la formule → coupon Stripe)
- [x] `billing/billing.routes.ts` — `POST /api/billing/checkout` public (rate limité), `GET /api/billing/subscriptions` et `/status` sous `requireAuth`
- [x] `webhooks/stripe.routes.ts` — `POST /api/webhooks/stripe`, signature obligatoire, resynchronise l'abonnement depuis Stripe à chaque événement
- [x] `models.ts` — modèle `Subscription` ; `mail/subscription-mails.ts` — notification interne au premier paiement
- [x] `render.yaml`, `backend/.env.example`

### Frontend
- [x] `/tarifs` — bouton « S’abonner » (Stripe Checkout), repli sur `/projet` tant que Stripe n'est pas configuré (503), lien « Pas encore de site ? », bandeau de retour `?abonnement=ok`, traductions EN/DE
- [x] Back-office — onglet « Abonnements » (`/admin/abonnements`, `RenderMode.Client`)

### Vérification
- [x] `tsc` backend + frontend, tests existants, build (6 routes prérendues, pas d'`admin/abonnements`)
- [x] Endpoints testés en local sans base ni clé : 503 non configuré, 400 données invalides, 401 back-office, signature du webhook acceptée / refusée
- [ ] Parcours complet avec une clé de test : paiement Checkout → webhook → ligne dans le back-office → mail interne
- [ ] Rendu du bouton et de l'onglet dans le navigateur

### Review
- Une remise sans nombre de mois devient un coupon `forever` : c'est ce que la page affiche (prix remisé sans « puis … »). À revoir si une remise de ce type est publiée un jour.
- Changer un prix dans le back-office crée un nouveau tarif Stripe au prochain paiement ; l'ancien reste actif pour les abonnés existants et les liens de paiement, qui ne suivent donc pas le changement.
- À faire côté dashboards : variables sur Render, endpoint de webhook dans Stripe (`https://agency-juno.com/api/webhooks/stripe`, événements `checkout.session.completed` et `customer.subscription.created|updated|deleted`).

## Landing — passe unslop, mode polish (2026-11-26)

Direction : le contour creux devient la signature, réservé au mot « dessiné »
(trait = esquisse, plein = construit). Palette, polices, graisse 800 et ordre des
sections conservés. Marquee : défilement conservé (choix de Noah).

- [x] Couleur : halo qui respire, grille du hero, voile clair de la vignette, reflet du bouton
- [x] Icônes : drapeaux emoji du sélecteur de langue
- [x] Copy : points finaux des titres, kicker du CTA redondant
- [x] Type : contour retiré partout sauf « dessiné » ; libellés en capitales espacées → casse normale
- [x] Layout : fenêtre de chat sans bande vide ; ticks sous les boutons
- [x] Détails : rayons cohérents (contrôles 8, pilules supprimées)
- [x] Motion : bouton magnétique, parallaxe, flottement, halo des chips, survol en translateY, titre mot à mot
- [x] Vérifier : tests verts, build, page avant/après en local

### Review

- 62 tests verts, build OK, pas de scroll horizontal à 390 px. Captures et page
  avant/après dans `.claude/screenshots/playwright/unslop-*`.
- Contour de « dessiné » : `paint-order: stroke fill` + remplissage `--bg` masque
  les contours superposés de la police variable (traits parasites dans le « e »).
  Ne marche que sur un fond uni `--bg`.
- Bug préexistant corrigé : dans la démo, la carte maquette (`overflow: hidden`)
  rétrécissait à 0 px dès que le fil débordait, car les items d'une colonne flex
  rétrécissent par défaut. → `.cw-thread > * { flex-shrink: 0 }`.
- Les classes globales `.eyebrow`, `.btn` et `.acc` changent aussi sur les pages
  légales, login, portfolio et intake (casse normale, plus de reflet).
- Préexistant, non traité : 12 des fichiers touchés n'étaient déjà pas au format
  Prettier sur `main`.

### Retours de Noah (2026-11-30)

- [x] Sélecteur de langue d'origine restauré (drapeaux, pilule)
- [x] Démo du hero : 280 px minimum pour le fil au repos (240 px sur mobile), max 400 px
- [x] Grille d'architecte du hero remise
- [x] CTA final : « JUN » en creux, la mascotte à la place du O (texte masqué « JUNO » pour les lecteurs d'écran)
- [x] Navbar : même logo que le CTA final (« JUN » en creux, mascotte en O, rapport 0,75)
- [x] Vérifié : 62 tests verts, build OK, 1440 et 390 px sans scroll horizontal

## Composant logo partagé (2026-11-30)

- [x] Test : les 4 emplacements utilisent `<juno-logo>`, plus aucun logo écrit à la main
- [x] `shared/juno-logo/juno-logo.ts` — « JUN » en creux + mascotte en O, taille pilotée par `font-size`
- [x] Remplacer dans nav, CTA final, `/projet` (rail), pages légales
- [x] Vérifier : tests, build, rendu des 4 emplacements desktop + mobile

### Review

- `<juno-logo>` dimensionné par `font-size` (lettres 1em, mascotte 0,75em, trait
  `max(1.25px, 0.01em)`) : un seul réglage par emplacement.
- Mesuré avant/après : navbar 32 px / 54,8 px de large et CTA 453,6 × 246 px
  identiques ; mascotte du CTA 226 → 225 px (0,75 em).
- `/projet` et pages légales passent de mascotte + « JUNO » plein (20 px) au logo
  creux, à la taille de la navbar (32 px, 28 px sous 460 px).
- Garde-fou : `a11y.spec.ts` échoue si un emplacement réécrit le logo à la main.

## Pages — passe unslop alignée sur la landing (2026-11-30)

Référence : la passe de la landing (PR #11). Mêmes règles, mêmes tokens :
`--ease`, `.eyebrow` (mono 13 px, casse normale), rayon 4 px, pas de point final
dans les titres, hover par changement de surface (pas de lévitation), aucune
boucle infinie décorative, tailles sur la grille de 4 px (fini les 10,5 / 11,5 /
12,5 / 13,5 px).
Règle : les retraits de slop objectif passent en lot ; chaque élément d'identité
est nommé et validé un par un (voir LESSONS.md).

Branche `style/pages-unslop`, partie de `style/landing-unslop` (elle a besoin de
`--ease` et du nouveau `.eyebrow`). Un commit par page.

### Inventaire

| Route | Composant | Taille scss | Signaux relevés |
|---|---|---|---|
| `/tarifs` | `pricing` | 507 l | kicker en capitales espacées 0,22em, titre avec point final, badge, en-têtes de groupe et « bientôt » en capitales, pastilles 999 px |
| `/realisations` | `portfolio` + `carousel` + `detail` | 133 + 329 + 297 l | kicker 0,22em, 7 libellés en capitales espacées, halo derrière la carte, lévitation au survol (-6 px), flou sur les étiquettes |
| `/mentions-legales`, `/confidentialite` | `legal` | 128 l | liens de pied en capitales |
| `/projet` | `intake` | 1486 l | 7 libellés en capitales, 6 boucles infinies (barre de progression, bouton aperçu, pastille, étape active, squelette), reflet au survol du bouton, lueur de la barre, 2 lévitations, `transition: all` |
| `/admin/login` | `login` | 142 l | halo radial, carte en verre (flou 16 px, rayon 20 px), libellé en capitales |
| `/admin/*` | 7 composants | ~2 400 l | capitales espacées, flous, pastilles (outil interne) |

### Lot 1 — `/tarifs`
- [x] `.kicker` : casse normale, mono 13 px, tirets conservés
- [x] Titre sans point final (fr / en / de)
- [x] Badge, en-têtes de groupe du comparatif, « bientôt » : casse normale, mono 13 px
- [x] `.promo-chip`, `.soon` : rayon 4 px
- [x] Squelette de chargement : pulsation **conservée** (c'est un état de chargement, pas un ornement)

### Lot 2 — `/realisations`
- [x] `.kicker` (tirets conservés), `.link` et libellés du carrousel / de la fiche en casse normale
- [x] Halo `.glow` derrière la carte de face retiré (même traitement que la démo du hero)
- [x] Survol des cartes : changement de surface, plus de translateY(-6 px)
- [x] Transitions sur `var(--ease)`

### Lot 3 — pages légales
- [x] `.lnav` en casse normale, mono 13 px

### Lot 4 — `/projet` (page de conversion, la plus lourde)
- [x] Libellés `qsec`, `rg-h`, `redit`, bouton aperçu : casse normale
- [x] Barre de progression : reflet en boucle et lueur retirés, le remplissage reste animé
- [x] Bouton aperçu « mis à jour » : pastille fixe au lieu de deux pulsations infinies
- [x] Étape active du rail : plus de pulsation, état marqué par le contraste
- [x] Bouton « Continuer » : reflet au survol retiré, `scale(0.98)` à l'appui comme `.btn`
- [x] 2 lévitations au survol → changement de surface ; `transition: all` → propriétés nommées
- [x] Squelette de maquette : reflet de chargement **conservé**

### Éléments d'identité — tranchés par Noah (2026-11-30)
- Grille d'architecte carrée derrière `/projet` : **gardée**
- Tirets de part et d'autre du kicker (`/tarifs`, `/realisations`) : **gardés**
- Onde de la coche de confirmation à la fin de `/projet` : **gardée**
- Périmètre : **pages publiques seulement**, login et back-office hors passe

### Vérification (par lot)
- [x] Captures avant / après en 1440 et 390 px, sans scroll horizontal (API simulée pour `/tarifs` et `/realisations`)
- [x] `ng test` (68 verts) et `ng build` OK, aucun budget dépassé
- [ ] Avant / après Linky mis à jour si Noah le souhaite

### Review

- 4 commits, un par page. Aucun élément d'identité retiré : grille de `/projet`,
  tirets du kicker, onde de la coche, chiffre géant en creux des questions,
  carrousel 3D et sélecteurs en pilule (période, langue) restent.
- Hors plan, même règle appliquée : la pastille « JUNO dessine en direct » de
  `/projet` ne pulse plus (boucle décorative) ; le texte écrit maintenant
  « JUNO » en capitales dans la source, la casse ne venait que du CSS.
- Gardés volontairement : pulsation et reflet des squelettes de chargement,
  secousse sur erreur, onde ponctuelle du bouton aperçu, flou du fond de la
  fiche projet (c'est une modale), maquette client de `/projet` (capitales et
  tailles de 8,5 px : elles imitent le site du client, pas l'interface JUNO).
- Puces de `/projet` passées à 4 px comme celles de la démo du hero.
- Le doublon de `.doc` vu sur la page légale venait du rechargement à chaud du
  serveur de dev (HMR) ; le HTML prérendu n'en a qu'une.

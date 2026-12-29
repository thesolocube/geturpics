# 01 — Vue d'ensemble d'EventFace (`geturpics`)

## Objectif du projet
**EventFace** est une plateforme événementielle de gestion, d'indexation biométrique et de distribution intelligente de photos grâce à la **reconnaissance faciale par IA** (InsightFace ArcFace) et à la **recherche vectorielle** (`pgvector` sous PostgreSQL 16).

Elle permet aux photographes de déposer rapidement leurs albums haute résolution et aux invités de retrouver en quelques secondes toutes les photos où ils apparaissent à partir d'un simple selfie.

---

## Personas & Parcours Utilisateurs

### 1. Invité (`ROLE_GUEST`)
- **Objectif** : Retrouver et télécharger ses photos d'un événement sans créer de compte.
- **Parcours** :
  1. Saisit le **code d'accès** unique de l'événement (ex. `GALA26`) via `GET /api/v1/events/access?code=...`.
  2. Parcourt la galerie (selon le `clientAccessMode` configuré) et ouvre la visionneuse HD.
  3. Effectue une **recherche par selfie** (webcam ou import) via `POST /api/v1/photos/events/{eventId}/search-by-selfie`.
  4. Télécharge ses photos sélectionnées ou l'album complet en **archive ZIP**.

### 2. Photographe (`ROLE_PHOTOGRAPHER`)
- **Objectif** : Créer des événements, importer des photos en masse et suivre le traitement IA.
- **Parcours** :
  1. Soumet une demande d'inscription (`POST /api/v1/auth/register`) qui crée un compte au statut `PENDING`.
  2. Une fois approuvé (`APPROVED`) par un administrateur, se connecte (`POST /api/v1/auth/login`) pour obtenir un JWT.
  3. Crée un événement (`POST /api/v1/events`) et obtient un code invité unique de 6 caractères.
  4. Dépose les photos par **URL pré-signée directe vers MinIO** (`POST /api/v1/photos/upload-url` puis `PUT` S3 puis `POST /api/v1/photos/confirm`).

### 3. Administrateur (`ROLE_ADMIN`)
- **Objectif** : Contrôler et sécuriser l'accès des photographes à la plateforme.
- **Parcours** :
  1. Se connecte via l'onglet **Admin** (compte initialisé par `DataInitializer` si absent).
  2. Consulte les indicateurs (`PENDING`, `APPROVED`, `REJECTED`, total) via `GET /api/v1/admin/stats`.
  3. Filtre les demandes (`GET /api/v1/admin/photographers?status=...`).
  4. **Autorise** (`POST /api/v1/admin/photographers/{id}/approve`) ou **refuse/révoque** (`POST /api/v1/admin/photographers/{id}/reject`) l'accès d'un photographe (effet immédiat grâce à la vérification du statut en base dans `JwtAuthenticationFilter`).

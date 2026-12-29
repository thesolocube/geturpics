# 03 — Modèle de Données & API REST

## Modèle de Données PostgreSQL (`docker/init-db.sql` + JPA)

### Table `users`
- `id` (`UUID`, PK)
- `email` (`VARCHAR(255)`, UNIQUE, NOT NULL)
- `full_name` (`VARCHAR(150)`)
- `password_hash` (`VARCHAR(255)`, NOT NULL, BCrypt)
- `role` (`VARCHAR(50)`, défaut `'ROLE_PHOTOGRAPHER'`, valeurs : `ROLE_PHOTOGRAPHER`, `ROLE_ADMIN`)
- `status` (`VARCHAR(30)`, NOT NULL, défaut `'PENDING'`, valeurs : `PENDING`, `APPROVED`, `REJECTED`)
- `created_at` (`TIMESTAMP WITH TIME ZONE`)

### Table `events`
- `id` (`UUID`, PK)
- `photographer_id` (`UUID`, FK → `users.id` ON DELETE CASCADE)
- `title` (`VARCHAR(150)`, NOT NULL)
- `description` (`TEXT`)
- `access_code` (`VARCHAR(10)`, UNIQUE, NOT NULL)
- `event_date` (`DATE`, NOT NULL)
- `client_access_mode` (`ClientAccessMode`, défaut `ALL_PHOTOS`)
- `created_at` (`TIMESTAMP WITH TIME ZONE`)

### Table `photos`
- `id` (`UUID`, PK)
- `event_id` (`UUID`, FK → `events.id` ON DELETE CASCADE)
- `original_key` (`VARCHAR(255)`, NOT NULL)
- `thumbnail_key` (`VARCHAR(255)`)
- `width`, `height` (`INT`)
- `status` (`VARCHAR(30)`, défaut `'PENDING'`)
- `created_at` (`TIMESTAMP WITH TIME ZONE`)

### Table `faces`
- `id` (`UUID`, PK)
- `photo_id` (`UUID`, FK → `photos.id` ON DELETE CASCADE)
- `embedding` (`VECTOR(512)`, NOT NULL — index HNSW `idx_faces_embedding`)
- `bounding_box` (`JSONB`, NOT NULL)
- `detection_score` (`REAL`)
- `created_at` (`TIMESTAMP WITH TIME ZONE`)

### Table `download_jobs`
- `id` (`UUID`, PK)
- `event_id` (`UUID`, FK → `events.id` ON DELETE CASCADE)
- `archive_key` (`VARCHAR(255)`)
- `status` (`VARCHAR(30)`, défaut `'PENDING'`)
- `expires_at`, `created_at` (`TIMESTAMP WITH TIME ZONE`)

---

## API REST (`/api/v1`)

### Authentification (`/api/v1/auth`)
- `POST /api/v1/auth/register` *(public)* : inscription photographe (`fullName`, `email`, `password`) → crée un compte `PENDING`.
- `POST /api/v1/auth/login` *(public)* : connexion (`email`, `password`) → refuse (`403`) si `PENDING` ou `REJECTED`, retourne `{ token, user, message }` sinon.
- `GET /api/v1/auth/me` *(JWT `PHOTOGRAPHER` ou `ADMIN`)* : retourne le profil `UserDto`.

### Administration (`/api/v1/admin` — réservé `ROLE_ADMIN`)
- `GET /api/v1/admin/photographers?status=...` : liste les photographes (filtrable par `PENDING`, `APPROVED`, `REJECTED`) avec `eventCount`.
- `GET /api/v1/admin/stats` : compteurs `pendingCount`, `approvedCount`, `rejectedCount`, `totalCount`.
- `POST /api/v1/admin/photographers/{id}/approve` : passe le photographe à `APPROVED`.
- `POST /api/v1/admin/photographers/{id}/reject` : passe le photographe à `REJECTED` (refus ou révocation).

### Événements (`/api/v1/events`)
- `POST /api/v1/events` *(`PHOTOGRAPHER`/`ADMIN`)* : crée un événement et génère un code unique.
- `GET /api/v1/events` / `GET /api/v1/events/my` *(`PHOTOGRAPHER`/`ADMIN`)* : liste les événements du photographe connecté.
- `GET /api/v1/events/{id}` *(`PHOTOGRAPHER`/`ADMIN`)* : détail d'un événement.
- `PATCH /api/v1/events/{id}/access-mode` *(`PHOTOGRAPHER`/`ADMIN`)* : modifie `clientAccessMode`.
- `GET /api/v1/events/{id}/faces/clusters` & `PATCH /api/v1/events/{id}/faces/clusters/{clusterId}` : gestion des clusters de visages.
- `GET /api/v1/events/access?code=...` *(public)* : valide un code invité et délivre l'accès invité.

### Photos (`/api/v1/photos`)
- `POST /api/v1/photos/upload-url` *(`PHOTOGRAPHER`/`ADMIN`)* : génère l'URL pré-signée MinIO.
- `POST /api/v1/photos/confirm` *(`PHOTOGRAPHER`/`ADMIN`)* : confirme l'upload et publie sur RabbitMQ.
- `GET /api/v1/photos/events/{eventId}` *(`PHOTOGRAPHER`/`GUEST`)* : liste les photos d'un événement.
- `POST /api/v1/photos/events/{eventId}/search-by-selfie` *(`GUEST`)* : recherche faciale par selfie (`multipart/form-data`).
- `GET` / `POST /api/v1/photos/events/{eventId}/download-zip` *(`PHOTOGRAPHER`/`GUEST`)* : export ZIP.
- `GET /api/v1/photos/{photoId}/thumbnail`, `/view`, `/download` *(`PHOTOGRAPHER`/`GUEST`)* : accès médias.

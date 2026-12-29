# 02 — Architecture Technique

## Les 6 services applicatifs (`docker-compose.yml`)

| Service | Technologie | Port exposé | Rôle |
| :--- | :--- | :--- | :--- |
| **`frontend`** | Nginx Alpine + HTML/CSS/JS | `3000 -> 80` | Interface Web (Invité, Photographe, Admin) et proxy `/api/v1/` vers `backend:8081` |
| **`backend`** | Spring Boot 3.3.5 (Java 17) | `8081` | API REST, sécurité JWT (`SecurityConfig`), génération d'URLs pré-signées MinIO, publication AMQP |
| **`worker`** | Python 3.11 + InsightFace + ONNXRuntime | `5001` | Consommateur RabbitMQ, redressement EXIF, génération de miniatures, extraction d'embeddings 512D |
| **`postgres`** | PostgreSQL 16 + `pgvector` | `5433 -> 5432` | Stockage relationnel et indexation vectorielle HNSW (`vector_cosine_ops`) |
| **`minio`** | MinIO S3 (+ `minio-init`) | `9000` (API), `9001` (Console) | Stockage objet des originaux et miniatures (bucket `photos`) |
| **`rabbitmq`** | RabbitMQ 3 Management | `5672` (AMQP), `15672` (UI) | Découplage asynchrone entre upload et traitement IA (`photo.process.queue`) |

---

## Flux d'upload pré-signé MinIO (Zero-Bottleneck)
1. Le frontend authentifié appelle `POST /api/v1/photos/upload-url` avec `{ eventId, filename, contentType }`.
2. Le backend crée l'enregistrement `Photo` en statut `PENDING` et génère une URL pré-signée `PUT` MinIO (expiration 60 min).
3. Le navigateur envoie le fichier binaire **directement vers MinIO** (`PUT <presignedUrl>`), sans saturer la bande passante ni la mémoire du backend Spring Boot.
4. Le navigateur confirme la fin de l'upload via `POST /api/v1/photos/confirm`.
5. Le backend publie un message AMQP sur l'exchange `photo.exchange` (`routing-key: photo.process.routingkey`, file `photo.process.queue`).

---

## Flux Worker IA & Embeddings 512D
1. Le **Worker Python** consomme le message depuis `photo.process.queue`.
2. Il télécharge l'image originale depuis MinIO, corrige l'orientation EXIF via `Pillow`, et génère une miniature optimisée uploadée dans `photos/thumbnails/...`.
3. Il exécute la détection et l'encodage facial **InsightFace (ArcFace)** pour produire des vecteurs **512 dimensions** (`VECTOR(512)`), la bounding box JSONB et le score de détection.
4. Il insère les vecteurs dans la table `faces` (indexée par **HNSW** `vector_cosine_ops`) et met à jour le statut de la photo dans PostgreSQL.
5. Lors d'une recherche par selfie (`POST /api/v1/photos/events/{eventId}/search-by-selfie`), le worker extrait le vecteur du selfie et PostgreSQL effectue une recherche de plus proches voisins par similarité cosinus.

# 05 — Architecture Decision Records (ADR)

## ADR-001 : Utilisation de PostgreSQL `pgvector` avec index HNSW
- **Statut** : Accepté
- **Contexte** : EventFace doit comparer en quelques millisecondes l'embedding facial d'un selfie (vecteur 512D InsightFace ArcFace) avec potentiellement des milliers de visages détectés dans un événement.
- **Décision** : Utiliser l'extension `pgvector` dans PostgreSQL 16 avec un index **HNSW** (`CREATE INDEX idx_faces_embedding ON faces USING hnsw (embedding vector_cosine_ops)`).
- **Conséquences** :
  - *Avantages* : Évite de maintenir une base vectorielle séparée (Qdrant/Milvus) ; garantit l'intégrité transactionnelle et les jointures SQL directes avec `photos` et `events`.
  - *Inconvénients* : Consommation mémoire de l'index HNSW sur PostgreSQL à surveiller à très grande échelle.

---

## ADR-002 : Upload direct par URLs pré-signées MinIO
- **Statut** : Accepté
- **Contexte** : Les photographes téléversent en masse des albums haute résolution (plusieurs Mo par photo, jusqu'à 50 Mo/fichier).
- **Décision** : Le backend Spring Boot négocie une URL pré-signée `PUT` MinIO (`POST /api/v1/photos/upload-url`), le navigateur envoie le binaire directement vers MinIO, puis confirme via `POST /api/v1/photos/confirm`.
- **Conséquences** :
  - *Avantages* : Aucun goulot d'étranglement mémoire/CPU sur le backend Java ; parallélisation naturelle des uploads côté client ; découplage du traitement IA via RabbitMQ.
  - *Inconvénients* : Nécessite une configuration réseau/CORS et `MINIO_PUBLIC_ENDPOINT` cohérente entre le backend et le navigateur client.

---

## ADR-003 : Validation manuelle des photographes par un Administrateur
- **Statut** : Accepté
- **Contexte** : L'ouverture libre de la création d'événements et de l'upload de photos expose la plateforme à du spam, à une saturation du stockage MinIO et à une surcharge du Worker IA.
- **Décision** : Tout photographe s'inscrivant (`POST /api/v1/auth/register`) démarre au statut `PENDING`. Seul un compte `ROLE_ADMIN` peut l'autoriser (`APPROVED`) ou le révoquer (`REJECTED`). Le `JwtAuthenticationFilter` vérifie le statut en base pour les comptes non-invités.
- **Conséquences** :
  - *Avantages* : Contrôle strict des coûts d'infrastructure (stockage + calcul IA) et révocation instantanée d'un JWT déjà émis en cas d'abus.
  - *Inconvénients* : Nécessite une action humaine d'un administrateur avant la première connexion d'un nouveau photographe.

import json
import logging
import psycopg2
from psycopg2.extras import RealDictCursor
import config

logger = logging.getLogger(__name__)

class DatabaseService:
    def __init__(self):
        self.conn = None
        self._connect()

    def _connect(self):
        """Établit la connexion à PostgreSQL."""
        try:
            self.conn = psycopg2.connect(
                host=config.DB_HOST,
                port=config.DB_PORT,
                dbname=config.DB_NAME,
                user=config.DB_USER,
                password=config.DB_PASSWORD,
            )
            self.conn.autocommit = False
            logger.info(f"Connecté à PostgreSQL sur {config.DB_HOST}:{config.DB_PORT}/{config.DB_NAME}")
        except Exception as e:
            logger.error(f"Erreur de connexion à PostgreSQL: {e}")
            raise

    def _ensure_connection(self):
        """Vérifie la vivacité de la connexion et reconnecte au besoin."""
        if self.conn is None or self.conn.closed != 0:
            logger.warning("Connexion PostgreSQL fermée, tentative de reconnexion...")
            self._connect()

    def update_photo_status(self, photo_id: str, status: str):
        """Met à jour le statut de la photo dans la table photos."""
        self._ensure_connection()
        try:
            with self.conn.cursor() as cur:
                cur.execute(
                    "UPDATE photos SET status = %s WHERE id = %s;",
                    (status, photo_id)
                )
            self.conn.commit()
            logger.info(f"Statut de la photo {photo_id} mis à jour -> {status}")
        except Exception as e:
            self.conn.rollback()
            logger.error(f"Erreur lors de la mise à jour du statut pour {photo_id}: {e}")
            raise

    def update_photo_processed(self, photo_id: str, thumbnail_key: str, width: int, height: int):
        """Finalise une photo et enregistre la version du modèle qui l'a indexée."""
        self._ensure_connection()
        try:
            with self.conn.cursor() as cur:
                cur.execute(
                    """
                    UPDATE photos 
                    SET thumbnail_key = %s, width = %s, height = %s, status = 'PROCESSED',
                        face_model_version = %s
                    WHERE id = %s;
                    """,
                    (thumbnail_key, width, height, config.FACE_MODEL_VERSION, photo_id)
                )
            self.conn.commit()
            logger.info(f"Photo {photo_id} finalisée avec succès (statut PROCESSED).")
        except Exception as e:
            self.conn.rollback()
            logger.error(f"Erreur lors de la finalisation de la photo {photo_id}: {e}")
            raise

    def insert_faces(self, photo_id: str, faces: list[dict]):
        """Remplace les visages d'une photo par les embeddings SFace 128D."""
        self._ensure_connection()
        try:
            with self.conn.cursor() as cur:
                cur.execute("DELETE FROM faces WHERE photo_id = %s;", (photo_id,))
                for face in faces:
                    embedding_str = "[" + ",".join(f"{v:.6f}" for v in face["embedding"]) + "]"
                    if len(face["embedding"]) != config.FACE_EMBEDDING_DIMENSIONS:
                        raise ValueError(
                            f"Embedding invalide: {len(face['embedding'])} dimensions, "
                            f"attendu {config.FACE_EMBEDDING_DIMENSIONS}."
                        )
                    bbox_json = json.dumps(face["bounding_box"])
                    score = face["score"]

                    cur.execute(
                        """
                        INSERT INTO faces (photo_id, embedding, bounding_box, detection_score, crop_key)
                        VALUES (%s, %s::vector, %s::jsonb, %s, %s);
                        """,
                        (photo_id, embedding_str, bbox_json, score, face.get("crop_key"))
                    )
            self.conn.commit()
            logger.info("%d visage(s) SFace 128D enregistré(s) pour la photo %s.",
                        len(faces), photo_id)
        except Exception as e:
            self.conn.rollback()
            logger.error(f"Erreur lors de l'insertion des visages pour {photo_id}: {e}")
            raise

    def photos_requiring_face_reindex(self) -> list[dict]:
        """Retourne les photos traitées avec une version différente du modèle facial."""
        self._ensure_connection()
        try:
            with self.conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute(
                    """
                    SELECT id, event_id, original_key
                    FROM photos
                    WHERE status IN ('PROCESSED', 'FAILED')
                      AND face_model_version IS DISTINCT FROM %s
                    ORDER BY created_at;
                    """,
                    (config.FACE_MODEL_VERSION,)
                )
                return [dict(row) for row in cur.fetchall()]
        except Exception as e:
            self.conn.rollback()
            logger.error("Erreur lors de la recherche des photos à réindexer: %s", e)
            raise

    def mark_photo_failed(self, photo_id: str):
        """Bascule la photo en statut FAILED en cas d'erreur de traitement."""
        try:
            self.update_photo_status(photo_id, "FAILED")
        except Exception as e:
            logger.error(f"Impossible de marquer la photo {photo_id} en FAILED: {e}")

    def close(self):
        if self.conn and not self.conn.closed:
            self.conn.close()

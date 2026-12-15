DROP INDEX IF EXISTS idx_faces_embedding;

DELETE FROM faces;
DELETE FROM face_clusters;

ALTER TABLE faces
    ALTER COLUMN embedding TYPE vector(512)
    USING embedding::vector(512);

ALTER TABLE photos
    ADD COLUMN IF NOT EXISTS face_model_version VARCHAR(80);

UPDATE photos
SET face_model_version = NULL
WHERE status IN ('PROCESSED', 'FAILED');

CREATE INDEX IF NOT EXISTS idx_faces_embedding
    ON faces USING hnsw (embedding vector_cosine_ops);

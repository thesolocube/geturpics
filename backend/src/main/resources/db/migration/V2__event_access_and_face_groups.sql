ALTER TABLE events
    ADD COLUMN IF NOT EXISTS client_access_mode VARCHAR(20) NOT NULL DEFAULT 'ALL_PHOTOS';

CREATE TABLE IF NOT EXISTS face_clusters (
    id UUID PRIMARY KEY,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    name VARCHAR(120),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE faces
    ADD COLUMN IF NOT EXISTS cluster_id UUID;

CREATE TABLE IF NOT EXISTS guest_search_sessions (
    id UUID PRIMARY KEY,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    guest_token_id UUID NOT NULL,
    photo_ids JSONB NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_guest_search_sessions_guest
    ON guest_search_sessions (event_id, guest_token_id, expires_at);

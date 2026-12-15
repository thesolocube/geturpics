package com.eventface.service;

import com.eventface.dto.FaceClusterDto;
import com.eventface.entity.Event;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.*;

@Service
@RequiredArgsConstructor
public class FaceClusterService {
    private static final double COSINE_THRESHOLD = 0.58;

    private final JdbcTemplate jdbcTemplate;
    private final EventService eventService;
    private final MinioService minioService;

    @Transactional
    public List<FaceClusterDto> listClusters(UUID eventId, UUID photographerId) {
        eventService.getOwnedEvent(eventId, photographerId);
        List<FaceVector> faces = jdbcTemplate.query("""
                SELECT f.id, f.photo_id, f.embedding::text, f.crop_key, p.thumbnail_key, p.original_key, f.cluster_id
                FROM faces f
                JOIN photos p ON p.id = f.photo_id
                WHERE p.event_id = ? AND p.status = 'PROCESSED'
                ORDER BY f.id
                """, (rs, row) -> new FaceVector(
                rs.getObject(1, UUID.class), rs.getObject(2, UUID.class),
                parseVector(rs.getString(3)), rs.getString(4), rs.getString(5), rs.getString(6),
                rs.getObject(7, UUID.class)), eventId);
        List<Cluster> clusters = cluster(faces);
        for (Cluster cluster : clusters) {
            UUID clusterId = cluster.id;
            jdbcTemplate.update("""
                    INSERT INTO face_clusters (id, event_id) VALUES (?, ?)
                    ON CONFLICT (id) DO UPDATE SET event_id = EXCLUDED.event_id
                    """, clusterId, eventId);
            jdbcTemplate.batchUpdate("UPDATE faces SET cluster_id = ? WHERE id = ?",
                    cluster.faces, cluster.faces.size(),
                    (statement, face) -> {
                        statement.setObject(1, clusterId);
                        statement.setObject(2, face.id);
                    });
        }

        Map<UUID, String> names = jdbcTemplate.query(
                "SELECT id, name FROM face_clusters WHERE event_id = ?",
                rs -> {
                    Map<UUID, String> found = new HashMap<>();
                    while (rs.next()) found.put(rs.getObject(1, UUID.class), rs.getString(2));
                    return found;
                }, eventId);

        return clusters.stream()
                .map(cluster -> {
                    List<UUID> photoIds = cluster.faces.stream().map(face -> face.photoId).distinct().toList();
                    String cropKey = cluster.representative.cropKey;
                    if (cropKey == null) {
                        cropKey = cluster.representative.thumbnailKey == null
                                ? cluster.representative.originalKey
                                : cluster.representative.thumbnailKey;
                    }
                    String thumbUrl = cropKey == null ? null : minioService.generatePresignedDownloadUrl(cropKey, 60);
                    UUID id = cluster.id;
                    return new FaceClusterDto(id, names.get(id), thumbUrl, photoIds.size(), photoIds);
                })
                .sorted(Comparator.comparingInt(FaceClusterDto::photoCount).reversed())
                .toList();
    }

    @Transactional
    public void renameCluster(UUID eventId, UUID photographerId, UUID clusterId, String name) {
        eventService.getOwnedEvent(eventId, photographerId);
        int updated = jdbcTemplate.update(
                "UPDATE face_clusters SET name = ? WHERE id = ? AND event_id = ?",
                name == null || name.isBlank() ? null : name.trim(), clusterId, eventId);
        if (updated == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Groupe de visages introuvable.");
        }
    }

    private List<Cluster> cluster(List<FaceVector> faces) {
        List<Cluster> clusters = new ArrayList<>();
        for (FaceVector face : faces) {
            Cluster nearest = null;
            double best = COSINE_THRESHOLD;
            for (Cluster candidate : clusters) {
                double similarity = cosine(face.embedding, candidate.centroid);
                if (similarity >= best) {
                    best = similarity;
                    nearest = candidate;
                }
            }
            if (nearest == null) {
                clusters.add(new Cluster(face));
            } else {
                nearest.add(face);
            }
        }
        return clusters;
    }

    private double[] parseVector(String vector) {
        String[] parts = vector.substring(1, vector.length() - 1).split(",");
        double[] values = new double[parts.length];
        for (int i = 0; i < parts.length; i++) values[i] = Double.parseDouble(parts[i]);
        return values;
    }

    private double cosine(double[] left, double[] right) {
        double dot = 0, leftNorm = 0, rightNorm = 0;
        for (int i = 0; i < left.length; i++) {
            dot += left[i] * right[i];
            leftNorm += left[i] * left[i];
            rightNorm += right[i] * right[i];
        }
        return dot / (Math.sqrt(leftNorm * rightNorm) + 1e-12);
    }

    private static final class FaceVector {
        private final UUID id;
        private final UUID photoId;
        private final double[] embedding;
        private final String cropKey;
        private final String thumbnailKey;
        private final String originalKey;
        private final UUID previousClusterId;

        private FaceVector(UUID id, UUID photoId, double[] embedding, String cropKey, String thumbnailKey,
                           String originalKey, UUID previousClusterId) {
            this.id = id;
            this.photoId = photoId;
            this.embedding = embedding;
            this.cropKey = cropKey;
            this.thumbnailKey = thumbnailKey;
            this.originalKey = originalKey;
            this.previousClusterId = previousClusterId;
        }
    }

    private static final class Cluster {
        private final List<FaceVector> faces = new ArrayList<>();
        private final FaceVector representative;
        private final double[] centroid;
        private UUID id;

        private Cluster(FaceVector first) {
            faces.add(first);
            representative = first;
            centroid = first.embedding.clone();
            id = first.previousClusterId == null ? first.id : first.previousClusterId;
        }

        private void add(FaceVector face) {
            if (id.equals(representative.id) && face.previousClusterId != null) {
                id = face.previousClusterId;
            }
            faces.add(face);
            for (int i = 0; i < centroid.length; i++) centroid[i] += face.embedding[i];
        }
    }
}

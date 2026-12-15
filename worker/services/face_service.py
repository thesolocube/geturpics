import io
import logging
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

import config

logger = logging.getLogger(__name__)


class FaceEngine:
    def __init__(self):
        detection_model = Path(config.FACE_DETECTION_MODEL_PATH)
        recognition_model = Path(config.FACE_RECOGNITION_MODEL_PATH)
        for model_path in (detection_model, recognition_model):
            if not model_path.is_file():
                raise FileNotFoundError(f"Modèle facial introuvable : {model_path}")

        self.detector = cv2.FaceDetectorYN.create(
            str(detection_model),
            "",
            (320, 320),
            config.FACE_DET_SCORE_THRESHOLD,
            config.FACE_NMS_THRESHOLD,
            5000,
        )
        self.recognizer = cv2.FaceRecognizerSF.create(str(recognition_model), "")
        self.model_version = config.FACE_MODEL_VERSION
        logger.info("Modèles faciaux YuNet et SFace chargés (embedding %dD).",
                    config.FACE_EMBEDDING_DIMENSIONS)

    def extract_faces(self, image_bytes: bytes) -> list[dict]:
        """Détecte et aligne les visages, puis extrait leurs embeddings SFace normalisés."""
        with Image.open(io.BytesIO(image_bytes)) as pil_img:
            pil_img = ImageOps.exif_transpose(pil_img).convert("RGB")
            bgr_image = cv2.cvtColor(np.asarray(pil_img), cv2.COLOR_RGB2BGR)

        height, width = bgr_image.shape[:2]
        self.detector.setInputSize((width, height))
        _, detections = self.detector.detect(bgr_image)
        if detections is None or len(detections) == 0:
            logger.info("YuNet n'a détecté aucun visage.")
            return []

        faces_result = []
        for detection in detections:
            aligned_face = self.recognizer.alignCrop(bgr_image, detection)
            embedding = np.asarray(self.recognizer.feature(aligned_face), dtype=np.float32).reshape(-1)
            if embedding.size != config.FACE_EMBEDDING_DIMENSIONS:
                raise ValueError(
                    f"SFace a renvoyé un embedding de {embedding.size} dimensions, "
                    f"attendu {config.FACE_EMBEDDING_DIMENSIONS}."
                )
            if not np.all(np.isfinite(embedding)):
                raise ValueError("SFace a renvoyé un embedding contenant des valeurs non finies.")

            norm = float(np.linalg.norm(embedding))
            if norm <= 0:
                raise ValueError("SFace a renvoyé un embedding nul.")

            x, y, box_width, box_height = detection[:4]
            x1 = max(0, min(width, int(round(x))))
            y1 = max(0, min(height, int(round(y))))
            x2 = max(x1, min(width, int(round(x + box_width))))
            y2 = max(y1, min(height, int(round(y + box_height))))
            if x2 <= x1 or y2 <= y1:
                continue

            faces_result.append({
                "bounding_box": {
                    "x": x1,
                    "y": y1,
                    "w": x2 - x1,
                    "h": y2 - y1,
                },
                "score": round(float(detection[-1]), 4),
                "embedding": (embedding / norm).tolist(),
            })

        faces_result.sort(
            key=lambda face: face["bounding_box"]["w"] * face["bounding_box"]["h"],
            reverse=True,
        )
        logger.info("%d visage(s) détecté(s) avec YuNet et encodé(s) avec SFace.",
                    len(faces_result))
        return faces_result

FROM python:3.11-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    DEBIAN_FRONTEND=noninteractive

WORKDIR /app

# Dépendances système requises pour OpenCV, Pillow et les opérations graphiques
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgl1 \
    libglib2.0-0 \
    libgomp1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

ARG OPENCV_ZOO_COMMIT=48b10fa505aeb51fbd127fc60a5c660040e823b7
RUN mkdir -p /app/models /app/licenses && \
    curl --fail --location --silent --show-error \
      "https://github.com/opencv/opencv_zoo/raw/${OPENCV_ZOO_COMMIT}/models/face_detection_yunet/face_detection_yunet_2023mar.onnx" \
      -o /app/models/face_detection_yunet_2023mar.onnx && \
    echo "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4  /app/models/face_detection_yunet_2023mar.onnx" \
      | sha256sum --check --status && \
    curl --fail --location --silent --show-error \
      "https://github.com/opencv/opencv_zoo/raw/${OPENCV_ZOO_COMMIT}/models/face_detection_yunet/LICENSE" \
      -o /app/licenses/YuNet-MIT-LICENSE.txt && \
    curl --fail --location --silent --show-error \
      "https://github.com/opencv/opencv_zoo/raw/${OPENCV_ZOO_COMMIT}/models/face_recognition_sface/face_recognition_sface_2021dec.onnx" \
      -o /app/models/face_recognition_sface_2021dec.onnx && \
    echo "0ba9fbfa01b5270c96627c4ef784da859931e02f04419c829e83484087c34e79  /app/models/face_recognition_sface_2021dec.onnx" \
      | sha256sum --check --status && \
    curl --fail --location --silent --show-error \
      "https://github.com/opencv/opencv_zoo/raw/${OPENCV_ZOO_COMMIT}/models/face_recognition_sface/LICENSE" \
      -o /app/licenses/SFace-Apache-2.0-LICENSE.txt

COPY . .

CMD ["python", "main.py"]

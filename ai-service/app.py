"""
Python OpenCV + MediaPipe AI Service for AI Sign Language Translator.
Author: Farhan Ali | Course: Modern Website Development | Saylani Welfare International Trust
"""

import base64
from typing import Dict, List, Optional

import cv2
import mediapipe as mp
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from gesture_classifier import classify_landmarks

app = FastAPI(title="AI Sign Language Translator - Python OpenCV & MediaPipe Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

mp_hands = mp.solutions.hands
hands_detector = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=2,
    min_detection_confidence=0.65,
    min_tracking_confidence=0.6,
)


class PredictRequest(BaseModel):
    imageBase64: Optional[str] = None
    landmarks: Optional[List[Dict[str, float]]] = None
    mode: str = "phrases"


@app.get("/health")
def health():
    return {
        "status": "ok",
        "engine": "python-opencv-mediapipe",
        "opencvVersion": cv2.__version__,
        "mediapipeVersion": mp.__version__,
    }


@app.post("/predict")
def predict(req: PredictRequest):
    landmarks = req.landmarks

    if landmarks is None:
        if not req.imageBase64:
            raise HTTPException(status_code=400, detail="Provide either imageBase64 or landmarks.")

        encoded = req.imageBase64.split(",")[-1]
        img_bytes = base64.b64decode(encoded)
        np_arr = np.frombuffer(img_bytes, dtype=np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        if frame is None:
            raise HTTPException(status_code=400, detail="Invalid image frame.")

        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = hands_detector.process(rgb_frame)
        if not results.multi_hand_landmarks:
            return {"detected": False, "sign": None, "confidence": 0.0, "landmarks": []}

        hand_lm = results.multi_hand_landmarks[0]
        landmarks = [{"x": lm.x, "y": lm.y, "z": lm.z} for lm in hand_lm.landmark]

    sign, confidence, features = classify_landmarks(landmarks, mode=req.mode)
    return {
        "detected": True,
        "sign": sign,
        "confidence": round(confidence, 3),
        "landmarks": landmarks,
        "features": features,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)

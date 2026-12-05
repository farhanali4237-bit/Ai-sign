# Python OpenCV + MediaPipe AI Service

This microservice implements server-side hand landmark extraction and sign classification using **Python**, **OpenCV**, and **MediaPipe Hands**.

> Note: The React web application (`client/`) also includes built-in **MediaPipe Hands WebAssembly (`@mediapipe/tasks-vision`)** so real-time webcam sign recognition works directly in the browser even without starting this Python service.

## Running the Python AI Service (Optional / Dual-Engine Mode)

Requires Python 3.10 - 3.12:

```bash
cd ai-service
python -m venv venv
# Windows:
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Once running at `http://127.0.0.1:8000`, the Node/Express server (`GET /api/ai/status`) automatically detects it and enables the **Python OpenCV + MediaPipe** engine toggle inside the Translator UI.

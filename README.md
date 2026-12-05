<<<<<<< HEAD
# AI Sign Language Translator (SignBridge AI)

**Submitted By:** Farhan Ali  
**Course:** Modern Website Development  
**Institute:** Saylani Welfare International Trust  

---

## Overview

The **AI Sign Language Translator** is a full-stack web application designed to bridge communication between deaf or hard-of-hearing individuals and people who do not know sign language. It captures real-time hand gestures via webcam, detects 21 hand landmarks using MediaPipe Computer Vision, translates recognized signs into readable text, outputs spoken audio via Text-to-Speech, and provides interactive learning lessons, user accounts, and translation history.

## Features

- **Real-Time Sign Recognition**: Live webcam 21-landmark hand tracking & skeleton overlay with hold-to-confirm stability buffer (supports both *Everyday Phrases* and *ASL Alphabet* modes).
- **Virtual Hand Simulator**: Built-in 21-point synthetic hand landmark generator so every sign and classifier rule can be tested even without a webcam.
- **Sign-to-Text Sentence Builder**: Auto-appends recognized signs into editable text with space, undo, copy, and clear actions.
- **Text-to-Speech (TTS) Voice Output**: Auto-speak toggle, voice selection, speed and pitch controls, and instant sentence playback.
- **Interactive Sign Language Lessons**: Categorized lessons with visual hand diagrams, step-by-step instructions, spoken pronunciation, and **live camera verification** to mark lessons mastered.
- **User Registration & Authentication**: JWT + bcrypt registration, login, and profile preferences.
- **Translation History**: Search, filter by mode, favorite/bookmark, replay audio, copy, and delete saved translations.

## Tech Stack

- **Frontend (`client/`)**: React.js, Custom CSS (Light & Dark accessible themes), React Router, Lucide Icons, `@mediapipe/tasks-vision` (bundled locally in `client/public/mediapipe/`).
- **Backend (`server/`)**: Node.js, Express.js, Mongoose (MongoDB), JWT (`jsonwebtoken`), `bcryptjs`.
  - Automatically connects to MongoDB via `MONGODB_URI` in `server/.env`. If a local MongoDB daemon is not running, the server gracefully falls back to a persistent local JSON datastore (`server/data/local-db.json`) so all features work out of the box.
- **Python AI Microservice (`ai-service/`)**: Optional FastAPI + OpenCV + MediaPipe Hands service (`app.py`, `gesture_classifier.py`).

## Running the Project

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Run Full-Stack App (Backend + Frontend)
```bash
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5050/api/health`

### 3. Production Build
```bash
npm run build
```
=======
# Ai-sign
this is my last  project  complete
>>>>>>> de43c641d6a18001d8f67db34222a45aeed27860

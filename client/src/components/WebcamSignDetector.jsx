import { useEffect, useRef, useState } from 'react';
import {
  FilesetResolver,
  HandLandmarker,
  PoseLandmarker,
  FaceLandmarker,
} from '@mediapipe/tasks-vision';
import {
  Camera,
  CameraOff,
  Cpu,
  Sparkles,
  PenTool,
  Eraser,
  Check,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  classifyHandLandmarks,
  drawHandSkeleton,
  extractHandFeatures,
  generateSimulatedLandmarks,
} from '../services/signClassifier.js';
import {
  BODY_GESTURE_MEANINGS,
  classifyBodyPose,
  drawFaceHighlights,
  drawPoseSkeleton,
  generateSimulatedBodyPose,
} from '../services/bodyFaceClassifier.js';
import { HolisticTemporalTracker } from '../services/holisticTracker.js';
import { loadTrainedSequenceModel } from '../services/sequenceModel.js';
import { recognizeHandwrittenStroke } from '../services/handwritingRecognizer.js';

let visionPromise = null;
let handLandmarkerPromise = null;
let poseLandmarkerPromise = null;
let faceLandmarkerPromise = null;

async function getVision() {
  if (!visionPromise) {
    visionPromise = FilesetResolver.forVisionTasks('/mediapipe/wasm').catch((err) => {
      visionPromise = null;
      throw err;
    });
  }
  return visionPromise;
}

async function getHandLandmarker() {
  if (!handLandmarkerPromise) {
    handLandmarkerPromise = (async () => {
      const vision = await getVision();
      return HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.55,
      });
    })().catch((err) => {
      handLandmarkerPromise = null;
      throw err;
    });
  }
  return handLandmarkerPromise;
}

async function getPoseLandmarker() {
  if (!poseLandmarkerPromise) {
    poseLandmarkerPromise = (async () => {
      const vision = await getVision();
      return PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/pose_landmarker_lite.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    })().catch((err) => {
      poseLandmarkerPromise = null;
      throw err;
    });
  }
  return poseLandmarkerPromise;
}

async function getFaceLandmarker() {
  if (!faceLandmarkerPromise) {
    faceLandmarkerPromise = (async () => {
      const vision = await getVision();
      return FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/mediapipe/face_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    })().catch((err) => {
      faceLandmarkerPromise = null;
      throw err;
    });
  }
  return faceLandmarkerPromise;
}

export default function WebcamSignDetector({
  mode = 'phrases',
  mirrored = true,
  activePoseOverride = null,
  holdProgress = 0,
  liveSign = null,
  liveConfidence = 0,
  minConfidence = 0.72,
  enableBodyTracking = false,
  enableFaceTracking = false,
  airWriteMode = false,
  onAirWriteRecognized,
  onBodyFaceUpdate,
  onHolisticUpdate,
  onPrediction,
  onReset,
  onCameraStateChange,
  compact = false,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const airPointsRef = useRef([]);

  const trackerRef = useRef(new HolisticTemporalTracker(24));
  const seqModelRef = useRef(null);
  const lastPoseLmRef = useRef(null);
  const lastFaceLmRef = useRef(null);
  const lastBlendshapesRef = useRef([]);

  const onPredictionRef = useRef(onPrediction);
  const onBodyFaceRef = useRef(onBodyFaceUpdate);
  const onHolisticRef = useRef(onHolisticUpdate);
  const modeRef = useRef(mode);
  const minConfRef = useRef(minConfidence);
  const bodyEnabledRef = useRef(enableBodyTracking);
  const faceEnabledRef = useRef(enableFaceTracking);
  const airWriteRef = useRef(airWriteMode);
  const pausedRef = useRef(false);

  onPredictionRef.current = onPrediction;
  onBodyFaceRef.current = onBodyFaceUpdate;
  onHolisticRef.current = onHolisticUpdate;
  modeRef.current = mode;
  minConfRef.current = minConfidence;
  bodyEnabledRef.current = enableBodyTracking;
  faceEnabledRef.current = enableFaceTracking;
  airWriteRef.current = airWriteMode;

  const poseRef = useRef(null);
  const faceRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [modelStatus, setModelStatus] = useState('idle');
  const [seqModelReady, setSeqModelReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [airChar, setAirChar] = useState(null);
  const [handsDetectedCount, setHandsDetectedCount] = useState(0);
  const [isUncertain, setIsUncertain] = useState(false);

  pausedRef.current = paused;

  // Load trained temporal sequence neural model in background
  useEffect(() => {
    loadTrainedSequenceModel().then((m) => {
      if (m) {
        seqModelRef.current = m;
        setSeqModelReady(true);
      }
    });
  }, []);

  // Lazy-load optional Pose & Face models whenever toggled on or Body/Holistic mode is active
  useEffect(() => {
    const needsPose = enableBodyTracking || mode === 'body' || mode === 'holistic';
    if (needsPose && !poseRef.current) {
      getPoseLandmarker()
        .then((m) => {
          poseRef.current = m;
        })
        .catch(() => {});
    }
  }, [enableBodyTracking, mode]);

  useEffect(() => {
    const needsFace = enableFaceTracking || mode === 'holistic';
    if (needsFace && !faceRef.current) {
      getFaceLandmarker()
        .then((m) => {
          faceRef.current = m;
        })
        .catch(() => {});
    }
  }, [enableFaceTracking, mode]);

  // Render simulated landmarks when no camera is active and a simulator pose is chosen
  useEffect(() => {
    if (cameraActive || !activePoseOverride) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isBodyPose = mode === 'body' || Boolean(BODY_GESTURE_MEANINGS[activePoseOverride]);
    if (isBodyPose) {
      const landmarks = generateSimulatedBodyPose(activePoseOverride);
      drawPoseSkeleton(ctx, landmarks, canvas.width, canvas.height, { accent: '#a855f7' });
      const result = classifyBodyPose(landmarks);
      onBodyFaceRef.current?.({ body: result });
      onPredictionRef.current?.({
        sign: result.gesture,
        confidence: result.confidence,
        landmarks,
        handDetected: true,
        source: 'simulator',
      });
      return;
    }

    const landmarks = generateSimulatedLandmarks(activePoseOverride);
    drawHandSkeleton(ctx, landmarks, canvas.width, canvas.height, { accent: '#38bdf8' });
    const classMode = mode === 'holistic' ? 'phrases' : mode;
    const result = classifyHandLandmarks(landmarks, classMode);
    onPredictionRef.current?.({
      ...result,
      landmarks,
      handDetected: true,
      source: 'simulator',
    });
  }, [activePoseOverride, cameraActive, mode]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  function clearAirInk() {
    airPointsRef.current = [];
    setAirChar(null);
  }

  function commitAirInk() {
    const res = recognizeHandwrittenStroke(airPointsRef.current);
    if (res.char) {
      onAirWriteRecognized?.(res.char, res.confidence);
      clearAirInk();
    }
  }

  function handleResetDetector() {
    trackerRef.current.reset();
    clearAirInk();
    setPaused(false);
    pausedRef.current = false;
    onReset?.();
  }

  function togglePause() {
    setPaused((prev) => {
      const next = !prev;
      pausedRef.current = next;
      return next;
    });
  }

  async function startCamera() {
    setErrorMessage('');
    setModelStatus('loading');
    setPaused(false);
    pausedRef.current = false;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Webcam API is unavailable in this browser context.');
      }

      const needsPose = bodyEnabledRef.current || modeRef.current === 'body' || modeRef.current === 'holistic';
      const needsFace = faceEnabledRef.current || modeRef.current === 'holistic';

      const tasks = [
        navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 960 }, height: { ideal: 600 }, facingMode: 'user' },
          audio: false,
        }),
        getHandLandmarker(),
        loadTrainedSequenceModel().then((m) => {
          if (m) {
            seqModelRef.current = m;
            setSeqModelReady(true);
          }
          return m;
        }),
      ];

      if (needsPose && !poseRef.current) {
        tasks.push(getPoseLandmarker().then((m) => (poseRef.current = m)).catch(() => null));
      }
      if (needsFace && !faceRef.current) {
        tasks.push(getFaceLandmarker().then((m) => (faceRef.current = m)).catch(() => null));
      }

      const [stream, landmarker] = await Promise.all(tasks);

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;

      video.srcObject = stream;
      await video.play();
      setCameraActive(true);
      setModelStatus('ready');
      onCameraStateChange?.(true);

      let frameCounter = 0;
      const detectLoop = () => {
        if (!videoRef.current || !streamRef.current) return;
        const vid = videoRef.current;
        const canvas = canvasRef.current;

        if (vid.readyState >= 2 && canvas) {
          if (canvas.width !== vid.videoWidth || canvas.height !== vid.videoHeight) {
            canvas.width = vid.videoWidth || 640;
            canvas.height = vid.videoHeight || 480;
          }

          if (!pausedRef.current && vid.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = vid.currentTime;
            frameCounter += 1;
            const nowMs = performance.now();
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const curMode = modeRef.current;
            const isBodyMode = curMode === 'body';
            const isHolisticMode = curMode === 'holistic';
            const trackBody = isBodyMode || isHolisticMode || bodyEnabledRef.current;
            const trackFace = isHolisticMode || faceEnabledRef.current;

            // 1. Body Pose Tracking (every frame in Body mode, even frames in Holistic/Body-enabled)
            const shouldRunPose = trackBody && poseRef.current && (isBodyMode || frameCounter % 2 === 0);
            if (shouldRunPose) {
              try {
                const poseOut = poseRef.current.detectForVideo(vid, nowMs);
                lastPoseLmRef.current = poseOut?.landmarks?.[0] || null;
              } catch {
                // ignore occasional timestamp jitter
              }
            } else if (!trackBody) {
              lastPoseLmRef.current = null;
            }
            if (lastPoseLmRef.current) {
              drawPoseSkeleton(ctx, lastPoseLmRef.current, canvas.width, canvas.height);
            }

            // 2. Face Landmarks & Blendshapes (odd frames to maintain smooth FPS)
            const shouldRunFace = trackFace && faceRef.current && frameCounter % 2 === 1;
            if (shouldRunFace) {
              try {
                const faceOut = faceRef.current.detectForVideo(vid, nowMs);
                lastFaceLmRef.current = faceOut?.faceLandmarks?.[0] || null;
                lastBlendshapesRef.current = faceOut?.faceBlendshapes?.[0]?.categories || [];
              } catch {
                // ignore
              }
            } else if (!trackFace) {
              lastFaceLmRef.current = null;
              lastBlendshapesRef.current = [];
            }
            if (lastFaceLmRef.current) {
              drawFaceHighlights(ctx, lastFaceLmRef.current, canvas.width, canvas.height);
            }

            // 3. Hand Landmarker (2 Hands: Left + Right)
            const results = landmarker.detectForVideo(vid, nowMs);
            const hands = results?.landmarks || [];
            const handednesses = (results?.handednesses || []).map(
              (h) => h?.[0]?.categoryName || 'Right'
            );
            setHandsDetectedCount(hands.length);

            hands.forEach((handLm, idx) => {
              const label = handednesses[idx] || (idx === 0 ? 'Right' : 'Left');
              const accent = label.toLowerCase() === 'left' ? '#38bdf8' : '#14b8a6';
              drawHandSkeleton(ctx, handLm, canvas.width, canvas.height, { accent });
            });

            // 4. Air-Write Mode
            if (airWriteRef.current && hands[0]) {
              const feats = extractHandFeatures(hands[0], handednesses[0] || 'Right');
              if (feats.index && !feats.middle && !feats.ring) {
                const tip = hands[0][8];
                const writePt = { x: mirrored ? 1 - tip.x : tip.x, y: tip.y };
                airPointsRef.current.push(writePt);
                if (airPointsRef.current.length > 160) {
                  airPointsRef.current = airPointsRef.current.slice(-160);
                }
                const strokePred = recognizeHandwrittenStroke(airPointsRef.current);
                setAirChar(strokePred.char);
              }
            } else {
              // 5. Holistic Fusion + Temporal Sequence Neural Model
              const holistic = trackerRef.current.update({
                hands,
                handednesses,
                poseLandmarks: lastPoseLmRef.current,
                faceBlendshapes: lastBlendshapesRef.current,
                mode: curMode,
                sequenceModel: seqModelRef.current,
                minConfidence: minConfRef.current,
              });

              onBodyFaceRef.current?.({
                ...(holistic.body ? { body: holistic.body } : {}),
                ...(holistic.face ? { face: holistic.face } : {}),
              });
              onHolisticRef.current?.(holistic);
              setIsUncertain(Boolean(holistic.isUncertain));

              onPredictionRef.current?.({
                sign: holistic.sign,
                displaySign: holistic.displaySign,
                isUncertain: holistic.isUncertain,
                confidence: holistic.confidence,
                features: holistic.primaryHandFeatures,
                landmarks: hands[0] || lastPoseLmRef.current || [],
                handDetected: holistic.handDetected,
                handsCount: holistic.handsCount,
                recognitionSource: holistic.recognitionSource,
                grammarSignal: holistic.face?.grammarSignal || 'Statement',
                source: 'webcam',
              });
            }

            // Draw glowing Air-Write ink trail
            if (airWriteRef.current && airPointsRef.current.length > 1) {
              const pts = airPointsRef.current;
              ctx.save();
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 6;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              for (let k = 0; k < pts.length; k++) {
                const px = (mirrored ? 1 - pts[k].x : pts[k].x) * canvas.width;
                const py = pts[k].y * canvas.height;
                if (k === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.stroke();
              ctx.restore();
            }
          }
        }
        rafRef.current = requestAnimationFrame(detectLoop);
      };

      rafRef.current = requestAnimationFrame(detectLoop);
    } catch (err) {
      stopCamera();
      setModelStatus('error');
      setErrorMessage(
        err?.name === 'NotAllowedError'
          ? 'Camera permission was denied. Please allow camera access or use the Simulator / Hand-Write Pad below.'
          : err?.message || 'Could not start webcam. You can still test using the Simulator below.'
      );
    }
  }

  function stopCamera() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current && !activePoseOverride) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    lastPoseLmRef.current = null;
    lastFaceLmRef.current = null;
    lastBlendshapesRef.current = [];
    trackerRef.current.reset();
    setHandsDetectedCount(0);
    setIsUncertain(false);
    setPaused(false);
    pausedRef.current = false;
    setCameraActive(false);
    setModelStatus('idle');
    onCameraStateChange?.(false);
  }

  const modeLabel =
    mode === 'alphabet'
      ? 'ASL A–Z'
      : mode === 'numbers'
      ? 'Numbers 0–9'
      : mode === 'body'
      ? 'All Body Signs'
      : mode === 'holistic'
      ? 'Full Holistic AI'
      : 'Daily Signs';

  return (
    <div>
      <div className="camera-stage" style={compact ? { aspectRatio: '16 / 9' } : undefined}>
        <video
          ref={videoRef}
          className={`camera-video ${mirrored ? 'mirrored' : ''}`}
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          className={`camera-canvas ${mirrored && cameraActive ? 'mirrored' : ''}`}
        />

        <div className="camera-overlay-top">
          <div className="camera-hud-pill">
            {cameraActive ? (
              <>
                <span className="pulse-dot" style={paused ? { background: '#f59e0b' } : undefined} />
                <span>
                  {paused
                    ? 'PAUSED · Camera Preview'
                    : `Live AI · ${handsDetectedCount} Hand${handsDetectedCount === 1 ? '' : 's'}${
                        enableBodyTracking || mode === 'body' || mode === 'holistic' ? ' + Body' : ''
                      }${enableFaceTracking || mode === 'holistic' ? ' + Face' : ''}`}
                </span>
              </>
            ) : activePoseOverride ? (
              <>
                <Sparkles size={14} />
                <span>Virtual Simulator · {activePoseOverride}</span>
              </>
            ) : (
              <>
                <Cpu size={14} />
                <span>
                  SignSense Holistic AI Ready{seqModelReady ? ' · 1D-CNN Active' : ''}
                </span>
              </>
            )}
          </div>

          <div className="camera-hud-pill">
            {airWriteMode ? 'Air-Write Mode (Point Index)' : `Mode: ${modeLabel}`}
          </div>
        </div>

        {!cameraActive && !activePoseOverride && (
          <div className="camera-placeholder">
            <Camera size={40} color="#14b8a6" />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#f8fafc' }}>
                {modelStatus === 'loading'
                  ? 'Loading Holistic AI Vision Models & Camera...'
                  : 'Ready for Full-Body, 2-Hand, Head & Face Recognition'}
              </div>
              <div style={{ fontSize: '0.88rem', maxWidth: 450, marginTop: 6 }}>
                Click <strong>Start Camera</strong> for real-time full-body &amp; 2-hand translation,
                or test poses with the Simulator / Hand-Write Pad below.
              </div>
            </div>
            {errorMessage && (
              <div className="alert alert-error" style={{ maxWidth: 460, textAlign: 'left' }}>
                {errorMessage}
              </div>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={startCamera}
              disabled={modelStatus === 'loading'}
            >
              <Camera size={17} />
              <span>{modelStatus === 'loading' ? 'Loading AI Models...' : 'Start Camera'}</span>
            </button>
          </div>
        )}

        {(cameraActive || activePoseOverride) && (
          <div className="camera-overlay-bottom">
            <div className="live-caption-bar">
              <div>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', opacity: 0.72 }}>
                  {airWriteMode ? 'Air-Written Letter' : paused ? 'Recognition Paused' : 'Detected Sign'}
                </div>
                <div
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: !liveSign && isUncertain ? '#fbbf24' : '#ffffff',
                  }}
                >
                  {airWriteMode
                    ? airChar
                      ? `Recognized: "${airChar}"`
                      : 'Point index finger to write in the air...'
                    : liveSign ||
                      (isUncertain
                        ? 'Unknown Sign (Low Confidence)'
                        : mode === 'body' || mode === 'holistic'
                        ? 'Show full body, hands, or face clearly...'
                        : 'Show hand(s) clearly in frame...')}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.72rem', opacity: 0.72 }}>Confidence</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#2dd4bf' }}>
                  {airWriteMode
                    ? airChar
                      ? 'Ready'
                      : '--'
                    : liveSign
                    ? `${Math.round(liveConfidence * 100)}%`
                    : '--'}
                </div>
              </div>
            </div>
            {holdProgress > 0 && !airWriteMode && !paused && (
              <div className="hold-progress-track" aria-label="Sign hold stability progress">
                <div className="hold-progress-fill" style={{ width: `${Math.min(100, holdProgress)}%` }} />
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12, alignItems: 'center' }}>
        {!cameraActive ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={startCamera}
            disabled={modelStatus === 'loading'}
          >
            <Camera size={17} />
            <span>{modelStatus === 'loading' ? 'Starting AI Camera...' : 'Start Camera'}</span>
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-danger" onClick={stopCamera}>
              <CameraOff size={17} />
              <span>Stop Camera</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={togglePause}>
              {paused ? <Play size={17} /> : <Pause size={17} />}
              <span>{paused ? 'Resume Recognition' : 'Pause Recognition'}</span>
            </button>
          </>
        )}

        <button type="button" className="btn btn-secondary" onClick={handleResetDetector}>
          <RotateCcw size={16} />
          <span>Reset Recognition</span>
        </button>

        {airWriteMode && cameraActive && (
          <>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!airChar}
              onClick={commitAirInk}
            >
              <Check size={15} />
              <span>Capture Letter {airChar ? `"${airChar}"` : ''}</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={clearAirInk}>
              <Eraser size={15} />
              <span>Clear Air Ink</span>
            </button>
            <span className="badge badge-blue">
              <PenTool size={12} /> Point index finger to write
            </span>
          </>
        )}
      </div>
    </div>
  );
}

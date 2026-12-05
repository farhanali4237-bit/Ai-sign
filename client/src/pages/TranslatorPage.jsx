import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Plus,
  Space,
  Delete,
  Trash2,
  Copy,
  Check,
  Save,
  FlipHorizontal,
  Sparkles,
  Server,
  Languages,
  Smile,
  Accessibility,
  PenTool,
  RotateCcw,
  Activity,
} from 'lucide-react';
import WebcamSignDetector from '../components/WebcamSignDetector.jsx';
import HandWritePad from '../components/HandWritePad.jsx';
import SignIllustration from '../components/SignIllustration.jsx';
import {
  ALPHABET_REFERENCE,
  NUMBER_REFERENCE,
  PHRASE_REFERENCE,
  TWO_HAND_SIGN_REFERENCE,
} from '../services/signClassifier.js';
import {
  SIGN_LANGUAGE_STANDARDS,
  SIGN_TRANSLATIONS,
  registerCustomVocabulary,
} from '../services/translationsDict.js';
import { composeMultilingualSentence } from '../services/sentenceComposer.js';
import {
  BODY_GESTURE_MEANINGS,
  BODY_SIGN_REFERENCE,
  FACE_EXPRESSION_MEANINGS,
} from '../services/bodyFaceClassifier.js';
import { apiRequest, saveGuestHistoryItem } from '../services/api.js';
import { getAvailableVoices, speakText, stopSpeaking } from '../services/speech.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function TranslatorPage() {
  const { isAuthenticated, token, user } = useAuth();

  const [mode, setMode] = useState('holistic'); // 'holistic' | 'phrases' | 'body' | 'numbers' | 'alphabet'
  const [signLanguage, setSignLanguage] = useState('PSL'); // 'PSL' | 'ASL' | 'BSL'
  const [outputLang, setOutputLang] = useState('all'); // 'all' | 'en' | 'ur' | 'sd'
  const [mirrored, setMirrored] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [simulatorPose, setSimulatorPose] = useState(null);

  const [enableBodyTracking, setEnableBodyTracking] = useState(true);
  const [enableFaceTracking, setEnableFaceTracking] = useState(true);
  const [airWriteMode, setAirWriteMode] = useState(false);

  const [bodyState, setBodyState] = useState({ gesture: null, confidence: 0 });
  const [faceState, setFaceState] = useState({
    expression: null,
    confidence: 0,
    grammarSignal: 'Statement',
    eyebrows: 'Neutral',
    eyes: 'Open',
    mouth: 'Closed',
  });
  const [holisticState, setHolisticState] = useState(null);

  const [liveSign, setLiveSign] = useState(null);
  const [isUncertain, setIsUncertain] = useState(false);
  const [liveConfidence, setLiveConfidence] = useState(0);
  const [recognitionSource, setRecognitionSource] = useState('hand');
  const [features, setFeatures] = useState(null);
  const [sourceType, setSourceType] = useState('webcam');

  const [sentence, setSentence] = useState('');
  const [tokens, setTokens] = useState([]);
  const [holdProgress, setHoldProgress] = useState(0);
  const [holdDurationMs, setHoldDurationMs] = useState(650);
  const [minConfidence, setMinConfidence] = useState(0.72);

  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(user?.preferredVoice || '');
  const [speechRate, setSpeechRate] = useState(user?.speechRate || 1.0);
  const [speechPitch, setSpeechPitch] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [copiedKey, setCopiedKey] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [aiBackendStatus, setAiBackendStatus] = useState({ pythonAiOnline: false });

  const candidateRef = useRef({ sign: null, startedAt: 0, committed: false });
  const autoSpeakRef = useRef(autoSpeak);
  const voiceSettingsRef = useRef({ selectedVoice, speechRate, speechPitch, outputLang });
  const modeRef = useRef(mode);
  const holdDurationRef = useRef(holdDurationMs);
  const minConfidenceRef = useRef(minConfidence);
  const grammarSignalRef = useRef('Statement');
  const lastSpokenRef = useRef({ text: '', lang: 'en', fallbackRomanText: '' });

  autoSpeakRef.current = autoSpeak;
  voiceSettingsRef.current = { selectedVoice, speechRate, speechPitch, outputLang };
  modeRef.current = mode;
  holdDurationRef.current = holdDurationMs;
  minConfidenceRef.current = minConfidence;
  grammarSignalRef.current = faceState.grammarSignal || 'Statement';

  useEffect(() => {
    const loadVoices = () => setVoices(getAvailableVoices());
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    }
  }, []);

  useEffect(() => {
    apiRequest('/ai/status', { token: '' })
      .then((res) => setAiBackendStatus(res))
      .catch(() => {});
    apiRequest('/admin/vocabulary', { token: '' })
      .then((res) => {
        if (res.items?.length) registerCustomVocabulary(res.items);
      })
      .catch(() => {});
    apiRequest('/admin/languages', { token: '' })
      .then((res) => {
        if (res.config?.defaultSignLanguage) {
          setSignLanguage(res.config.defaultSignLanguage);
        }
      })
      .catch(() => {});
  }, []);

  const activeGrammar = holisticState?.face?.grammarSignal || faceState.grammarSignal || 'Statement';

  const multilingual = useMemo(
    () =>
      composeMultilingualSentence(tokens, {
        grammarSignal: activeGrammar,
        fallbackText: sentence,
      }),
    [tokens, activeGrammar, sentence]
  );

  const speakForLanguage = useCallback(
    (text, lang = 'en', fallbackRomanText = '') => {
      if (!text || !String(text).trim()) return;
      lastSpokenRef.current = { text, lang, fallbackRomanText };
      speakText(text, {
        voiceURI: selectedVoice,
        lang,
        fallbackRomanText,
        rate: speechRate,
        pitch: speechPitch,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [selectedVoice, speechRate, speechPitch]
  );

  const commitSign = useCallback((signToAdd) => {
    if (!signToAdd) return;
    setTokens((prev) => {
      const next = [...prev, signToAdd];
      if (modeRef.current === 'alphabet' || modeRef.current === 'numbers' || next.every((t) => t.length === 1)) {
        setSentence(next.join(''));
      } else {
        const composed = composeMultilingualSentence(next, {
          grammarSignal: grammarSignalRef.current,
        });
        setSentence(composed.en);
      }
      return next;
    });

    if (autoSpeakRef.current) {
      const { selectedVoice: v, speechRate: r, speechPitch: p, outputLang: lang } =
        voiceSettingsRef.current;
      const entry = SIGN_TRANSLATIONS[signToAdd];
      const speakLang = lang === 'ur' || lang === 'sd' ? lang : 'en';
      const text = entry ? entry[speakLang] || entry.en : signToAdd;
      const roman =
        speakLang === 'ur'
          ? entry?.urSpeak || entry?.en || signToAdd
          : speakLang === 'sd'
          ? entry?.sdSpeak || entry?.en || signToAdd
          : '';

      lastSpokenRef.current = { text, lang: speakLang, fallbackRomanText: roman };
      speakText(text, {
        voiceURI: v,
        lang: speakLang,
        fallbackRomanText: roman,
        rate: r,
        pitch: p,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    }
  }, []);

  const handlePrediction = useCallback(
    ({ sign, isUncertain: uncertain = false, confidence, features: f, handDetected, source, recognitionSource: recSrc }) => {
      const conf = confidence || 0;
      const confidentEnough = Boolean(sign) && conf >= minConfidenceRef.current;

      setLiveSign(confidentEnough ? sign : null);
      setIsUncertain(Boolean(uncertain) && !confidentEnough);
      setLiveConfidence(conf);
      setFeatures(f || null);
      if (recSrc) setRecognitionSource(recSrc);
      if (source) setSourceType(source);

      if (source === 'simulator') {
        setHoldProgress(0);
        return;
      }

      const now = performance.now();
      if (!handDetected || !confidentEnough) {
        candidateRef.current = { sign: null, startedAt: 0, committed: false };
        setHoldProgress(0);
        return;
      }

      const cur = candidateRef.current;
      if (cur.sign !== sign) {
        candidateRef.current = { sign, startedAt: now, committed: false };
        setHoldProgress(5);
        return;
      }

      if (cur.committed) {
        setHoldProgress(100);
        return;
      }

      const elapsed = now - cur.startedAt;
      const pct = Math.min(100, Math.round((elapsed / holdDurationRef.current) * 100));
      setHoldProgress(pct);

      if (elapsed >= holdDurationRef.current) {
        cur.committed = true;
        commitSign(sign);
      }
    },
    [commitSign]
  );

  const handleBodyFaceUpdate = useCallback(({ body, face }) => {
    if (body) setBodyState(body);
    if (face) setFaceState(face);
  }, []);

  const handleHolisticUpdate = useCallback((holistic) => {
    setHolisticState(holistic);
  }, []);

  const handleResetAll = useCallback(() => {
    candidateRef.current = { sign: null, startedAt: 0, committed: false };
    setLiveSign(null);
    setIsUncertain(false);
    setLiveConfidence(0);
    setHoldProgress(0);
    setSimulatorPose(null);
    setHolisticState(null);
    setBodyState({ gesture: null, confidence: 0 });
    setFaceState({
      expression: null,
      confidence: 0,
      grammarSignal: 'Statement',
      eyebrows: 'Neutral',
      eyes: 'Open',
      mouth: 'Closed',
    });
  }, []);

  const handleAirWriteRecognized = useCallback(
    (char, confidence) => {
      setLiveSign(char);
      setLiveConfidence(confidence || 0.9);
      commitSign(char);
    },
    [commitSign]
  );

  function handleSpeakSentence() {
    if (outputLang === 'ur') {
      const roman = tokens.map((t) => SIGN_TRANSLATIONS[t]?.urSpeak || t).join('. ');
      speakForLanguage(multilingual.ur || sentence, 'ur', roman || sentence);
    } else if (outputLang === 'sd') {
      const roman = tokens.map((t) => SIGN_TRANSLATIONS[t]?.sdSpeak || t).join('. ');
      speakForLanguage(multilingual.sd || sentence, 'sd', roman || sentence);
    } else {
      speakForLanguage(sentence || multilingual.en, 'en');
    }
  }

  function handleAddSpace() {
    setSentence((prev) => (prev.endsWith(' ') || !prev ? prev : `${prev} `));
  }

  function handleBackspace() {
    setTokens((prev) => {
      const next = prev.slice(0, -1);
      if (mode === 'alphabet' || mode === 'numbers' || next.every((t) => t.length === 1)) {
        setSentence(next.join(''));
      } else {
        setSentence(
          composeMultilingualSentence(next, { grammarSignal: activeGrammar }).en
        );
      }
      return next;
    });
  }

  function handleRepeatVoice() {
    const last = lastSpokenRef.current;
    if (last?.text) {
      speakForLanguage(last.text, last.lang, last.fallbackRomanText);
      return;
    }
    handleSpeakSentence();
  }

  function handleClear() {
    setSentence('');
    setTokens([]);
    setSaveMessage('');
  }

  async function handleCopyText(key, value) {
    if (!value || !String(value).trim()) return;
    try {
      await navigator.clipboard.writeText(String(value).trim());
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Ignore
    }
  }

  async function handleSaveTranslation() {
    const primaryText = sentence.trim() || multilingual.en.trim();
    if (!primaryText) return;
    setSaveMessage('');

    const payload = {
      text: primaryText,
      urduText: multilingual.ur,
      sindhiText: multilingual.sd,
      outputLanguage,
      signs: tokens.length ? tokens : primaryText.split(/\s+/),
      mode,
      confidence: liveConfidence || 0.92,
      source: sourceType,
    };

    try {
      if (isAuthenticated) {
        await apiRequest('/translations', {
          method: 'POST',
          body: payload,
          token,
        });
        setSaveMessage('Saved English, Urdu & Sindhi translation to your history.');
      } else {
        saveGuestHistoryItem(payload);
        setSaveMessage('Saved to local session history (sign in to sync across devices).');
      }
      setTimeout(() => setSaveMessage(''), 3500);
    } catch (err) {
      setSaveMessage(err.message || 'Could not save translation.');
    }
  }

  const referenceList =
    mode === 'alphabet'
      ? ALPHABET_REFERENCE
      : mode === 'numbers'
      ? NUMBER_REFERENCE
      : mode === 'body'
      ? BODY_SIGN_REFERENCE
      : mode === 'holistic'
      ? [...PHRASE_REFERENCE, ...TWO_HAND_SIGN_REFERENCE]
      : PHRASE_REFERENCE;
  const liveEntry = liveSign ? SIGN_TRANSLATIONS[liveSign] : null;
  const bodyMeaning = bodyState.gesture ? BODY_GESTURE_MEANINGS[bodyState.gesture] : null;
  const faceMeaning = faceState.expression ? FACE_EXPRESSION_MEANINGS[faceState.expression] : null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Hand, Body &amp; Face Sign Translator</h1>
          <p className="page-subtitle">
            Real-time Hand Signs (A–Z &amp; Daily Needs), Full Body Gestures, Face Expressions, and
            Hand Air-Writing — translated into <strong>English</strong>,{' '}
            <strong>Urdu (اردو)</strong> &amp; <strong>Sindhi (سنڌي)</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div className="mode-tabs" role="tablist" aria-label="Recognition Mode" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`mode-tab ${mode === 'holistic' ? 'active' : ''}`}
              onClick={() => {
                setMode('holistic');
                setSimulatorPose(null);
                setEnableBodyTracking(true);
                setEnableFaceTracking(true);
              }}
            >
              Full Holistic AI
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === 'phrases' ? 'active' : ''}`}
              onClick={() => {
                setMode('phrases');
                setSimulatorPose(null);
              }}
            >
              Daily Life Signs
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === 'body' ? 'active' : ''}`}
              onClick={() => {
                setMode('body');
                setSimulatorPose(null);
                setEnableBodyTracking(true);
              }}
            >
              All Body Signs ({BODY_SIGN_REFERENCE.length})
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === 'numbers' ? 'active' : ''}`}
              onClick={() => {
                setMode('numbers');
                setSimulatorPose(null);
              }}
            >
              Numbers (0–9)
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === 'alphabet' ? 'active' : ''}`}
              onClick={() => {
                setMode('alphabet');
                setSimulatorPose(null);
              }}
            >
              ASL Alphabet (A–Z)
            </button>
          </div>

          <select
            className="select"
            style={{ width: 'auto', padding: '6px 10px', fontSize: '0.84rem' }}
            aria-label="Sign Language Standard"
            value={signLanguage}
            onChange={(e) => setSignLanguage(e.target.value)}
          >
            {SIGN_LANGUAGE_STANDARDS.map((sl) => (
              <option key={sl.code} value={sl.code}>
                {sl.code} {sl.primary ? '(Primary)' : ''}
              </option>
            ))}
          </select>

          <span className="badge badge-blue" title="AI Engine Status">
            <Server size={13} />
            {aiBackendStatus.pythonAiOnline ? 'Python OpenCV + Browser AI' : 'Browser MediaPipe AI'}
          </span>
        </div>
      </div>

      <div className="translator-grid">
        {/* Left: Webcam + Full Body + Face + Air-Write + Simulators */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <WebcamSignDetector
              mode={mode}
              mirrored={mirrored}
              activePoseOverride={simulatorPose}
              holdProgress={holdProgress}
              liveSign={liveSign}
              liveConfidence={liveConfidence}
              minConfidence={minConfidence}
              enableBodyTracking={enableBodyTracking}
              enableFaceTracking={enableFaceTracking}
              airWriteMode={airWriteMode}
              onAirWriteRecognized={handleAirWriteRecognized}
              onBodyFaceUpdate={handleBodyFaceUpdate}
              onHolisticUpdate={handleHolisticUpdate}
              onPrediction={handlePrediction}
              onReset={handleResetAll}
              onCameraStateChange={(active) => {
                setCameraActive(active);
                if (active) setSimulatorPose(null);
              }}
            />

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginTop: 12,
                paddingTop: 12,
                borderTop: '1px solid var(--border-color)',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${enableBodyTracking ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setEnableBodyTracking((b) => !b)}
                >
                  <Accessibility size={15} />
                  <span>Body Tracking: {enableBodyTracking ? 'On' : 'Off'}</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${enableFaceTracking ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setEnableFaceTracking((f) => !f)}
                >
                  <Smile size={15} />
                  <span>Face Expression: {enableFaceTracking ? 'On' : 'Off'}</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${airWriteMode ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setAirWriteMode((a) => !a)}
                >
                  <PenTool size={15} />
                  <span>Air-Write: {airWriteMode ? 'On' : 'Off'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMirrored((m) => !m)}
                >
                  <FlipHorizontal size={15} />
                  <span>{mirrored ? 'Mirror: On' : 'Mirror: Off'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, fontSize: '0.84rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Speed:</span>
                  <select
                    className="select"
                    style={{ width: 'auto', padding: '5px 10px', fontSize: '0.84rem' }}
                    value={holdDurationMs}
                    onChange={(e) => setHoldDurationMs(Number(e.target.value))}
                  >
                    <option value={350}>Quick (0.35s)</option>
                    <option value={650}>Fast (0.65s)</option>
                    <option value={950}>Balanced (0.95s)</option>
                    <option value={1300}>Careful (1.3s)</option>
                  </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Min Conf:</span>
                  <select
                    className="select"
                    style={{ width: 'auto', padding: '5px 10px', fontSize: '0.84rem' }}
                    value={minConfidence}
                    onChange={(e) => setMinConfidence(Number(e.target.value))}
                  >
                    <option value={0.65}>65%</option>
                    <option value={0.72}>72% (Safe)</option>
                    <option value={0.8}>80% (Strict)</option>
                    <option value={0.88}>88% (High)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Full Body, Head, Face Grammar & Sequence AI Live Telemetry */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <h2 className="card-title">
                <Activity size={18} color="var(--accent)" />
                Holistic Body, Head, Face Grammar &amp; Sequence AI
              </h2>
              <span className="badge badge-accent">2 Hands + 33 Pose + 478 Face (No ID)</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  NECK, CHEST, ARMS &amp; BODY POSTURE
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 4 }}>
                  {bodyMeaning?.emoji || '🧍'} {bodyState.gesture || 'Ready (Start Camera or Simulate)'}
                </div>
                {holisticState?.posture && (
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    Neck: {holisticState.posture.neckPosture} · Shoulders: {holisticState.posture.shoulderState}
                    <br />
                    Torso: {holisticState.posture.torsoPosture} ({holisticState.posture.bodyDirection}) · Hands: {holisticState.posture.handToBody}
                    <br />
                    Elbows: L {holisticState.posture.leftElbowDeg}° / R {holisticState.posture.rightElbowDeg}°
                  </div>
                )}
                {bodyMeaning && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {bodyMeaning.en}
                    <div className="rtl-text" style={{ fontSize: '0.84rem', marginTop: 2 }}>
                      {bodyMeaning.ur} · {bodyMeaning.sd}
                    </div>
                  </div>
                )}
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  LEGS, KNEES, ANKLES &amp; FEET (HEAD-TO-TOE)
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 4 }}>
                  🦶 {holisticState?.posture?.legPosture || 'Upper Body / Ready'}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {holisticState?.posture?.leftKneeDeg != null
                    ? `Knees: L ${holisticState.posture.leftKneeDeg}° / R ${holisticState.posture.rightKneeDeg}°`
                    : 'Step back to frame knees & ankles for lower-body tracking'}
                  <br />
                  Feet: {holisticState?.posture?.footGesture || 'Not in Frame'} · Dir: {holisticState?.posture?.footOrientation || 'Not in Frame'}
                </div>
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  FACE EXPRESSION &amp; GRAMMAR SIGNAL
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 4 }}>
                  {faceMeaning?.emoji || '🙂'} {faceState.expression || 'Ready'} ·{' '}
                  <span style={{ color: 'var(--accent)' }}>{activeGrammar}</span>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Brows: {faceState.eyebrows || 'Neutral'} · Eyes: {faceState.eyes || 'Open'} · Mouth: {faceState.mouth || 'Closed'}
                </div>
                {faceMeaning && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {faceMeaning.en}
                  </div>
                )}
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  HEAD MOVEMENT &amp; ORIENTATION
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 4 }}>
                  🗣️ {holisticState?.head?.gesture || 'Head Steady'}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Nod = Yes · Shake = No · Tilt = Question/Listen
                  {holisticState?.head ? ` (P:${holisticState.head.pitch} Y:${holisticState.head.yaw})` : ''}
                </div>
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  2-HAND &amp; 1D-CNN SEQUENCE MODEL
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 4 }}>
                  🧠{' '}
                  {holisticState?.sequencePrediction?.label &&
                  holisticState.sequencePrediction.confidence >= minConfidence
                    ? `${holisticState.sequencePrediction.label} (${Math.round(
                        holisticState.sequencePrediction.confidence * 100
                      )}%)`
                    : 'Buffering temporal motion...'}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Hands: {holisticState?.handsCount ?? 0}/2
                  {holisticState?.twoHandSign ? ` · 2-Hand: ${holisticState.twoHandSign}` : ''}
                  {features?.orientation ? ` · Dir: ${features.orientation} (${features.palmFacing})` : ''}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {Object.keys(BODY_GESTURE_MEANINGS).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`btn btn-sm ${bodyState.gesture === g ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setBodyState({ gesture: g, confidence: 0.92 });
                    if (!cameraActive) {
                      setSimulatorPose(g);
                    }
                    commitSign(g);
                  }}
                >
                  <span>{BODY_GESTURE_MEANINGS[g].emoji}</span>
                  <span>{g}</span>
                </button>
              ))}
              {Object.keys(FACE_EXPRESSION_MEANINGS).map((exp) => (
                <button
                  key={exp}
                  type="button"
                  className={`btn btn-sm ${faceState.expression === exp ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => {
                    setFaceState({ expression: exp, confidence: 0.92 });
                    const m = FACE_EXPRESSION_MEANINGS[exp];
                    if (autoSpeak && m) speakForLanguage(m.en, 'en');
                  }}
                >
                  <span>{FACE_EXPRESSION_MEANINGS[exp].emoji}</span>
                  <span>{exp}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Hand-Write Pad for Mute Persons & Quick Letter Capture */}
          <HandWritePad
            outputLang={outputLang}
            onCaptureChar={(ch) => commitSign(ch)}
            onSpeakMessage={(msg) => setSentence((prev) => (prev ? `${prev} ${msg}` : msg))}
          />

          {/* Virtual Hand & Body Simulator */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: 8 }}>
              <h2 className="card-title">
                <Sparkles size={18} color="var(--accent)" />
                {mode === 'alphabet'
                  ? 'Hand Sign Simulator (All 26 A–Z)'
                  : mode === 'numbers'
                  ? 'Number Sign Simulator (0–9)'
                  : mode === 'body'
                  ? `Body Sign Simulator (All ${BODY_SIGN_REFERENCE.length} Body Signs)`
                  : mode === 'holistic'
                  ? 'Holistic & Two-Hand Sign Simulator'
                  : 'Hand Sign Simulator (Daily Signs)'}
              </h2>
              {simulatorPose && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSimulatorPose(null);
                    setLiveSign(null);
                    setFeatures(null);
                  }}
                >
                  Reset
                </button>
              )}
            </div>
            <div className="simulator-grid">
              {referenceList.map(({ sign }) => (
                <button
                  key={sign}
                  type="button"
                  disabled={cameraActive}
                  className={`sim-pose-btn ${simulatorPose === sign ? 'active' : ''}`}
                  onClick={() => {
                    setSimulatorPose(sign);
                    commitSign(sign);
                  }}
                >
                  {sign}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Multilingual Sign-to-Text Output & Voice Studio */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <div className="card-header" style={{ flexWrap: 'wrap' }}>
              <h2 className="card-title">
                <Languages size={18} color="var(--accent)" />
                Multilingual Translation Output
              </h2>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={!liveSign}
                onClick={() => commitSign(liveSign)}
              >
                <Plus size={15} />
                <span>Add Sign</span>
              </button>
            </div>

            <div className="mode-tabs" style={{ width: '100%', marginBottom: 14 }}>
              {[
                ['all', 'All (EN+UR+SD)'],
                ['en', 'English'],
                ['ur', 'اردو (Urdu)'],
                ['sd', 'سنڌي (Sindhi)'],
              ].map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  className={`mode-tab ${outputLang === code ? 'active' : ''}`}
                  style={{ flex: 1, padding: '6px 8px', fontSize: '0.8rem' }}
                  onClick={() => setOutputLang(code)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="detected-sign-box">
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  CURRENT GESTURE
                </div>
                <div className="detected-sign-word" style={!liveSign && isUncertain ? { color: '#d97706' } : undefined}>
                  {liveEntry?.emoji ? `${liveEntry.emoji} ` : ''}
                  {liveSign || (isUncertain ? 'Unknown Sign' : 'Waiting...')}
                </div>
                {!liveSign && isUncertain && (
                  <div style={{ marginTop: 4, fontSize: '0.8rem', color: '#d97706' }}>
                    Uncertain gesture suppressed to prevent false translation ({signLanguage}).
                  </div>
                )}
                {liveEntry && (
                  <div style={{ marginTop: 6, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    <span>اردو: {liveEntry.ur}</span> · <span>سنڌي: {liveEntry.sd}</span>
                  </div>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="badge badge-accent" style={{ fontFamily: 'var(--font-mono)' }}>
                  {liveSign
                    ? `${Math.round(liveConfidence * 100)}% (${recognitionSource})`
                    : isUncertain
                    ? `Unknown (${Math.round(liveConfidence * 100)}%)`
                    : mode === 'body' || mode === 'holistic'
                    ? 'Waiting for pose/hand'
                    : 'No hand'}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                FINGER STATE DETECTION
              </div>
              <div className="finger-pills">
                {[
                  ['Thumb', features?.thumb],
                  ['Index', features?.index],
                  ['Middle', features?.middle],
                  ['Ring', features?.ring],
                  ['Pinky', features?.pinky],
                ].map(([label, up]) => (
                  <span key={label} className={`finger-pill ${up ? 'up' : ''}`}>
                    {label}: {up ? 'Open' : 'Folded'}
                  </span>
                ))}
              </div>
            </div>

            {(outputLang === 'all' || outputLang === 'en') && (
              <div className="form-group">
                <label className="form-label" htmlFor="translated-sentence">
                  English Translation
                </label>
                <textarea
                  id="translated-sentence"
                  className="textarea"
                  rows={2}
                  placeholder="Hold a sign, draw a letter, or click a sign to translate..."
                  value={sentence}
                  onChange={(e) => setSentence(e.target.value)}
                />
              </div>
            )}

            {(outputLang === 'all' || outputLang === 'ur' || outputLang === 'sd') && (
              <div className="multilingual-grid">
                {(outputLang === 'all' || outputLang === 'ur') && (
                  <div className="lang-output-card">
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={!multilingual.ur}
                        onClick={() => {
                          const roman = tokens
                            .map((t) => SIGN_TRANSLATIONS[t]?.urSpeak || t)
                            .join('. ');
                          speakForLanguage(multilingual.ur, 'ur', roman);
                        }}
                        title="Speak Urdu"
                      >
                        <Volume2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={!multilingual.ur}
                        onClick={() => handleCopyText('ur', multilingual.ur)}
                        title="Copy Urdu"
                      >
                        {copiedKey === 'ur' ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
                      </button>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="lang-output-label" style={{ textAlign: 'right' }}>
                        Urdu Translation (اردو)
                      </div>
                      <div className="rtl-text">
                        {multilingual.ur || 'اشارہ کریں یا سمیلیٹر سے منتخب کریں...'}
                      </div>
                    </div>
                  </div>
                )}

                {(outputLang === 'all' || outputLang === 'sd') && (
                  <div className="lang-output-card">
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={!multilingual.sd}
                        onClick={() => {
                          const roman = tokens
                            .map((t) => SIGN_TRANSLATIONS[t]?.sdSpeak || t)
                            .join('. ');
                          speakForLanguage(multilingual.sd, 'sd', roman);
                        }}
                        title="Speak Sindhi"
                      >
                        <Volume2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={!multilingual.sd}
                        onClick={() => handleCopyText('sd', multilingual.sd)}
                        title="Copy Sindhi"
                      >
                        {copiedKey === 'sd' ? <Check size={15} color="var(--success)" /> : <Copy size={15} />}
                      </button>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="lang-output-label" style={{ textAlign: 'right' }}>
                        Sindhi Translation (سنڌي)
                      </div>
                      <div className="rtl-text">
                        {multilingual.sd || 'اشارو ڪريو يا سميوليٽر مان چونڊيو...'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {tokens.length > 0 && (
              <div className="token-strip" aria-label="Recognized sign sequence">
                {tokens.map((tok, i) => (
                  <span key={`${tok}-${i}`} className="sign-chip">
                    {tok}
                  </span>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddSpace}>
                <Space size={15} />
                <span>Space</span>
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleBackspace}>
                <Delete size={15} />
                <span>Undo</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleCopyText('en', sentence)}
                disabled={!sentence}
              >
                {copiedKey === 'en' ? <Check size={15} /> : <Copy size={15} />}
                <span>{copiedKey === 'en' ? 'Copied' : 'Copy EN'}</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSaveTranslation}
                disabled={!sentence.trim()}
              >
                <Save size={15} />
                <span>Save History</span>
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={handleClear} disabled={!sentence}>
                <Trash2 size={15} />
                <span>Clear</span>
              </button>
            </div>

            {saveMessage && (
              <div className="alert alert-success" style={{ marginTop: 12 }}>
                {saveMessage}
              </div>
            )}
          </div>

          {/* Text-to-Speech Voice Studio */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Volume2 size={18} color="var(--accent)" />
                Voice Output (Text-to-Speech)
              </h2>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(e) => setAutoSpeak(e.target.checked)}
                />
                Auto-Speak Signs
              </label>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={!sentence.trim() && !multilingual.en}
                onClick={handleSpeakSentence}
              >
                <Volume2 size={17} />
                <span>
                  {isSpeaking
                    ? 'Speaking...'
                    : `Speak (${outputLang === 'ur' ? 'Urdu' : outputLang === 'sd' ? 'Sindhi' : 'English'})`}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={!lastSpokenRef.current?.text && !sentence.trim() && !multilingual.en}
                onClick={handleRepeatVoice}
                title="Repeat last spoken voice"
              >
                <RotateCcw size={16} />
                <span>Repeat Voice</span>
              </button>
              {isSpeaking && (
                <button type="button" className="btn btn-secondary" onClick={stopSpeaking}>
                  <VolumeX size={17} />
                  <span>Stop</span>
                </button>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tts-voice">
                Voice
              </label>
              <select
                id="tts-voice"
                className="select"
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
              >
                <option value="">Auto-Select Best Voice for Language</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="tts-rate">
                  Speed: {speechRate.toFixed(1)}x
                </label>
                <input
                  id="tts-rate"
                  type="range"
                  min="0.6"
                  max="1.6"
                  step="0.1"
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="tts-pitch">
                  Pitch: {speechPitch.toFixed(1)}
                </label>
                <input
                  id="tts-pitch"
                  type="range"
                  min="0.7"
                  max="1.4"
                  step="0.1"
                  value={speechPitch}
                  onChange={(e) => setSpeechPitch(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Quick Reference Guide */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: 10 }}>
              <h2 className="card-title">
                Quick Sign Guide (
                {mode === 'alphabet'
                  ? 'A–Z Alphabet'
                  : mode === 'numbers'
                  ? 'Numbers 0–9'
                  : mode === 'body'
                  ? `All ${BODY_SIGN_REFERENCE.length} Body Signs`
                  : mode === 'holistic'
                  ? 'Holistic & Two-Hand Signs'
                  : 'Daily Signs'}
                )
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10 }}>
              {(mode === 'body' || mode === 'numbers' ? referenceList : referenceList.slice(0, 12)).map((item) => {
                const tr = SIGN_TRANSLATIONS[item.sign];
                return (
                  <div
                    key={item.sign}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 12,
                      background: 'var(--bg-surface-alt)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <SignIllustration sign={item.sign} size={42} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                        {tr?.emoji ? `${tr.emoji} ` : ''}
                        {item.sign}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.25 }}>
                        {item.hint}
                      </div>
                      {tr && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--accent)', marginTop: 2 }}>
                          {tr.ur.split('/')[0].trim()} · {tr.sd.split('/')[0].trim()}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useRef, useState } from 'react';
import { Volume2, Mic, MicOff, Camera, Sparkles, Grid, Accessibility } from 'lucide-react';
import SignIllustration from '../components/SignIllustration.jsx';
import WebcamSignDetector from '../components/WebcamSignDetector.jsx';
import HandWritePad from '../components/HandWritePad.jsx';
import { ALPHABET_REFERENCE, NUMBER_REFERENCE } from '../services/signClassifier.js';
import { BODY_GESTURE_MEANINGS } from '../services/bodyFaceClassifier.js';
import {
  HAND_SIGN_TRANSLATIONS,
  NUMBER_TRANSLATIONS,
  SIGN_TRANSLATIONS,
  matchSpokenTextToSigns,
} from '../services/translationsDict.js';
import { speakText } from '../services/speech.js';

export default function VisualCommunicatorPage() {
  const [selectedSign, setSelectedSign] = useState('Drink Water');
  const [boardTab, setBoardTab] = useState('daily'); // 'daily' | 'az' | 'write'
  const [voiceLang, setVoiceLang] = useState('ur'); // 'en' | 'ur' | 'sd'
  const [showCamera, setShowCamera] = useState(false);

  const [liveSign, setLiveSign] = useState(null);
  const [liveConfidence, setLiveConfidence] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);

  const [listening, setListening] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [replySigns, setReplySigns] = useState(['Yes']);
  const [micError, setMicError] = useState('');

  const recognitionRef = useRef(null);
  const holdRef = useRef({ sign: null, startedAt: 0, committed: false });

  const allDailySigns = Object.keys(HAND_SIGN_TRANSLATIONS);
  const allBodySigns = Object.keys(BODY_GESTURE_MEANINGS);

  const speakSign = useCallback(
    (signName, lang = voiceLang) => {
      const entry = SIGN_TRANSLATIONS[signName];
      if (!entry) {
        speakText(signName, { lang: 'en', rate: 0.95 });
        return;
      }
      const text = entry[lang] || entry.en;
      const roman =
        lang === 'ur' ? entry.urSpeak : lang === 'sd' ? entry.sdSpeak : entry.en;
      speakText(text, { lang, fallbackRomanText: roman, rate: 0.95 });
    },
    [voiceLang]
  );

  const handleTileSelect = (signName) => {
    setSelectedSign(signName);
    speakSign(signName, voiceLang);
  };

  const handleCameraPrediction = useCallback(
    ({ sign, confidence, handDetected }) => {
      setLiveSign(sign);
      setLiveConfidence(confidence || 0);

      if (!handDetected || !sign || confidence < 0.72) {
        holdRef.current = { sign: null, startedAt: 0, committed: false };
        setHoldProgress(0);
        return;
      }

      const now = performance.now();
      const cur = holdRef.current;
      if (cur.sign !== sign) {
        holdRef.current = { sign, startedAt: now, committed: false };
        setHoldProgress(10);
        return;
      }
      if (cur.committed) {
        setHoldProgress(100);
        return;
      }

      const elapsed = now - cur.startedAt;
      const pct = Math.min(100, Math.round((elapsed / 650) * 100));
      setHoldProgress(pct);
      if (elapsed >= 650) {
        cur.committed = true;
        setSelectedSign(sign);
        speakSign(sign);
      }
    },
    [speakSign]
  );

  function toggleVoiceReplyListener() {
    setMicError('');
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicError(
        'Voice microphone recognition is not supported in this browser. Use the quick picture reply buttons below.'
      );
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      setMicError('Could not access microphone. You can tap any reply picture below.');
    };
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setHeardText(transcript);
      const matched = matchSpokenTextToSigns(transcript);
      if (matched.length > 0) {
        setReplySigns(matched);
      }
    };

    recognitionRef.current = rec;
    rec.start();
  }

  const activeEntry = SIGN_TRANSLATIONS[selectedSign];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily Needs Visual Board &amp; A–Z Explorer</h1>
          <p className="page-subtitle">
            Built for people who cannot read, write, or speak — tap any picture or show a hand/body
            sign to speak in <strong>Urdu</strong>, <strong>Sindhi</strong>, or{' '}
            <strong>English</strong>, plus write-to-speech for mute users.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div className="mode-tabs" aria-label="Spoken Voice Language">
            {[
              ['ur', '🔊 اردو (Urdu)'],
              ['sd', '🔊 سنڌي (Sindhi)'],
              ['en', '🔊 English'],
            ].map(([code, label]) => (
              <button
                key={code}
                type="button"
                className={`mode-tab ${voiceLang === code ? 'active' : ''}`}
                onClick={() => setVoiceLang(code)}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`btn btn-sm ${showCamera ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => setShowCamera((c) => !c)}
          >
            <Camera size={16} />
            <span>{showCamera ? 'Hide Camera' : 'Sign with Camera'}</span>
          </button>
        </div>
      </div>

      {/* Active Big Visual Flash Card */}
      <div className="visual-flash-banner" style={{ borderColor: activeEntry?.color || 'var(--accent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div className="visual-emoji-badge" aria-hidden="true">
            {activeEntry?.emoji || '🔤'}
          </div>
          <SignIllustration sign={selectedSign} size={96} />
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              ACTIVE VISUAL MESSAGE
            </div>
            <div style={{ fontSize: '1.7rem', fontWeight: 800, lineHeight: 1.15 }}>
              {selectedSign}
            </div>
            {activeEntry ? (
              <>
                <div style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {activeEntry.en}
                </div>
                <div className="rtl-text" style={{ fontSize: '1rem', marginTop: 4 }}>
                  {activeEntry.ur} · <span style={{ color: 'var(--accent)' }}>{activeEntry.sd}</span>
                </div>
              </>
            ) : (
              <div style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                ASL Alphabet Letter &ldquo;{selectedSign}&rdquo;
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => speakSign(selectedSign, voiceLang)}
        >
          <Volume2 size={22} />
          <span>Speak Now</span>
        </button>
      </div>

      {showCamera && (
        <div className="card" style={{ marginBottom: 22 }}>
          <WebcamSignDetector
            mode={
              boardTab === 'az'
                ? 'alphabet'
                : boardTab === 'numbers'
                ? 'numbers'
                : boardTab === 'body'
                ? 'body'
                : 'phrases'
            }
            compact
            enableBodyTracking
            enableFaceTracking
            holdProgress={holdProgress}
            liveSign={liveSign}
            liveConfidence={liveConfidence}
            onPrediction={handleCameraPrediction}
          />
        </div>
      )}

      {/* Board Switcher */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button
          type="button"
          className={`btn btn-sm ${boardTab === 'daily' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setBoardTab('daily')}
        >
          <Grid size={15} />
          <span>Daily Needs Board ({allDailySigns.length} Signs)</span>
        </button>
        <button
          type="button"
          className={`btn btn-sm ${boardTab === 'body' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setBoardTab('body')}
        >
          <Accessibility size={15} />
          <span>Body Signs Board ({allBodySigns.length} Signs)</span>
        </button>
        <button
          type="button"
          className={`btn btn-sm ${boardTab === 'numbers' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setBoardTab('numbers')}
        >
          <Sparkles size={15} />
          <span>Numbers 0–9</span>
        </button>
        <button
          type="button"
          className={`btn btn-sm ${boardTab === 'az' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setBoardTab('az')}
        >
          <Sparkles size={15} />
          <span>A to Z Sign Board (26 Letters)</span>
        </button>
        <button
          type="button"
          className={`btn btn-sm ${boardTab === 'write' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setBoardTab('write')}
        >
          <Volume2 size={15} />
          <span>Mute Write-to-Speech Pad</span>
        </button>
      </div>

      {boardTab === 'daily' && (
        <div className="card" style={{ marginBottom: 22 }}>
          <div className="card-header">
            <h2 className="card-title">
              <Sparkles size={18} color="var(--accent)" />
              Daily Needs Picture &amp; Hand Sign Board
            </h2>
            <span className="badge badge-accent">Tap Picture or Sign to Camera</span>
          </div>

          <div className="visual-board-grid">
            {allDailySigns.map((sign) => {
              const info = SIGN_TRANSLATIONS[sign];
              return (
                <button
                  key={sign}
                  type="button"
                  className={`visual-sign-tile ${selectedSign === sign ? 'active' : ''}`}
                  onClick={() => handleTileSelect(sign)}
                >
                  <div className="visual-tile-top">
                    <span className="visual-tile-emoji" aria-hidden="true">
                      {info.emoji}
                    </span>
                    <SignIllustration sign={sign} size={56} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{sign}</div>
                  <div
                    className="rtl-text"
                    style={{
                      fontSize: '0.84rem',
                      textAlign: 'center',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {voiceLang === 'sd' ? info.sd : voiceLang === 'ur' ? info.ur : info.en}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {boardTab === 'body' && (
        <div className="card" style={{ marginBottom: 22 }}>
          <div className="card-header">
            <h2 className="card-title">
              <Accessibility size={18} color="var(--accent)" />
              Full Body &amp; Health Signs Board ({allBodySigns.length} Body Signs)
            </h2>
            <span className="badge badge-accent">Tap Body Sign or Perform Pose on Camera</span>
          </div>

          <div className="visual-board-grid">
            {allBodySigns.map((sign) => {
              const info = BODY_GESTURE_MEANINGS[sign];
              return (
                <button
                  key={sign}
                  type="button"
                  className={`visual-sign-tile ${selectedSign === sign ? 'active' : ''}`}
                  onClick={() => handleTileSelect(sign)}
                >
                  <div className="visual-tile-top">
                    <span className="visual-tile-emoji" aria-hidden="true">
                      {info.emoji}
                    </span>
                    <SignIllustration sign={sign} size={56} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{sign}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {info.category}
                  </div>
                  <div
                    className="rtl-text"
                    style={{
                      fontSize: '0.84rem',
                      textAlign: 'center',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {voiceLang === 'sd' ? info.sd : voiceLang === 'ur' ? info.ur : info.en}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {boardTab === 'numbers' && (
        <div className="card" style={{ marginBottom: 22 }}>
          <div className="card-header">
            <h2 className="card-title">Numbers 0 to 9 Sign Language Board</h2>
            <span className="badge badge-blue">10 Numbers · Tap to View &amp; Speak</span>
          </div>
          <div className="visual-board-grid">
            {NUMBER_REFERENCE.map(({ sign, hint }) => {
              const info = NUMBER_TRANSLATIONS[sign];
              return (
                <button
                  key={sign}
                  type="button"
                  className={`visual-sign-tile ${selectedSign === sign ? 'active' : ''}`}
                  onClick={() => handleTileSelect(sign)}
                >
                  <SignIllustration sign={sign} size={64} />
                  <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{sign}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{hint}</div>
                  {info && (
                    <div className="rtl-text" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {voiceLang === 'sd' ? info.sd : voiceLang === 'ur' ? info.ur : info.en}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {boardTab === 'az' && (
        <div className="card" style={{ marginBottom: 22 }}>
          <div className="card-header">
            <h2 className="card-title">Complete A to Z Sign Language Board</h2>
            <span className="badge badge-blue">26 Letters · Tap to View &amp; Speak</span>
          </div>
          <div className="visual-board-grid">
            {ALPHABET_REFERENCE.map(({ sign, hint }) => (
              <button
                key={sign}
                type="button"
                className={`visual-sign-tile ${selectedSign === sign ? 'active' : ''}`}
                onClick={() => handleTileSelect(sign)}
              >
                <SignIllustration sign={sign} size={64} />
                <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>{sign}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{hint}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {boardTab === 'write' && (
        <div style={{ marginBottom: 22 }}>
          <HandWritePad outputLang={voiceLang} />
        </div>
      )}

      {/* Two-Way Reply Section: Hearing Person -> Non-Literate Person */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 className="card-title">Two-Way Reply: Voice / Tap to Picture Sign</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              For the hearing person: speak or tap a quick answer so the person who cannot read
              sees the reply as a clear picture and hand sign.
            </p>
          </div>
          <button
            type="button"
            className={`btn ${listening ? 'btn-danger' : 'btn-primary'}`}
            onClick={toggleVoiceReplyListener}
          >
            {listening ? <MicOff size={17} /> : <Mic size={17} />}
            <span>{listening ? 'Stop Listening' : 'Speak Reply (Mic)'}</span>
          </button>
        </div>

        {micError && (
          <div className="alert alert-info" style={{ marginBottom: 12 }}>
            {micError}
          </div>
        )}

        {heardText && (
          <div style={{ marginBottom: 12, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Heard: <strong>&ldquo;{heardText}&rdquo;</strong>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {[
            'Yes',
            'No',
            'Stop',
            'Drink Water',
            'Eat Food',
            'Take Tea',
            'Medicine',
            'Hospital',
            'Home',
            'OK',
          ].map((quick) => (
            <button
              key={quick}
              type="button"
              className={`btn btn-sm ${replySigns.includes(quick) ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setReplySigns([quick])}
            >
              <span>{SIGN_TRANSLATIONS[quick]?.emoji}</span>
              <span>{quick}</span>
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 14,
          }}
        >
          {replySigns.map((rSign) => {
            const rInfo = SIGN_TRANSLATIONS[rSign];
            if (!rInfo) return null;
            return (
              <div
                key={rSign}
                style={{
                  padding: 18,
                  borderRadius: 18,
                  background: 'var(--bg-surface-alt)',
                  border: `2px solid ${rInfo.color}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <span style={{ fontSize: '3rem' }}>{rInfo.emoji}</span>
                <SignIllustration sign={rSign} size={76} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>{rSign}</div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {rInfo.en}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

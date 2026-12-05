import { useRef, useState } from 'react';
import { PenTool, Eraser, Check, Volume2, Sparkles } from 'lucide-react';
import { recognizeHandwrittenStroke } from '../services/handwritingRecognizer.js';
import { speakText } from '../services/speech.js';

export default function HandWritePad({ onCaptureChar, onSpeakMessage, outputLang = 'en' }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const strokePointsRef = useRef([]);

  const [prediction, setPrediction] = useState({ char: null, confidence: 0, candidates: [] });
  const [muteMessage, setMuteMessage] = useState('');

  function getPoint(e) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) / rect.width,
      y: (clientY - rect.top) / rect.height,
    };
  }

  function startDraw(e) {
    e.preventDefault();
    drawingRef.current = true;
    const pt = getPoint(e);
    strokePointsRef.current.push(pt);
    redraw();
  }

  function moveDraw(e) {
    if (!drawingRef.current) return;
    e.preventDefault();
    const pt = getPoint(e);
    strokePointsRef.current.push(pt);
    redraw();
  }

  function endDraw() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const result = recognizeHandwrittenStroke(strokePointsRef.current);
    setPrediction(result);
  }

  function redraw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pts = strokePointsRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle guide grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    if (pts.length < 2) return;
    ctx.strokeStyle = '#0d9488';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].x * canvas.width, pts[0].y * canvas.height);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x * canvas.width, pts[i].y * canvas.height);
    }
    ctx.stroke();
  }

  function clearPad() {
    strokePointsRef.current = [];
    setPrediction({ char: null, confidence: 0, candidates: [] });
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function acceptChar(ch) {
    if (!ch) return;
    setMuteMessage((prev) => prev + ch);
    onCaptureChar?.(ch);
    clearPad();
  }

  function handleSpeakMuteMessage() {
    if (!muteMessage.trim()) return;
    onSpeakMessage?.(muteMessage.trim());
    speakText(muteMessage.trim(), { lang: outputLang === 'all' ? 'en' : outputLang });
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <PenTool size={18} color="var(--accent)" />
          Hand-Write Capture &amp; Mute Person Quick-Speak
        </h2>
        <span className="badge badge-accent">Write by Hand -&gt; Text -&gt; Speech</span>
      </div>

      <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
        Draw any letter or number (<strong>A–Z, 0–9</strong>) with your finger or mouse to capture
        it into text, or write any sentence directly below to speak aloud for mute persons.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
          alignItems: 'start',
        }}
      >
        <div>
          <canvas
            ref={canvasRef}
            width={280}
            height={190}
            style={{
              width: '100%',
              height: 190,
              borderRadius: 14,
              border: '2px dashed var(--border-strong)',
              background: 'var(--bg-surface-alt)',
              touchAction: 'none',
              cursor: 'crosshair',
            }}
            onMouseDown={startDraw}
            onMouseMove={moveDraw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={moveDraw}
            onTouchEnd={endDraw}
          />

          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!prediction.char}
              onClick={() => acceptChar(prediction.char)}
            >
              <Check size={15} />
              <span>Add {prediction.char ? `"${prediction.char}"` : 'Letter'}</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={clearPad}>
              <Eraser size={15} />
              <span>Clear Pad</span>
            </button>
          </div>

          {prediction.candidates.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Quick pick:</span>
              {prediction.candidates.map((c) => (
                <button
                  key={c.char}
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ padding: '3px 9px', fontSize: '0.78rem' }}
                  onClick={() => acceptChar(c.char)}
                >
                  {c.char} ({Math.round(c.confidence * 100)}%)
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="form-group">
            <label className="form-label" htmlFor="mute-write-input">
              Write Message to Speak Aloud (For Mute Persons)
            </label>
            <textarea
              id="mute-write-input"
              className="textarea"
              rows={4}
              placeholder="Write or draw letters here... (e.g., Please call my brother / مجھے مدد چاہیے)"
              value={muteMessage}
              onChange={(e) => setMuteMessage(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!muteMessage.trim()}
              onClick={handleSpeakMuteMessage}
            >
              <Volume2 size={15} />
              <span>Speak Message Aloud</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!muteMessage.trim()}
              onClick={() => setMuteMessage('')}
            >
              <Sparkles size={15} />
              <span>Clear Text</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

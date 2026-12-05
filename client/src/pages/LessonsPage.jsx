import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Volume2,
  Camera,
  X,
  Award,
  Sparkles,
} from 'lucide-react';
import SignIllustration from '../components/SignIllustration.jsx';
import WebcamSignDetector from '../components/WebcamSignDetector.jsx';
import { apiRequest } from '../services/api.js';
import { speakText } from '../services/speech.js';
import { useAuth } from '../context/AuthContext.jsx';

const GUEST_PROGRESS_KEY = 'signbridge_guest_lessons';

export default function LessonsPage() {
  const { isAuthenticated, token } = useAuth();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [selectedLesson, setSelectedLesson] = useState(null);

  const [practiceSign, setPracticeSign] = useState(null);
  const [practiceConfidence, setPracticeConfidence] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const [practiceSuccess, setPracticeSuccess] = useState(false);

  const holdRef = useRef({ startedAt: 0, matched: false });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiRequest('/lessons', { token })
      .then((res) => {
        if (cancelled) return;
        let list = res.lessons || [];
        if (!isAuthenticated) {
          try {
            const localMap = JSON.parse(localStorage.getItem(GUEST_PROGRESS_KEY) || '{}');
            list = list.map((l) =>
              localMap[l.id] ? { ...l, progress: localMap[l.id] } : l
            );
          } catch {
            // ignore
          }
        }
        setLessons(list);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(lessons.map((l) => l.category)));
    return ['All', ...unique];
  }, [lessons]);

  const filtered = useMemo(() => {
    if (category === 'All') return lessons;
    return lessons.filter((l) => l.category === category);
  }, [lessons, category]);

  const completedCount = useMemo(
    () => lessons.filter((l) => l.progress?.completed).length,
    [lessons]
  );

  const recordCompletion = useCallback(
    async (lesson, confidence = 0.92) => {
      setPracticeSuccess(true);
      speakText(`Great job! ${lesson.spokenText}`, { rate: 1.0 });

      setLessons((prev) =>
        prev.map((item) =>
          item.id === lesson.id
            ? {
                ...item,
                progress: {
                  completed: true,
                  practiceCount: (item.progress?.practiceCount || 0) + 1,
                  bestConfidence: Math.max(item.progress?.bestConfidence || 0, confidence),
                },
              }
            : item
        )
      );

      if (isAuthenticated) {
        await apiRequest(`/lessons/${lesson.id}/practice`, {
          method: 'POST',
          body: { completed: true, confidence },
          token,
        }).catch(() => {});
      } else {
        try {
          const map = JSON.parse(localStorage.getItem(GUEST_PROGRESS_KEY) || '{}');
          const prev = map[lesson.id] || { practiceCount: 0, bestConfidence: 0 };
          map[lesson.id] = {
            completed: true,
            practiceCount: prev.practiceCount + 1,
            bestConfidence: Math.max(prev.bestConfidence, confidence),
          };
          localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(map));
        } catch {
          // ignore
        }
      }
    },
    [isAuthenticated, token]
  );

  const handlePracticePrediction = useCallback(
    ({ sign, confidence, handDetected }) => {
      setPracticeSign(sign);
      setPracticeConfidence(confidence || 0);

      if (!selectedLesson || holdRef.current.matched) return;

      const isTarget =
        handDetected &&
        sign &&
        sign.toLowerCase() === selectedLesson.targetSign.toLowerCase() &&
        confidence >= 0.72;

      if (!isTarget) {
        holdRef.current.startedAt = 0;
        setHoldProgress(0);
        return;
      }

      const now = performance.now();
      if (!holdRef.current.startedAt) {
        holdRef.current.startedAt = now;
        setHoldProgress(10);
        return;
      }

      const elapsed = now - holdRef.current.startedAt;
      const pct = Math.min(100, Math.round((elapsed / 750) * 100));
      setHoldProgress(pct);

      if (elapsed >= 750) {
        holdRef.current.matched = true;
        recordCompletion(selectedLesson, confidence);
      }
    },
    [selectedLesson, recordCompletion]
  );

  function openLesson(lesson) {
    holdRef.current = { startedAt: 0, matched: false };
    setPracticeSign(null);
    setPracticeConfidence(0);
    setHoldProgress(0);
    setPracticeSuccess(false);
    setSelectedLesson(lesson);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sign Language Learning Lessons</h1>
          <p className="page-subtitle">
            Learn daily life signs (drinking water, food, tea, washroom, medicine) with English,
            Urdu &amp; Sindhi meanings and live camera verification.
          </p>
        </div>

        <div className="card" style={{ padding: '12px 18px', minWidth: 240 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 700 }}>
            <span>Course Mastery</span>
            <span style={{ color: 'var(--accent)' }}>
              {completedCount} / {lessons.length} Completed
            </span>
          </div>
          <div
            style={{
              height: 8,
              borderRadius: 99,
              background: 'var(--bg-surface-alt)',
              marginTop: 8,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0}%`,
                height: '100%',
                background: 'linear-gradient(90deg, var(--accent), var(--accent-secondary))',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card empty-state">Loading sign language lessons...</div>
      ) : (
        <div className="lessons-grid">
          {filtered.map((lesson) => {
            const done = lesson.progress?.completed;
            return (
              <div key={lesson.id} className="card lesson-card">
                <div>
                  <div className="lesson-visual-box">
                    <SignIllustration sign={lesson.targetSign} size={96} />
                    {done && (
                      <span
                        className="badge badge-success"
                        style={{ position: 'absolute', top: 10, right: 10 }}
                      >
                        <CheckCircle2 size={13} /> Mastered
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                    <span className="badge">{lesson.category}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {lesson.difficulty}
                    </span>
                  </div>

                  <h2 style={{ margin: '10px 0 6px', fontSize: '1.16rem' }}>{lesson.title}</h2>
                  <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {lesson.summary}
                  </p>
                  {(lesson.urdu || lesson.sindhi) && (
                    <div
                      style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: 'var(--bg-surface-alt)',
                        fontSize: '0.84rem',
                        direction: 'rtl',
                        textAlign: 'right',
                      }}
                    >
                      {lesson.urdu && <div>اردو: {lesson.urdu}</div>}
                      {lesson.sindhi && <div style={{ color: 'var(--accent)' }}>سنڌي: {lesson.sindhi}</div>}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => openLesson(lesson)}
                  >
                    <Camera size={15} />
                    <span>{done ? 'Practice Again' : 'Learn & Practice'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => speakText(lesson.spokenText)}
                    title="Hear pronunciation"
                  >
                    <Volume2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedLesson && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={selectedLesson.title}>
          <div className="modal-card">
            <div className="card-header">
              <div>
                <span className="badge badge-accent">{selectedLesson.category}</span>
                <h2 style={{ margin: '8px 0 0', fontSize: '1.4rem' }}>
                  Practice: {selectedLesson.title}
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelectedLesson(null)}
                aria-label="Close lesson"
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 20,
                alignItems: 'start',
              }}
            >
              <div>
                <div className="lesson-visual-box" style={{ height: 150, marginBottom: 14 }}>
                  <SignIllustration sign={selectedLesson.targetSign} size={126} />
                </div>

                {(selectedLesson.urdu || selectedLesson.sindhi) && (
                  <div className="multilingual-grid">
                    {selectedLesson.urdu && (
                      <div className="lang-output-card">
                        <div style={{ flex: 1 }}>
                          <div className="lang-output-label" style={{ textAlign: 'right' }}>
                            Urdu (اردو)
                          </div>
                          <div className="rtl-text">{selectedLesson.urdu}</div>
                        </div>
                      </div>
                    )}
                    {selectedLesson.sindhi && (
                      <div className="lang-output-card">
                        <div style={{ flex: 1 }}>
                          <div className="lang-output-label" style={{ textAlign: 'right' }}>
                            Sindhi (سنڌي)
                          </div>
                          <div className="rtl-text">{selectedLesson.sindhi}</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <h3 style={{ margin: '0 0 8px', fontSize: '1rem' }}>How to Sign It</h3>
                <ol style={{ margin: '0 0 12px', paddingLeft: 20, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {selectedLesson.steps.map((step, idx) => (
                    <li key={idx} style={{ marginBottom: 6 }}>
                      {step}
                    </li>
                  ))}
                </ol>

                <div className="alert alert-info" style={{ marginBottom: 12 }}>
                  <BookOpen size={17} />
                  <span>
                    <strong>Tip:</strong> {selectedLesson.tip}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => speakText(selectedLesson.spokenText)}
                  >
                    <Volume2 size={15} />
                    <span>Hear Sign (&ldquo;{selectedLesson.spokenText}&rdquo;)</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => recordCompletion(selectedLesson, 0.9)}
                  >
                    <Sparkles size={15} />
                    <span>Mark Completed</span>
                  </button>
                </div>
              </div>

              <div>
                <WebcamSignDetector
                  mode={selectedLesson.mode}
                  compact
                  holdProgress={holdProgress}
                  liveSign={practiceSign}
                  liveConfidence={practiceConfidence}
                  onPrediction={handlePracticePrediction}
                />

                <div style={{ marginTop: 12 }}>
                  {practiceSuccess ? (
                    <div className="alert alert-success">
                      <Award size={19} />
                      <span>
                        Awesome! You accurately signed <strong>{selectedLesson.targetSign}</strong>.
                        Lesson marked as mastered!
                      </span>
                    </div>
                  ) : (
                    <div className="alert alert-info">
                      <span>
                        Show{' '}
                        <strong>{selectedLesson.targetSign}</strong>{' '}
                        {selectedLesson.mode === 'body' ? 'body pose ' : ''}
                        to your webcam and hold steady for 1 second to pass!
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

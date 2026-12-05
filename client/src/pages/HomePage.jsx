import { Link } from 'react-router-dom';
import {
  Video,
  Volume2,
  BookOpen,
  History,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import SignIllustration from '../components/SignIllustration.jsx';

export default function HomePage() {
  const sampleSigns = ['Drink Water', 'Eat Food', 'Take Tea', 'Thank You', 'Washroom', 'Help'];

  return (
    <div>
      <section className="hero-grid">
        <div className="hero-panel">
          <span className="badge badge-accent">
            <Sparkles size={14} />
            Saylani Welfare International Trust · Modern Website Development
          </span>
          <h1 className="hero-title">
            Bridge Every Conversation with{' '}
            <span className="hero-highlight">AI Sign Language Translation</span>
          </h1>
          <p className="hero-desc">
            Real-time hand gesture recognition powered by Computer Vision &amp; 21-point MediaPipe
            landmarks. Convert sign language into readable text and natural spoken voice — plus
            practice interactive lessons and save your translation history.
          </p>

          <div className="hero-cta">
            <Link to="/translator" className="btn btn-primary btn-lg">
              <Video size={19} />
              <span>Open Live Translator</span>
              <ArrowRight size={17} />
            </Link>
            <Link to="/easy" className="btn btn-secondary btn-lg">
              <Sparkles size={19} />
              <span>Easy Visual Board (No Reading)</span>
            </Link>
            <Link to="/lessons" className="btn btn-outline btn-lg">
              <BookOpen size={19} />
              <span>Lessons</span>
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span className="badge" style={{ background: 'rgba(20,184,166,0.2)', color: '#5eead4', borderColor: 'transparent' }}>
              <Cpu size={14} /> 21-Landmark Hand Tracking
            </span>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Project by Farhan Ali</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 12,
              marginBottom: 18,
            }}
          >
            {sampleSigns.map((sign) => (
              <div
                key={sign}
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 14,
                  padding: '10px 8px',
                  textAlign: 'center',
                }}
              >
                <SignIllustration sign={sign} size={66} />
                <div style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 4 }}>{sign}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              background: 'rgba(15, 23, 42, 0.65)',
              borderRadius: 14,
              padding: '12px 14px',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>REAL-TIME VOICE OUTPUT</div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                &ldquo;Hello, I love you!&rdquo;
              </div>
            </div>
            <span className="badge badge-success">
              <Volume2 size={14} /> Speech Ready
            </span>
          </div>
        </div>
      </section>

      <section className="feature-grid">
        <div className="card feature-card">
          <div className="feature-icon">
            <Video size={22} />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Hand, Body &amp; Face Recognition</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Full Body Tracking (33 keypoints), Face Expression AI (478 landmarks), and 21-point
            Hand Sign + Air-Writing recognition in real time.
          </p>
        </div>

        <div className="card feature-card">
          <div className="feature-icon">
            <Volume2 size={22} />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>English, Urdu &amp; Sindhi Voice</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Translates daily signs into English, Urdu (اردو), and Sindhi (سنڌي), plus a
            Write-to-Speech pad for mute users and a Picture Board requiring zero reading.
          </p>
        </div>

        <div className="card feature-card">
          <div className="feature-icon">
            <BookOpen size={22} />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>A–Z &amp; Daily Needs Learning</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Complete ASL A to Z curriculum plus daily life signs (water, food, tea, washroom,
            medicine, hospital, home) verified live by your webcam.
          </p>
        </div>

        <div className="card feature-card">
          <div className="feature-icon">
            <History size={22} />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Saved Translation History</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Search, replay audio, favorite, and manage past sign-to-text translations synced to your
            account database.
          </p>
        </div>

        <div className="card feature-card">
          <div className="feature-icon">
            <ShieldCheck size={22} />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>User Accounts &amp; Progress</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Secure JWT + bcrypt registration and login to persist your lesson completion, voice
            preferences, and saved phrases.
          </p>
        </div>

        <div className="card feature-card">
          <div className="feature-icon">
            <Sparkles size={22} />
          </div>
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Built-In Hand Simulator</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            No webcam connected? Test and demonstrate every sign pose using the Virtual 21-Landmark
            Hand Simulator right inside the Translator.
          </p>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <h2 className="card-title">Technology Architecture</h2>
          <span className="badge badge-blue">Full-Stack MERN + AI Computer Vision</span>
        </div>
        <div className="stack-strip">
          <div className="stack-pill">
            <span>Frontend</span>
            <span className="badge">React.js + CSS</span>
          </div>
          <div className="stack-pill">
            <span>Backend API</span>
            <span className="badge">Node.js + Express</span>
          </div>
          <div className="stack-pill">
            <span>Database</span>
            <span className="badge">MongoDB (Mongoose)</span>
          </div>
          <div className="stack-pill">
            <span>Browser AI</span>
            <span className="badge">MediaPipe WASM</span>
          </div>
          <div className="stack-pill">
            <span>Python AI Service</span>
            <span className="badge">OpenCV + MediaPipe</span>
          </div>
          <div className="stack-pill">
            <span>Voice Output</span>
            <span className="badge">Web Speech TTS</span>
          </div>
        </div>
      </section>
    </div>
  );
}

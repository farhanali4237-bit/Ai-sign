import { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Plus,
  Trash2,
  Video,
  Languages,
  CheckCircle2,
  Upload,
  Tag,
} from 'lucide-react';
import { apiRequest } from '../services/api.js';
import { SIGN_TRANSLATIONS, registerCustomVocabulary } from '../services/translationsDict.js';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('vocabulary'); // 'vocabulary' | 'videos' | 'languages'
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Vocabulary state
  const [customSigns, setCustomSigns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filterCat, setFilterCat] = useState('All');
  const [signForm, setSignForm] = useState({
    name: '',
    category: 'Greetings',
    customCategory: '',
    signLanguage: 'PSL',
    bodyRegion: 'holistic',
    en: '',
    ur: '',
    sd: '',
    emoji: '🤟',
    hint: '',
    keywords: '',
  });

  // Training Videos state
  const [videos, setVideos] = useState([]);
  const [videoForm, setVideoForm] = useState({
    signName: '',
    category: 'Common conversations',
    signLanguage: 'PSL',
    handedness: 'both',
    notes: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Language Config state
  const [langConfig, setLangConfig] = useState({
    defaultSignLanguage: 'PSL',
    signLanguages: [
      { code: 'PSL', name: 'Pakistan Sign Language (PSL)', enabled: true },
      { code: 'ASL', name: 'American Sign Language (ASL)', enabled: true },
      { code: 'BSL', name: 'British Sign Language (BSL)', enabled: true },
    ],
    spokenLanguages: [
      { code: 'en', name: 'English', nativeName: 'English', enabled: true },
      { code: 'ur', name: 'Urdu', nativeName: 'اردو', enabled: true },
      { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', enabled: true },
    ],
  });

  const loadAll = useCallback(async () => {
    try {
      const [vocabRes, vidRes, langRes] = await Promise.all([
        apiRequest('/admin/vocabulary'),
        apiRequest('/admin/training-videos'),
        apiRequest('/admin/languages'),
      ]);
      const items = vocabRes.items || [];
      setCustomSigns(items);
      setCategories(vocabRes.categories || []);
      registerCustomVocabulary(items);
      setVideos(vidRes.items || []);
      if (langRes.config) setLangConfig(langRes.config);
    } catch (err) {
      setErrorMsg(err.message || 'Could not load admin data.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function notify(msg) {
    setErrorMsg('');
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  }

  async function handleAddSign(e) {
    e.preventDefault();
    setErrorMsg('');
    const finalCategory = signForm.customCategory.trim() || signForm.category;
    try {
      const res = await apiRequest('/admin/vocabulary', {
        method: 'POST',
        body: {
          ...signForm,
          category: finalCategory,
        },
      });
      const updated = [res.item, ...customSigns];
      setCustomSigns(updated);
      registerCustomVocabulary(updated);
      if (!categories.includes(finalCategory)) {
        setCategories((prev) => [...prev, finalCategory]);
      }
      setSignForm({
        name: '',
        category: finalCategory,
        customCategory: '',
        signLanguage: 'PSL',
        bodyRegion: 'holistic',
        en: '',
        ur: '',
        sd: '',
        emoji: '🤟',
        hint: '',
        keywords: '',
      });
      notify(`Added sign "${res.item.name}" (${res.item.signLanguage}) to database.`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to add sign.');
    }
  }

  async function handleDeleteSign(id) {
    try {
      await apiRequest(`/admin/vocabulary/${id}`, { method: 'DELETE' });
      setCustomSigns((prev) => prev.filter((s) => s.id !== id));
      notify('Custom sign deleted.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete sign.');
    }
  }

  async function handleUploadVideo(e) {
    e.preventDefault();
    setErrorMsg('');
    if (!videoForm.signName.trim()) {
      setErrorMsg('Please provide a sign label for the training video.');
      return;
    }

    setUploading(true);
    try {
      let videoBase64 = '';
      let fileName = `${videoForm.signName.toLowerCase().replace(/\s+/g, '-')}.webm`;
      let mimeType = 'video/webm';

      if (selectedFile) {
        if (selectedFile.size > 16 * 1024 * 1024) {
          throw new Error('Please choose a training video under 16 MB.');
        }
        fileName = selectedFile.name;
        mimeType = selectedFile.type || 'video/mp4';
        videoBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Failed to read selected video file.'));
          reader.readAsDataURL(selectedFile);
        });
      }

      const res = await apiRequest('/admin/training-videos', {
        method: 'POST',
        body: {
          ...videoForm,
          fileName,
          mimeType,
          videoBase64,
        },
      });
      setVideos((prev) => [res.item, ...prev]);
      setVideoForm({
        signName: '',
        category: 'Common conversations',
        signLanguage: 'PSL',
        handedness: 'both',
        notes: '',
      });
      setSelectedFile(null);
      notify(`Uploaded labeled training video for "${res.item.signName}".`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to upload training video.');
    } finally {
      setUploading(false);
    }
  }

  async function handleToggleVideoStatus(video) {
    const nextStatus = video.status === 'verified' ? 'labeled' : 'verified';
    try {
      const res = await apiRequest(`/admin/training-videos/${video.id}`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setVideos((prev) => prev.map((v) => (v.id === video.id ? res.item : v)));
      notify(`Marked "${video.signName}" clip as ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update status.');
    }
  }

  async function handleDeleteVideo(id) {
    try {
      await apiRequest(`/admin/training-videos/${id}`, { method: 'DELETE' });
      setVideos((prev) => prev.filter((v) => v.id !== id));
      notify('Training video removed.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete video.');
    }
  }

  async function handleSaveLanguages() {
    try {
      const res = await apiRequest('/admin/languages', {
        method: 'PUT',
        body: langConfig,
      });
      setLangConfig(res.config);
      notify('Language and Sign Standard settings saved.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save language settings.');
    }
  }

  const builtInCount = Object.keys(SIGN_TRANSLATIONS).length;
  const filteredCustom =
    filterCat === 'All' ? customSigns : customSigns.filter((s) => s.category === filterCat);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">SignSense Admin &amp; Dataset Manager</h1>
          <p className="page-subtitle">
            Manage Pakistan Sign Language (PSL) &amp; global sign vocabulary, add categories, upload
            labeled training videos, and configure supported languages.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-accent">{builtInCount} Total Active Signs</span>
          <span className="badge badge-blue">{videos.length} Training Videos</span>
        </div>
      </div>

      {statusMsg && <div className="alert alert-success" style={{ marginBottom: 16 }}>{statusMsg}</div>}
      {errorMsg && <div className="alert alert-error" style={{ marginBottom: 16 }}>{errorMsg}</div>}

      <div className="mode-tabs" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`mode-tab ${activeTab === 'vocabulary' ? 'active' : ''}`}
          onClick={() => setActiveTab('vocabulary')}
        >
          <Database size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Sign Vocabulary &amp; Categories
        </button>
        <button
          type="button"
          className={`mode-tab ${activeTab === 'videos' ? 'active' : ''}`}
          onClick={() => setActiveTab('videos')}
        >
          <Video size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Labeled Training Videos
        </button>
        <button
          type="button"
          className={`mode-tab ${activeTab === 'languages' ? 'active' : ''}`}
          onClick={() => setActiveTab('languages')}
        >
          <Languages size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Supported Languages
        </button>
      </div>

      {activeTab === 'vocabulary' && (
        <div className="translator-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Plus size={18} color="var(--accent)" />
                Add New Sign &amp; Category
              </h2>
            </div>

            <form onSubmit={handleAddSign}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="sign-name">Sign Name *</label>
                  <input
                    id="sign-name"
                    className="input"
                    required
                    placeholder="e.g. Salam / Mosque"
                    value={signForm.name}
                    onChange={(e) => setSignForm({ ...signForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="sign-lang">Sign Language</label>
                  <select
                    id="sign-lang"
                    className="select"
                    value={signForm.signLanguage}
                    onChange={(e) => setSignForm({ ...signForm, signLanguage: e.target.value })}
                  >
                    <option value="PSL">PSL (Pakistan Sign Language)</option>
                    <option value="ASL">ASL (American Sign Language)</option>
                    <option value="BSL">BSL (British Sign Language)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="sign-cat">Category</label>
                  <select
                    id="sign-cat"
                    className="select"
                    value={signForm.category}
                    onChange={(e) => setSignForm({ ...signForm, category: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="custom-cat">Or New Category</label>
                  <input
                    id="custom-cat"
                    className="input"
                    placeholder="Optional new category"
                    value={signForm.customCategory}
                    onChange={(e) => setSignForm({ ...signForm, customCategory: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="sign-region">Body Region</label>
                  <select
                    id="sign-region"
                    className="select"
                    value={signForm.bodyRegion}
                    onChange={(e) => setSignForm({ ...signForm, bodyRegion: e.target.value })}
                  >
                    <option value="holistic">Holistic (Full Body)</option>
                    <option value="hand">Single Hand</option>
                    <option value="two-hand">Two Hands</option>
                    <option value="head">Head &amp; Face</option>
                    <option value="body">Arms, Chest &amp; Torso</option>
                    <option value="leg-foot">Legs, Knees &amp; Feet</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="sign-emoji">Emoji</label>
                  <input
                    id="sign-emoji"
                    className="input"
                    value={signForm.emoji}
                    onChange={(e) => setSignForm({ ...signForm, emoji: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="sign-en">English Translation *</label>
                <input
                  id="sign-en"
                  className="input"
                  required
                  placeholder="English meaning..."
                  value={signForm.en}
                  onChange={(e) => setSignForm({ ...signForm, en: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="sign-ur">Urdu (اردو)</label>
                  <input
                    id="sign-ur"
                    className="input"
                    dir="rtl"
                    placeholder="اردو ترجمہ"
                    value={signForm.ur}
                    onChange={(e) => setSignForm({ ...signForm, ur: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="sign-sd">Sindhi (سنڌي)</label>
                  <input
                    id="sign-sd"
                    className="input"
                    dir="rtl"
                    placeholder="سنڌي ترجمو"
                    value={signForm.sd}
                    onChange={(e) => setSignForm({ ...signForm, sd: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="sign-hint">How to Perform (Gesture Hint)</label>
                <input
                  id="sign-hint"
                  className="input"
                  placeholder="Describe hand, body, face, or foot movement..."
                  value={signForm.hint}
                  onChange={(e) => setSignForm({ ...signForm, hint: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary">
                <Plus size={16} />
                <span>Save Sign to Database</span>
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Tag size={18} color="var(--accent)" />
                Custom Vocabulary ({filteredCustom.length})
              </h2>
              <select
                className="select"
                style={{ width: 'auto', padding: '5px 10px' }}
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {filteredCustom.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                No custom signs added yet. Use the form on the left to add new PSL/ASL/BSL signs!
              </div>
            ) : (
              <div className="history-list">
                {filteredCustom.map((item) => (
                  <div key={item.id} className="history-item">
                    <div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span className="badge badge-accent">{item.signLanguage}</span>
                        <span className="badge badge-blue">{item.category}</span>
                        <span className="badge">{item.bodyRegion}</span>
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                        {item.emoji} {item.name} — {item.en}
                      </div>
                      <div className="rtl-text" style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        {item.ur} · {item.sd}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleDeleteSign(item.id)}
                      title="Delete custom sign"
                    >
                      <Trash2 size={16} color="var(--danger)" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'videos' && (
        <div className="translator-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Upload size={18} color="var(--accent)" />
                Upload Labeled Training Video
              </h2>
            </div>

            <form onSubmit={handleUploadVideo}>
              <div className="form-group">
                <label className="form-label" htmlFor="vid-sign">Sign Label *</label>
                <input
                  id="vid-sign"
                  className="input"
                  required
                  placeholder="e.g. Wave Hello, Drink Water, Assalam o Alaikum"
                  value={videoForm.signName}
                  onChange={(e) => setVideoForm({ ...videoForm, signName: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="vid-lang">Sign Language</label>
                  <select
                    id="vid-lang"
                    className="select"
                    value={videoForm.signLanguage}
                    onChange={(e) => setVideoForm({ ...videoForm, signLanguage: e.target.value })}
                  >
                    <option value="PSL">PSL</option>
                    <option value="ASL">ASL</option>
                    <option value="BSL">BSL</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="vid-hand">Performer Handedness</label>
                  <select
                    id="vid-hand"
                    className="select"
                    value={videoForm.handedness}
                    onChange={(e) => setVideoForm({ ...videoForm, handedness: e.target.value })}
                  >
                    <option value="both">Both Hands / Full Body</option>
                    <option value="right">Right-Handed</option>
                    <option value="left">Left-Handed</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="vid-cat">Category</label>
                <select
                  id="vid-cat"
                  className="select"
                  value={videoForm.category}
                  onChange={(e) => setVideoForm({ ...videoForm, category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="vid-file">Video File (.mp4, .webm, max 16MB)</label>
                <input
                  id="vid-file"
                  type="file"
                  accept="video/*"
                  className="input"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="vid-notes">Annotation Notes</label>
                <textarea
                  id="vid-notes"
                  className="textarea"
                  rows={2}
                  placeholder="Describe signer posture, facial expression, or lighting..."
                  value={videoForm.notes}
                  onChange={(e) => setVideoForm({ ...videoForm, notes: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={uploading}>
                <Upload size={16} />
                <span>{uploading ? 'Uploading...' : 'Save Training Video'}</span>
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Video size={18} color="var(--accent)" />
                Labeled Dataset Clips ({videos.length})
              </h2>
            </div>

            {videos.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 12px' }}>
                No training videos uploaded yet. Upload a labeled MP4/WebM sign clip on the left.
              </div>
            ) : (
              <div className="history-list">
                {videos.map((v) => (
                  <div key={v.id} className="history-item" style={{ alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span className="badge badge-accent">{v.signLanguage}</span>
                        <span className="badge badge-blue">{v.category}</span>
                        <span className={`badge ${v.status === 'verified' ? 'badge-success' : ''}`}>
                          {v.status}
                        </span>
                      </div>
                      <div style={{ fontWeight: 800 }}>{v.signName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        File: {v.fileName} · Handedness: {v.handedness}
                        {v.fileSize ? ` · ${(v.fileSize / 1024).toFixed(1)} KB` : ''}
                      </div>
                      {v.notes && <div style={{ fontSize: '0.82rem', marginTop: 4 }}>{v.notes}</div>}
                      {v.videoUrl && (
                        <video
                          src={v.videoUrl}
                          controls
                          style={{ width: '100%', maxWidth: 280, borderRadius: 10, marginTop: 8 }}
                        />
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleVideoStatus(v)}
                      >
                        <CheckCircle2 size={14} />
                        <span>{v.status === 'verified' ? 'Verified' : 'Verify'}</span>
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => handleDeleteVideo(v.id)}
                        title="Delete video"
                      >
                        <Trash2 size={16} color="var(--danger)" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'languages' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Languages size={18} color="var(--accent)" />
              Manage Supported Sign &amp; Spoken Languages
            </h2>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveLanguages}>
              Save Language Settings
            </button>
          </div>

          <div className="form-group" style={{ maxWidth: 360 }}>
            <label className="form-label" htmlFor="default-sl">Primary Sign Language Standard</label>
            <select
              id="default-sl"
              className="select"
              value={langConfig.defaultSignLanguage}
              onChange={(e) =>
                setLangConfig({ ...langConfig, defaultSignLanguage: e.target.value })
              }
            >
              <option value="PSL">Pakistan Sign Language (PSL) — Primary</option>
              <option value="ASL">American Sign Language (ASL)</option>
              <option value="BSL">British Sign Language (BSL)</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', marginBottom: 8 }}>Sign Language Standards</h3>
              {langConfig.signLanguages?.map((sl, idx) => (
                <label
                  key={sl.code}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg-surface-alt)',
                    marginBottom: 8,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={sl.enabled}
                    onChange={(e) => {
                      const next = [...langConfig.signLanguages];
                      next[idx] = { ...sl, enabled: e.target.checked };
                      setLangConfig({ ...langConfig, signLanguages: next });
                    }}
                  />
                  <span>
                    <strong>{sl.code}</strong> — {sl.name}
                  </span>
                </label>
              ))}
            </div>

            <div>
              <h3 style={{ fontSize: '0.95rem', marginBottom: 8 }}>Spoken &amp; Text Output Languages</h3>
              {langConfig.spokenLanguages?.map((sp, idx) => (
                <label
                  key={sp.code}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg-surface-alt)',
                    marginBottom: 8,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={sp.enabled}
                    onChange={(e) => {
                      const next = [...langConfig.spokenLanguages];
                      next[idx] = { ...sp, enabled: e.target.checked };
                      setLangConfig({ ...langConfig, spokenLanguages: next });
                    }}
                  />
                  <span>
                    <strong>{sp.name}</strong> ({sp.nativeName})
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

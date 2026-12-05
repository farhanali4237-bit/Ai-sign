export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getAvailableVoices() {
  if (!isSpeechSupported()) return [];
  return window.speechSynthesis.getVoices() || [];
}

function findBestVoice(voices, voiceURI, lang) {
  if (voiceURI && lang === 'en') {
    const exact = voices.find((v) => v.voiceURI === voiceURI || v.name === voiceURI);
    if (exact) return exact;
  }

  if (lang === 'ur') {
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('ur')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      null
    );
  }

  if (lang === 'sd') {
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('sd')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ur')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      null
    );
  }

  if (voiceURI) {
    const matched = voices.find((v) => v.voiceURI === voiceURI || v.name === voiceURI);
    if (matched) return matched;
  }

  return voices.find((v) => v.lang.toLowerCase().startsWith('en')) || null;
}

export function speakText(
  text,
  { voiceURI = '', lang = 'en', fallbackRomanText = '', rate = 1.0, pitch = 1.0, onStart, onEnd } = {}
) {
  if (!isSpeechSupported() || !text || !String(text).trim()) {
    onEnd?.();
    return false;
  }

  window.speechSynthesis.cancel();
  const voices = getAvailableVoices();
  const matchedVoice = findBestVoice(voices, voiceURI, lang);

  // If speaking Urdu/Sindhi and OS has no Urdu/Sindhi/Hindi voice, use Romanized speech fallback so TTS remains audible
  const hasIndicVoice = Boolean(
    matchedVoice && /^(ur|sd|hi)/i.test(matchedVoice.lang || '')
  );
  const spokenContent =
    (lang === 'ur' || lang === 'sd') && !hasIndicVoice && fallbackRomanText
      ? fallbackRomanText
      : String(text).trim();

  const utterance = new SpeechSynthesisUtterance(spokenContent);
  utterance.rate = Math.min(2, Math.max(0.5, Number(rate) || 1));
  utterance.pitch = Math.min(2, Math.max(0.5, Number(pitch) || 1));

  if (lang === 'ur') utterance.lang = hasIndicVoice ? matchedVoice.lang : 'en-US';
  else if (lang === 'sd') utterance.lang = hasIndicVoice ? matchedVoice.lang : 'en-US';
  else utterance.lang = matchedVoice?.lang || 'en-US';

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

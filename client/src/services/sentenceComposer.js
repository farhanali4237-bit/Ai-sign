import { SIGN_TRANSLATIONS } from './translationsDict.js';

/**
 * Composes complete, natural sentences in English, Urdu, and Sindhi
 * from recognized sign tokens plus non-manual grammatical signals
 * (raised eyebrows -> Question ?, head shake/frown -> Negation, urgency -> !).
 */
export function composeMultilingualSentence(
  tokens = [],
  { grammarSignal = 'Statement', fallbackText = '' } = {}
) {
  if (!tokens || tokens.length === 0) {
    return {
      en: fallbackText || '',
      ur: fallbackText || '',
      sd: fallbackText || '',
      grammarApplied: grammarSignal,
    };
  }

  const allSingleChars = tokens.every((t) => t.length === 1);
  if (allSingleChars) {
    const spelled = tokens.join('');
    const suffix = grammarSignal.includes('Question')
      ? '?'
      : grammarSignal.includes('Urgent')
      ? '!'
      : '';
    return {
      en: `${spelled}${suffix}`,
      ur: `${spelled}${suffix}`,
      sd: `${spelled}${suffix}`,
      grammarApplied: grammarSignal,
    };
  }

  const enParts = [];
  const urParts = [];
  const sdParts = [];

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    // Combine consecutive single characters into words inside mixed sentences
    if (tok.length === 1) {
      let word = tok;
      while (i + 1 < tokens.length && tokens[i + 1].length === 1) {
        i += 1;
        word += tokens[i];
      }
      enParts.push(word);
      urParts.push(word);
      sdParts.push(word);
      continue;
    }

    const entry = SIGN_TRANSLATIONS[tok];
    if (entry) {
      enParts.push(entry.en);
      urParts.push(entry.ur.split('/')[0].trim());
      sdParts.push(entry.sd.split('/')[0].trim());
    } else {
      enParts.push(tok);
      urParts.push(tok);
      sdParts.push(tok);
    }
  }

  let en = enParts.join('. ');
  let ur = urParts.join('۔ ');
  let sd = sdParts.join('. ');

  if (grammarSignal === 'Question (?)' || grammarSignal === 'Wh-Question (?)') {
    if (!en.endsWith('?')) {
      en = en.startsWith('I want to ')
        ? `Do you want to ${en.slice(10)}?`
        : en.startsWith('I ')
        ? `${en}?`
        : `${en}?`;
    }
    if (!ur.endsWith('؟')) ur = `کیا ${ur}؟`;
    if (!sd.endsWith('؟')) sd = `ڇا ${sd}؟`;
  } else if (grammarSignal === 'Negation (Not)') {
    if (!/\b(no|not|cannot)\b/i.test(en)) {
      en = `Not: ${en}`;
    }
    if (!ur.includes('نہیں')) ur = `${ur} (نہیں)`;
    if (!sd.includes('نه')) sd = `${sd} (نه)`;
  } else if (grammarSignal === 'Urgent (!)') {
    en = `${en}!`;
    ur = `${ur}!`;
    sd = `${sd}!`;
  }

  return { en, ur, sd, grammarApplied: grammarSignal };
}

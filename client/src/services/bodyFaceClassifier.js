export const POSE_CONNECTIONS = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [24, 26], [26, 28],
  [27, 29], [29, 31], [27, 31],
  [28, 30], [30, 32], [28, 32],
];

export const BODY_GESTURE_MEANINGS = {
  'Both Hands Raised': {
    en: 'Please listen! Urgent help needed',
    ur: 'براہِ کرم سنیں! فوری مدد چاہیے',
    sd: 'مهرباني ڪري ٻڌو! فوري مدد گهرجي',
    urSpeak: 'Barah e karam sunain, fori madad chahiye',
    sdSpeak: 'Meharbani kare budho, fori madad ghurjay',
    emoji: '🙌',
    color: '#e11d48',
    category: 'Emergency & Attention',
    hint: 'Raise both arms straight up above your head',
    keywords: ['urgent', 'surrender', 'both hands', 'listen', 'help me'],
  },
  'Hands on Head': {
    en: 'Headache / Stress / Oh no!',
    ur: 'سر درد / پریشانی / اوہ نہیں!',
    sd: 'مٿي جو سور / پريشاني / او نه!',
    urSpeak: 'Sar dard hai, pareshani hai',
    sdSpeak: 'Mathay jo soor aahay, pareshani aahay',
    emoji: '🤯',
    color: '#dc2626',
    category: 'Health & Pain',
    hint: 'Place both hands on the top or sides of your head',
    keywords: ['headache', 'head pain', 'migraine', 'stress', 'sar dard'],
  },
  'One Hand on Head': {
    en: 'Head pain / Fever / Thinking',
    ur: 'سر میں تکلیف / بخار / سوچ رہا ہوں',
    sd: 'مٿي ۾ تڪليف / بخار / سوچي رهيو آهيان',
    urSpeak: 'Sar mein takleef ya bukhar hai',
    sdSpeak: 'Mathay mein takleef ya bukhar aahay',
    emoji: '🤕',
    color: '#ea580c',
    category: 'Health & Pain',
    hint: 'Touch your forehead or side of head with one hand',
    keywords: ['forehead', 'dizzy', 'head', 'fever', 'thinking'],
  },
  'Hands on Ears': {
    en: 'Too loud / Cannot hear / Ear pain',
    ur: 'بہت شور ہے / سنائی نہیں دے رہا / کان میں درد',
    sd: 'تمام گهڻو شور آهي / ٻڌڻ ۾ نٿو اچي / ڪن جو سور',
    urSpeak: 'Bohat shor hai, sunai nahin de raha',
    sdSpeak: 'Tamaam ghano shor aahay, budhan mein natho achay',
    emoji: '🙉',
    color: '#7c3aed',
    category: 'Senses & Health',
    hint: 'Cover both ears with your hands',
    keywords: ['ear', 'ears', 'loud', 'noise', 'deaf', 'hear', 'kaan'],
  },
  'Hands Covering Eyes': {
    en: 'Cannot see / Too bright / Shy',
    ur: 'نظر نہیں آ رہا / تیز روشنی / شرم',
    sd: 'نظر نٿو اچي / تيز روشني / شرم',
    urSpeak: 'Nazar nahin aa raha',
    sdSpeak: 'Nazar natho achay',
    emoji: '🙈',
    color: '#4f46e5',
    category: 'Senses & Health',
    hint: 'Raise both hands in front of your eyes',
    keywords: ['eyes', 'blind', 'bright', 'light', 'see', 'ankh'],
  },
  'Hand Near Mouth': {
    en: 'Hungry / Eat / Drink / Speak',
    ur: 'بھوک لگی ہے / کھانا / پینا / بولنا',
    sd: 'بک لڳي آهي / کاڌو / پيئڻ / ڳالهائڻ',
    urSpeak: 'Bhook lagi hai, khana ya pani',
    sdSpeak: 'Bhuk lagi aahay, khaadho ya paani',
    emoji: '🍽️',
    color: '#ea580c',
    category: 'Daily Needs',
    hint: 'Bring one hand near your mouth or lips',
    keywords: ['mouth', 'eat', 'hungry', 'thirsty', 'speak', 'teeth'],
  },
  'Hand on Neck / Throat': {
    en: 'Throat pain / Thirsty / Choking',
    ur: 'گلے میں درد / پیاس / سانس میں تکلیف',
    sd: 'ڳلي ۾ سور / اڃ / ساهه ۾ تڪليف',
    urSpeak: 'Galay mein dard ya pyaas hai',
    sdSpeak: 'Galay mein soor ya unj aahay',
    emoji: '😷',
    color: '#dc2626',
    category: 'Health & Pain',
    hint: 'Place one hand on your throat or neck',
    keywords: ['throat', 'neck', 'cough', 'choking', 'thirsty', 'gala'],
  },
  'Namaste / Prayer Hands': {
    en: 'Please / Respect / Salam / Dua',
    ur: 'براہِ کرم / احترام / سلام / دعا',
    sd: 'مهرباني / احترام / سلام / دعا',
    urSpeak: 'Barah e karam, salam aur dua',
    sdSpeak: 'Meharbani, salam ain dua',
    emoji: '🙏',
    color: '#059669',
    category: 'Polite & Respect',
    hint: 'Press both palms together in front of your chest',
    keywords: ['please', 'namaste', 'pray', 'dua', 'beg', 'respect', 'salam'],
  },
  'Crossed Arms (Stop)': {
    en: 'Stop / No / Do not do that',
    ur: 'رک جائیں / نہیں / ایسا نہ کریں',
    sd: 'بيهجو / نه / ائين نه ڪريو',
    urSpeak: 'Ruk jayain, nahin, aisa na karain',
    sdSpeak: 'Beehjo, na, een na kayo',
    emoji: '🙅',
    color: '#dc2626',
    category: 'Emergency & Attention',
    hint: 'Cross both forearms in an X shape across your chest',
    keywords: ['stop', 'refuse', 'cancel', 'wrong', 'crossed', 'block'],
  },
  'Hand on Heart': {
    en: 'From my heart / Chest pain / Sincere',
    ur: 'دل سے / سینے میں درد / خلوص',
    sd: 'دل سان / سيني ۾ سور / خلوص',
    urSpeak: 'Dil se, ya seenay mein dard',
    sdSpeak: 'Dil saan, ya seenay mein soor',
    emoji: '❤️',
    color: '#db2777',
    category: 'Health & Pain',
    hint: 'Place one hand over your chest / heart',
    keywords: ['heart', 'chest', 'chest pain', 'love', 'sincere', 'dil'],
  },
  'Chest / Respect': {
    en: 'Thank you from the heart / Respect',
    ur: 'دل سے شکریہ / احترام',
    sd: 'دل سان مهرباني / احترام',
    urSpeak: 'Dil se shukriya, ehtiraam',
    sdSpeak: 'Dil saan meharbani, ehtiraam',
    emoji: '🤲',
    color: '#0d9488',
    category: 'Polite & Respect',
    hint: 'Hold both hands open near your upper chest',
    keywords: ['thank', 'respect', 'gratitude', 'shukriya', 'meharbani'],
  },
  'Hands on Stomach': {
    en: 'Stomach pain / Hungry',
    ur: 'پیٹ میں درد / بھوک لگی ہے',
    sd: 'پيٽ ۾ سور / بک لڳي آهي',
    urSpeak: 'Pait mein dard hai ya bhook lagi hai',
    sdSpeak: 'Pait mein soor ya bhuk lagi aahay',
    emoji: '🤢',
    color: '#d97706',
    category: 'Health & Pain',
    hint: 'Place your hand(s) centered over your stomach',
    keywords: ['stomach', 'belly', 'tummy', 'stomach ache', 'pait', 'hungry'],
  },
  'Hands on Hips': {
    en: 'Waiting / Ready / Tired',
    ur: 'انتظار کر رہا ہوں / تیار / تھکاوٹ',
    sd: 'انتظار ڪري رهيو آهيان / تيار / ٿڪل',
    urSpeak: 'Intezar kar raha hoon, ya thakawat hai',
    sdSpeak: 'Intezar kare rahyo aahyan',
    emoji: '🧍',
    color: '#2563eb',
    category: 'Posture & Emotions',
    hint: 'Rest both hands on your hips with elbows bent outward',
    keywords: ['wait', 'waiting', 'ready', 'tired', 'hips'],
  },
  'Muscle / Strong': {
    en: 'Strong / Healthy / Power',
    ur: 'مضبوط / صحت مند / طاقت',
    sd: 'مضبوط / صحت مند / طاقت',
    urSpeak: 'Mazboot aur sehat mand',
    sdSpeak: 'Mazboot ain sehat mand',
    emoji: '💪',
    color: '#16a34a',
    category: 'Posture & Emotions',
    hint: 'Raise both elbows out and bend forearms upward',
    keywords: ['strong', 'power', 'healthy', 'muscle', 'good health'],
  },
  'T-Pose / Stop Wide': {
    en: 'Wait / Stop everyone / Balance',
    ur: 'سب رکیں / توازن / جگہ دیں',
    sd: 'سڀ بيهو / توازن / جاءِ ڏيو',
    urSpeak: 'Sab rukain, jagah dain',
    sdSpeak: 'Sabh beeho, jaa dyo',
    emoji: '🛑',
    color: '#b45309',
    category: 'Emergency & Attention',
    hint: 'Stretch both arms straight out horizontally to the sides',
    keywords: ['stop all', 'balance', 'wide', 'airplane', 'block way'],
  },
  'Arms Wide Open': {
    en: 'Welcome / Everything / Very big',
    ur: 'خوش آمدید / بہت بڑا / سب کچھ',
    sd: 'خوش آمديد / تمام وڏو / سڀ ڪجهه',
    urSpeak: 'Khush amdeed, bohat bara',
    sdSpeak: 'Khush amdeed, tamaam wado',
    emoji: '🤗',
    color: '#0d9488',
    category: 'Greetings & Welcome',
    hint: 'Open both arms wide and slightly upward like a welcome hug',
    keywords: ['welcome', 'big', 'large', 'hug', 'everything', 'khush amdeed'],
  },
  'Point Up': {
    en: 'Look up / Upstairs / One moment',
    ur: 'اوپر دیکھیں / اوپر / ایک لمحہ',
    sd: 'مٿي ڏسو / مٿي / هڪ لمحو',
    urSpeak: 'Oopar dekhain, aik lamha',
    sdSpeak: 'Mathay diso, hik lamho',
    emoji: '☝️',
    color: '#0284c7',
    category: 'Directions',
    hint: 'Extend one arm straight up close to center',
    keywords: ['up', 'upstairs', 'sky', 'god', 'allah', 'wait a moment'],
  },
  'Point Left': {
    en: 'Over there (Left) / Go left',
    ur: 'بائیں طرف / ادھر بائیں جائیں',
    sd: 'کاٻي پاسي / کاٻي طرف وڃو',
    urSpeak: 'Bayain taraf jayain',
    sdSpeak: 'Khabay pasay wanjo',
    emoji: '👈',
    color: '#2563eb',
    category: 'Directions',
    hint: 'Stretch your left arm horizontally out to the left',
    keywords: ['left', 'direction', 'go left', 'bayan'],
  },
  'Point Right': {
    en: 'Over there (Right) / Go right',
    ur: 'دائیں طرف / ادھر دائیں جائیں',
    sd: 'ساڄي پاسي / ساڄي طرف وڃو',
    urSpeak: 'Dayain taraf jayain',
    sdSpeak: 'Sajay pasay wanjo',
    emoji: '👉',
    color: '#2563eb',
    category: 'Directions',
    hint: 'Stretch your right arm horizontally out to the right',
    keywords: ['right', 'direction', 'go right', 'dayan'],
  },
  'Wave / Attention': {
    en: 'Hello / Over here! / Goodbye',
    ur: 'ہیلو / ادھر دیکھیں! / خدا حافظ',
    sd: 'هيلو / هتي ڏسو! / خدا حافظ',
    urSpeak: 'Hello, idhar dekhain, Khuda hafiz',
    sdSpeak: 'Hello, hitay diso, Khuda hafiz',
    emoji: '👋',
    color: '#0d9488',
    category: 'Greetings & Welcome',
    hint: 'Raise one hand high and angle it outward to wave',
    keywords: ['wave', 'bye', 'goodbye', 'hello', 'over here'],
  },
  'Hand Raised': {
    en: 'Excuse me / Attention please',
    ur: 'معاف کیجیے / میری طرف دیکھیں',
    sd: 'معاف ڪجو / منهنجي طرف ڏسو',
    urSpeak: 'Maaf kijiye, meri taraf dekhain',
    sdSpeak: 'Maaf kajo, muhinji taraf diso',
    emoji: '🙋',
    color: '#0284c7',
    category: 'Emergency & Attention',
    hint: 'Raise one hand straight above your shoulder',
    keywords: ['excuse me', 'question', 'attention', 'hand raised'],
  },
  'Shrug / Question': {
    en: 'What happened? / I do not know',
    ur: 'کیا ہوا؟ / مجھے نہیں معلوم',
    sd: 'ڇا ٿيو؟ / مون کي خبر ناهي',
    urSpeak: 'Kya hua? Mujhe nahin maloom',
    sdSpeak: 'Chha thyo? Moon khay khabar naahay',
    emoji: '🤷',
    color: '#7c3aed',
    category: 'Posture & Emotions',
    hint: 'Raise both hands outward at elbow/chest height with palms out',
    keywords: ['what', 'why', 'shrug', 'dont know', 'question', 'kya hua'],
  },
  'Head Tilt / Listening': {
    en: 'Listening / Puzzled / Really?',
    ur: 'توجہ سے سن رہا ہوں / حیرت / واقعی؟',
    sd: 'ڌيان سان ٻڌي رهيو آهيان / حيرت / واقعي؟',
    urSpeak: 'Tawajjo se sun raha hoon',
    sdSpeak: 'Dhiyan saan budhi rahyo aahyan',
    emoji: '🤔',
    color: '#0f766e',
    category: 'Posture & Emotions',
    hint: 'Tilt your head noticeably to one side while listening',
    keywords: ['listen', 'puzzled', 'confused', 'really', 'tilt'],
  },
  'Bow / Respectful Nod': {
    en: 'Yes / Respect / Greeting',
    ur: 'جی ہاں / ادب / سلام',
    sd: 'ها / ادب / سلام',
    urSpeak: 'Jee haan, adab se salam',
    sdSpeak: 'Haa, adab saan salam',
    emoji: '🙇',
    color: '#059669',
    category: 'Polite & Respect',
    hint: 'Lean your head slightly forward in a respectful nod/bow',
    keywords: ['bow', 'nod', 'respect', 'agree', 'obey'],
  },
  'Hand on Shoulder': {
    en: 'Shoulder pain / Heavy burden / Tap attention',
    ur: 'کندھے میں درد / بوجھ / توجہ دلانا',
    sd: 'ڪلهي ۾ سور / بار / ڌيان ڏيارڻ',
    urSpeak: 'Kandhay mein dard ya bojh hai',
    sdSpeak: 'Kalhay mein soor ya baar aahay',
    emoji: '🤕',
    color: '#d97706',
    category: 'Health & Pain',
    hint: 'Touch your shoulder with one hand',
    keywords: ['shoulder', 'kandha', 'carry', 'heavy', 'shoulder pain'],
  },
  'Hands on Knees': {
    en: 'Leg or knee pain / Exhausted',
    ur: 'ٹانگ یا گھٹنے میں درد / بہت تھکن',
    sd: 'ٽنگ يا گوڏي ۾ سور / تمام گهڻي ٿڪاوٽ',
    urSpeak: 'Taang ya ghutnay mein dard, bohat thakan',
    sdSpeak: 'Tang ya goday mein soor, tamaam ghani thakawat',
    emoji: '🦵',
    color: '#b45309',
    category: 'Health & Pain',
    hint: 'Rest both hands down near your knees or thighs',
    keywords: ['knee', 'leg', 'tired', 'exhausted', 'taang', 'ghutna'],
  },
  'Wide Stance / Ready': {
    en: 'Standing strong / Wide stance',
    ur: 'مضبوط کھڑا ہونا / تیار',
    sd: 'مضبوط بيٺل / تيار',
    urSpeak: 'Mazboot khara hona, tayyar',
    sdSpeak: 'Mazboot bethal, tayaar',
    emoji: '🧍‍♂️',
    color: '#0d9488',
    category: 'Posture & Emotions',
    hint: 'Stand with feet spread wider than shoulder width',
    keywords: ['stance', 'stand', 'wide', 'legs apart'],
  },
  'Sitting Posture': {
    en: 'Sitting down / Taking a seat',
    ur: 'بیٹھا ہوا / کرسی پر بیٹھیں',
    sd: 'ويٺل / ڪرسي تي ويهو',
    urSpeak: 'Betha hua, kursi par bethain',
    sdSpeak: 'Wethal, kursi tay waho',
    emoji: '🪑',
    color: '#2563eb',
    category: 'Daily activities',
    hint: 'Sit with knees bent forward near hip height',
    keywords: ['sit', 'sitting', 'chair', 'seat', 'bethna'],
  },
  'Foot Raised / Step': {
    en: 'Stepping / Lifting foot / Walking',
    ur: 'قدم اٹھانا / چلنا / پاؤں اٹھانا',
    sd: 'قدم کڻڻ / هلڻ / پير کڻڻ',
    urSpeak: 'Qadam uthana, chalna',
    sdSpeak: 'Qadam khanran, halan',
    emoji: '🦶',
    color: '#7c3aed',
    category: 'Directions',
    hint: 'Lift one foot/ankle clearly higher than the other',
    keywords: ['foot', 'step', 'walk', 'kick', 'ankle', 'pair'],
  },
  'Calm Posture': {
    en: 'Calm and ready to communicate',
    ur: 'پرسکون اور بات کرنے کے لیے تیار',
    sd: 'پرسڪون ۽ ڳالهائڻ لاءِ تيار',
    urSpeak: 'Pursukoon aur baat karne ke liye tayyar',
    sdSpeak: 'Pursukoon ain gaalhain laay tayaar',
    emoji: '🧍',
    color: '#64748b',
    category: 'Posture & Emotions',
    hint: 'Relax both arms calmly by your sides facing forward',
    keywords: ['calm', 'relaxed', 'ready', 'stand', 'normal'],
  },
};

export const BODY_SIGN_REFERENCE = Object.entries(BODY_GESTURE_MEANINGS).map(([sign, info]) => ({
  sign,
  ...info,
}));

export const FACE_EXPRESSION_MEANINGS = {
  Happy: {
    en: 'Happy / Feeling good',
    ur: 'خوش / اچھا محسوس کر رہے ہیں',
    sd: 'خوش / سٺو محسوس ڪري رهيا آهن',
    emoji: '😊',
  },
  Sad: {
    en: 'Sad / Feeling upset or unwell',
    ur: 'اداس / طبیعت ٹھیک نہیں',
    sd: 'اداس / طبيعت ٺيڪ ناهي',
    emoji: '😢',
  },
  Surprised: {
    en: 'Surprised / What?!',
    ur: 'حیران / کیا؟!',
    sd: 'حيران / ڇا؟!',
    emoji: '😮',
  },
  'Pain / Angry': {
    en: 'In pain / Uncomfortable / Angry',
    ur: 'تکلیف / غصہ / پریشانی',
    sd: 'تڪليف / ڪاوڙ / پريشاني',
    emoji: '😠',
  },
  Speaking: {
    en: 'Calling out / Mouth open',
    ur: 'پکار رہے ہیں / منہ کھلا ہے',
    sd: 'سڏي رهيا آهن / وات کليل آهي',
    emoji: '🗣️',
  },
  Neutral: {
    en: 'Calm / Listening attentively',
    ur: 'پرسکون / توجہ سے سن رہے ہیں',
    sd: 'پرسڪون / ڌيان سان ٻڌي رهيا آهن',
    emoji: '🙂',
  },
};

function ptDist(a, b) {
  if (!a || !b) return 999;
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function isVis(pt, min = 0.28) {
  return Boolean(pt) && (pt.visibility ?? 1) > min;
}

export function extractBodyFeatures(landmarks) {
  if (!landmarks || landmarks.length < 25) return null;

  const nose = landmarks[0];
  const lEye = landmarks[2] || nose;
  const rEye = landmarks[5] || nose;
  const lEar = landmarks[7] || nose;
  const rEar = landmarks[8] || nose;
  const lMouth = landmarks[9] || nose;
  const rMouth = landmarks[10] || nose;

  const lShoulder = landmarks[11];
  const rShoulder = landmarks[12];
  const lElbow = landmarks[13];
  const rElbow = landmarks[14];
  const lWrist = landmarks[15];
  const rWrist = landmarks[16];
  const lHip = landmarks[23];
  const rHip = landmarks[24];
  const lKnee = landmarks[25];
  const rKnee = landmarks[26];
  const lAnkle = landmarks[27];
  const rAnkle = landmarks[28];
  const lHeel = landmarks[29];
  const rHeel = landmarks[30];
  const lFoot = landmarks[31];
  const rFoot = landmarks[32];

  const shoulderWidth = Math.max(Math.abs(lShoulder.x - rShoulder.x), 0.12);
  const shoulderY = (lShoulder.y + rShoulder.y) / 2;
  const hipY = (lHip.y + rHip.y) / 2;
  const torsoHeight = Math.max(hipY - shoulderY, shoulderWidth * 1.15);
  const centerX = (lShoulder.x + rShoulder.x) / 2;
  const mouthCenter = {
    x: (lMouth.x + rMouth.x) / 2,
    y: (lMouth.y + rMouth.y) / 2,
  };
  const eyeCenter = {
    x: (lEye.x + rEye.x) / 2,
    y: (lEye.y + rEye.y) / 2,
  };

  return {
    nose,
    lEye,
    rEye,
    lEar,
    rEar,
    lShoulder,
    rShoulder,
    lElbow,
    rElbow,
    lWrist,
    rWrist,
    lHip,
    rHip,
    lKnee,
    rKnee,
    lAnkle,
    rAnkle,
    lHeel,
    rHeel,
    lFoot,
    rFoot,
    shoulderWidth,
    shoulderY,
    hipY,
    torsoHeight,
    centerX,
    mouthCenter,
    eyeCenter,
  };
}

export function classifyBodyPose(landmarks) {
  const f = extractBodyFeatures(landmarks);
  if (!f) {
    return { gesture: null, sign: null, confidence: 0 };
  }

  const {
    nose,
    lEye,
    rEye,
    lEar,
    rEar,
    lShoulder,
    rShoulder,
    lElbow,
    rElbow,
    lWrist,
    rWrist,
    lHip,
    rHip,
    lKnee,
    rKnee,
    lAnkle,
    rAnkle,
    shoulderWidth: sw,
    shoulderY,
    hipY,
    torsoHeight: th,
    centerX,
    mouthCenter,
    eyeCenter,
  } = f;

  const lVis = isVis(lWrist);
  const rVis = isVis(rWrist);
  const wristDist = ptDist(lWrist, rWrist);
  const wristSpan = Math.abs(lWrist.x - rWrist.x);
  const headY = nose.y;

  // 1. Head & Face contact body signs (most specific)
  const lNearEye = lVis && ptDist(lWrist, lEye) < sw * 0.26;
  const rNearEye = rVis && ptDist(rWrist, rEye) < sw * 0.26;
  if (lNearEye && rNearEye && wristSpan < sw * 0.52) {
    return { gesture: 'Hands Covering Eyes', sign: 'Hands Covering Eyes', confidence: 0.92 };
  }

  const lNearHeadTop = lVis && ptDist(lWrist, nose) < sw * 0.72 && lWrist.y < eyeCenter.y - sw * 0.06;
  const rNearHeadTop = rVis && ptDist(rWrist, nose) < sw * 0.72 && rWrist.y < eyeCenter.y - sw * 0.06;
  if (lNearHeadTop && rNearHeadTop && wristDist > sw * 0.25) {
    return { gesture: 'Hands on Head', sign: 'Hands on Head', confidence: 0.92 };
  }

  const lNearEar = lVis && ptDist(lWrist, lEar) < sw * 0.26 && Math.abs(lWrist.y - lEar.y) < sw * 0.22;
  const rNearEar = rVis && ptDist(rWrist, rEar) < sw * 0.26 && Math.abs(rWrist.y - rEar.y) < sw * 0.22;
  if (lNearEar && rNearEar && wristSpan > sw * 0.52) {
    return { gesture: 'Hands on Ears', sign: 'Hands on Ears', confidence: 0.92 };
  }

  const lNearMouth = lVis && ptDist(lWrist, mouthCenter) < sw * 0.24 && lWrist.y <= mouthCenter.y + sw * 0.12;
  const rNearMouth = rVis && ptDist(rWrist, mouthCenter) < sw * 0.24 && rWrist.y <= mouthCenter.y + sw * 0.12;
  if ((lNearMouth && !rNearHeadTop) || (rNearMouth && !lNearHeadTop)) {
    return { gesture: 'Hand Near Mouth', sign: 'Hand Near Mouth', confidence: 0.89 };
  }

  const lNearThroat =
    lVis &&
    Math.abs(lWrist.x - centerX) < sw * 0.3 &&
    lWrist.y > mouthCenter.y + sw * 0.14 &&
    lWrist.y < shoulderY + sw * 0.12;
  const rNearThroat =
    rVis &&
    Math.abs(rWrist.x - centerX) < sw * 0.3 &&
    rWrist.y > mouthCenter.y + sw * 0.14 &&
    rWrist.y < shoulderY + sw * 0.12;
  if ((lNearThroat && !rNearThroat) || (rNearThroat && !lNearThroat)) {
    return { gesture: 'Hand on Neck / Throat', sign: 'Hand on Neck / Throat', confidence: 0.88 };
  }

  if ((lNearHeadTop && rWrist.y > shoulderY) || (rNearHeadTop && lWrist.y > shoulderY)) {
    return { gesture: 'One Hand on Head', sign: 'One Hand on Head', confidence: 0.89 };
  }

  // 2. Muscle / Strong (both elbows flared out at shoulder level, wrists raised vertically above elbows)
  const lMuscle =
    lVis &&
    Math.abs(lElbow.x - lShoulder.x) > sw * 0.35 &&
    Math.abs(lElbow.y - lShoulder.y) < sw * 0.35 &&
    lWrist.y < lElbow.y - sw * 0.3 &&
    Math.abs(lWrist.x - lElbow.x) < sw * 0.32;
  const rMuscle =
    rVis &&
    Math.abs(rElbow.x - rShoulder.x) > sw * 0.35 &&
    Math.abs(rElbow.y - rShoulder.y) < sw * 0.35 &&
    rWrist.y < rElbow.y - sw * 0.3 &&
    Math.abs(rWrist.x - rElbow.x) < sw * 0.32;
  if (lMuscle && rMuscle) {
    return { gesture: 'Muscle / Strong', sign: 'Muscle / Strong', confidence: 0.91 };
  }

  // 3. T-Pose / Stop Wide & Arms Wide Open (both arms extended outward)
  const bothArmsOutward =
    lVis &&
    rVis &&
    Math.abs(lWrist.x - lShoulder.x) > sw * 0.55 &&
    Math.abs(rWrist.x - rShoulder.x) > sw * 0.55 &&
    lWrist.y < shoulderY + th * 0.25 &&
    rWrist.y < shoulderY + th * 0.25;

  if (
    bothArmsOutward &&
    wristSpan > sw * 2.45 &&
    Math.abs(lWrist.y - shoulderY) < sw * 0.35 &&
    Math.abs(rWrist.y - shoulderY) < sw * 0.35
  ) {
    return { gesture: 'T-Pose / Stop Wide', sign: 'T-Pose / Stop Wide', confidence: 0.92 };
  }

  if (bothArmsOutward && wristSpan > sw * 2.4 && Math.abs(lWrist.x - lElbow.x) > sw * 0.35) {
    return { gesture: 'Arms Wide Open', sign: 'Arms Wide Open', confidence: 0.9 };
  }

  // 4. Both Hands Raised high above head/shoulders
  const leftHigh = lVis && lWrist.y < lShoulder.y - sw * 0.35;
  const rightHigh = rVis && rWrist.y < rShoulder.y - sw * 0.35;
  if (leftHigh && rightHigh && lWrist.y < headY && rWrist.y < headY && wristSpan < sw * 2.1) {
    return { gesture: 'Both Hands Raised', sign: 'Both Hands Raised', confidence: 0.94 };
  }

  // 5. Crossed Arms (Stop): wrists crossed across centerX relative to shoulders
  const shoulderDir = lShoulder.x - rShoulder.x;
  const wristDir = lWrist.x - rWrist.x;
  const wristsCrossed =
    lVis &&
    rVis &&
    shoulderDir * wristDir < 0 &&
    Math.abs(wristDir) > sw * 0.22 &&
    lWrist.y > shoulderY - sw * 0.1 &&
    lWrist.y < hipY &&
    rWrist.y > shoulderY - sw * 0.1 &&
    rWrist.y < hipY;
  if (wristsCrossed) {
    return { gesture: 'Crossed Arms (Stop)', sign: 'Crossed Arms (Stop)', confidence: 0.92 };
  }

  // 6. Namaste / Prayer Hands: both wrists close together centered near chest/chin
  const wristsTogetherCenter =
    lVis &&
    rVis &&
    wristDist < sw * 0.32 &&
    Math.abs((lWrist.x + rWrist.x) / 2 - centerX) < sw * 0.38 &&
    lWrist.y > nose.y + sw * 0.12 &&
    lWrist.y < shoulderY + th * 0.55;
  if (wristsTogetherCenter) {
    return { gesture: 'Namaste / Prayer Hands', sign: 'Namaste / Prayer Hands', confidence: 0.93 };
  }

  // 7. Chest / Respect (both hands near chest, slightly apart)
  const bothNearChest =
    lVis &&
    rVis &&
    Math.abs(lWrist.x - centerX) < sw * 0.55 &&
    Math.abs(rWrist.x - centerX) < sw * 0.55 &&
    lWrist.y > shoulderY - sw * 0.05 &&
    lWrist.y < shoulderY + th * 0.48 &&
    rWrist.y > shoulderY - sw * 0.05 &&
    rWrist.y < shoulderY + th * 0.48;
  if (bothNearChest) {
    return { gesture: 'Chest / Respect', sign: 'Chest / Respect', confidence: 0.89 };
  }

  // 8. Hands on Stomach (hands centered over lower torso/abdomen)
  const lAtStomach =
    lVis &&
    Math.abs(lWrist.x - centerX) < sw * 0.42 &&
    lWrist.y >= shoulderY + th * 0.48 &&
    lWrist.y <= hipY + sw * 0.25;
  const rAtStomach =
    rVis &&
    Math.abs(rWrist.x - centerX) < sw * 0.42 &&
    rWrist.y >= shoulderY + th * 0.48 &&
    rWrist.y <= hipY + sw * 0.25;
  if (lAtStomach && rAtStomach) {
    return { gesture: 'Hands on Stomach', sign: 'Hands on Stomach', confidence: 0.89 };
  }

  // 9. Hand on Heart (one wrist on chest near center while other arm is lower/relaxed)
  const lOnChest =
    lVis &&
    Math.abs(lWrist.x - centerX) < sw * 0.45 &&
    lWrist.y > shoulderY - sw * 0.05 &&
    lWrist.y < shoulderY + th * 0.45;
  const rOnChest =
    rVis &&
    Math.abs(rWrist.x - centerX) < sw * 0.45 &&
    rWrist.y > shoulderY - sw * 0.05 &&
    rWrist.y < shoulderY + th * 0.45;
  if ((lOnChest && rWrist.y > shoulderY + th * 0.5) || (rOnChest && lWrist.y > shoulderY + th * 0.5)) {
    return { gesture: 'Hand on Heart', sign: 'Hand on Heart', confidence: 0.9 };
  }

  // 10. Single raised hand: Point Up vs Wave / Attention vs Hand Raised
  if (leftHigh !== rightHigh) {
    const activeWrist = leftHigh ? lWrist : rWrist;
    const activeShoulder = leftHigh ? lShoulder : rShoulder;
    if (activeWrist.y < nose.y - sw * 0.45 && Math.abs(activeWrist.x - activeShoulder.x) < sw * 0.45) {
      return { gesture: 'Point Up', sign: 'Point Up', confidence: 0.9 };
    }
    if (Math.abs(activeWrist.x - activeShoulder.x) > sw * 0.52) {
      return { gesture: 'Wave / Attention', sign: 'Wave / Attention', confidence: 0.9 };
    }
    return { gesture: 'Hand Raised', sign: 'Hand Raised', confidence: 0.9 };
  }

  // 11. Point Left / Point Right (one arm stretched horizontally outward, other arm down)
  const lPointSide =
    lVis &&
    Math.abs(lWrist.y - lShoulder.y) < sw * 0.38 &&
    Math.abs(lWrist.x - lShoulder.x) > sw * 0.72 &&
    rWrist.y > rShoulder.y + th * 0.45;
  if (lPointSide) {
    return { gesture: 'Point Left', sign: 'Point Left', confidence: 0.9 };
  }

  const rPointSide =
    rVis &&
    Math.abs(rWrist.y - rShoulder.y) < sw * 0.38 &&
    Math.abs(rWrist.x - rShoulder.x) > sw * 0.72 &&
    lWrist.y > lShoulder.y + th * 0.45;
  if (rPointSide) {
    return { gesture: 'Point Right', sign: 'Point Right', confidence: 0.9 };
  }

  // 12. Hands on Hips (wrists near hips, elbows flared wider than shoulders, wrists tucked inward)
  const lOnHip =
    lVis &&
    ptDist(lWrist, lHip) < sw * 0.42 &&
    Math.abs(lElbow.x - centerX) > sw * 0.85 &&
    Math.abs(lWrist.x - centerX) < Math.abs(lElbow.x - centerX) - sw * 0.25;
  const rOnHip =
    rVis &&
    ptDist(rWrist, rHip) < sw * 0.42 &&
    Math.abs(rElbow.x - centerX) > sw * 0.85 &&
    Math.abs(rWrist.x - centerX) < Math.abs(rElbow.x - centerX) - sw * 0.25;
  if (lOnHip && rOnHip) {
    return { gesture: 'Hands on Hips', sign: 'Hands on Hips', confidence: 0.89 };
  }

  // 12b. Hand on Shoulder (one wrist placed right on either shoulder while other arm relaxed)
  const lTouchShoulder =
    lVis &&
    (ptDist(lWrist, lShoulder) < sw * 0.24 || ptDist(lWrist, rShoulder) < sw * 0.24) &&
    rWrist.y > shoulderY + th * 0.45;
  const rTouchShoulder =
    rVis &&
    (ptDist(rWrist, rShoulder) < sw * 0.24 || ptDist(rWrist, lShoulder) < sw * 0.24) &&
    lWrist.y > shoulderY + th * 0.45;
  if (lTouchShoulder || rTouchShoulder) {
    return { gesture: 'Hand on Shoulder', sign: 'Hand on Shoulder', confidence: 0.89 };
  }

  // 12c. Hands on Knees (standing/bending with wrists lowered down to knees)
  if (
    lVis &&
    rVis &&
    isVis(lKnee) &&
    isVis(rKnee) &&
    ((lKnee.y + rKnee.y) / 2) - hipY >= th * 0.35 &&
    ptDist(lWrist, lKnee) < sw * 0.42 &&
    ptDist(rWrist, rKnee) < sw * 0.42
  ) {
    return { gesture: 'Hands on Knees', sign: 'Hands on Knees', confidence: 0.88 };
  }

  // 13. Shrug / Question
  if (
    lVis &&
    rVis &&
    lWrist.y < lElbow.y + 0.04 &&
    rWrist.y < rElbow.y + 0.04 &&
    wristSpan > sw * 1.32
  ) {
    return { gesture: 'Shrug / Question', sign: 'Shrug / Question', confidence: 0.87 };
  }

  // 14. Bow / Respectful Nod (nose drops near shoulder line)
  if (shoulderY - nose.y < sw * 0.28) {
    return { gesture: 'Bow / Respectful Nod', sign: 'Bow / Respectful Nod', confidence: 0.86 };
  }

  // 15. Head Tilt / Listening (ears noticeably tilted)
  if (Math.abs(lEar.y - rEar.y) > sw * 0.16) {
    return { gesture: 'Head Tilt / Listening', sign: 'Head Tilt / Listening', confidence: 0.85 };
  }

  // 16. Lower-Body Leg / Knee / Foot postures (when knees/ankles are visible in frame)
  const feetVis = isVis(lAnkle) && isVis(rAnkle);
  const kneesVis = isVis(lKnee) && isVis(rKnee);
  if (feetVis && Math.abs(lAnkle.y - rAnkle.y) > sw * 0.34) {
    return { gesture: 'Foot Raised / Step', sign: 'Foot Raised / Step', confidence: 0.88 };
  }
  if (kneesVis && ((lKnee.y + rKnee.y) / 2) - hipY < th * 0.32 && (!feetVis || ((lAnkle.y + rAnkle.y) / 2) - hipY < th * 1.15)) {
    return { gesture: 'Sitting Posture', sign: 'Sitting Posture', confidence: 0.87 };
  }
  if (feetVis && Math.abs(lAnkle.x - rAnkle.x) > sw * 1.48) {
    return { gesture: 'Wide Stance / Ready', sign: 'Wide Stance / Ready', confidence: 0.87 };
  }

  return { gesture: 'Calm Posture', sign: 'Calm Posture', confidence: 0.83 };
}

export function generateSimulatedBodyPose(gestureName = 'Calm Posture') {
  // Normalized 0..1 pose landmarks matching full 33 MediaPipe Pose indices (0..32)
  // Facing camera: left shoulder (11) at x=0.61, right shoulder (12) at x=0.39 => sw=0.22
  const pts = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 1 }));

  const set = (idx, x, y) => {
    pts[idx] = { x, y, z: 0, visibility: 1 };
  };

  // Base head & torso
  set(0, 0.5, 0.22); // nose
  set(2, 0.53, 0.20); // lEye
  set(5, 0.47, 0.20); // rEye
  set(7, 0.57, 0.22); // lEar
  set(8, 0.43, 0.22); // rEar
  set(9, 0.52, 0.25); // lMouth
  set(10, 0.48, 0.25); // rMouth

  set(11, 0.61, 0.36); // lShoulder
  set(12, 0.39, 0.36); // rShoulder
  set(23, 0.58, 0.65); // lHip
  set(24, 0.42, 0.65); // rHip
  set(25, 0.58, 0.80); // lKnee
  set(26, 0.42, 0.80); // rKnee
  set(27, 0.58, 0.92); // lAnkle
  set(28, 0.42, 0.92); // rAnkle
  set(29, 0.57, 0.95); // lHeel
  set(30, 0.43, 0.95); // rHeel
  set(31, 0.61, 0.96); // lFootIndex
  set(32, 0.39, 0.96); // rFootIndex

  // Default relaxed arms
  set(13, 0.65, 0.50); // lElbow
  set(14, 0.35, 0.50); // rElbow
  set(15, 0.66, 0.64); // lWrist
  set(16, 0.34, 0.64); // rWrist

  switch (gestureName) {
    case 'Both Hands Raised':
      set(13, 0.69, 0.25);
      set(14, 0.31, 0.25);
      set(15, 0.66, 0.10);
      set(16, 0.34, 0.10);
      break;
    case 'Hands on Head':
      set(13, 0.72, 0.28);
      set(14, 0.28, 0.28);
      set(15, 0.57, 0.15);
      set(16, 0.43, 0.15);
      break;
    case 'One Hand on Head':
      set(13, 0.72, 0.29);
      set(15, 0.57, 0.16);
      break;
    case 'Hands on Ears':
      set(13, 0.72, 0.32);
      set(14, 0.28, 0.32);
      set(15, 0.59, 0.22);
      set(16, 0.41, 0.22);
      break;
    case 'Hands Covering Eyes':
      set(13, 0.67, 0.34);
      set(14, 0.33, 0.34);
      set(15, 0.53, 0.20);
      set(16, 0.47, 0.20);
      break;
    case 'Hand Near Mouth':
      set(14, 0.34, 0.42);
      set(16, 0.49, 0.26);
      break;
    case 'Hand on Neck / Throat':
      set(14, 0.35, 0.45);
      set(16, 0.50, 0.31);
      break;
    case 'Namaste / Prayer Hands':
      set(13, 0.68, 0.48);
      set(14, 0.32, 0.48);
      set(15, 0.52, 0.38);
      set(16, 0.48, 0.38);
      break;
    case 'Crossed Arms (Stop)':
      set(13, 0.66, 0.48);
      set(14, 0.34, 0.48);
      set(15, 0.41, 0.41);
      set(16, 0.59, 0.41);
      break;
    case 'Hand on Heart':
      set(13, 0.68, 0.48);
      set(15, 0.52, 0.42);
      break;
    case 'Chest / Respect':
      set(13, 0.69, 0.49);
      set(14, 0.31, 0.49);
      set(15, 0.56, 0.41);
      set(16, 0.44, 0.41);
      break;
    case 'Hands on Stomach':
      set(13, 0.68, 0.52);
      set(14, 0.32, 0.52);
      set(15, 0.55, 0.56);
      set(16, 0.45, 0.56);
      break;
    case 'Hands on Hips':
      set(13, 0.74, 0.50);
      set(14, 0.26, 0.50);
      set(15, 0.60, 0.63);
      set(16, 0.40, 0.63);
      break;
    case 'Muscle / Strong':
      set(13, 0.75, 0.36);
      set(14, 0.25, 0.36);
      set(15, 0.72, 0.21);
      set(16, 0.28, 0.21);
      break;
    case 'T-Pose / Stop Wide':
      set(13, 0.76, 0.36);
      set(14, 0.24, 0.36);
      set(15, 0.90, 0.36);
      set(16, 0.10, 0.36);
      break;
    case 'Arms Wide Open':
      set(13, 0.74, 0.30);
      set(14, 0.26, 0.30);
      set(15, 0.87, 0.23);
      set(16, 0.13, 0.23);
      break;
    case 'Point Up':
      set(14, 0.36, 0.24);
      set(16, 0.37, 0.08);
      break;
    case 'Point Left':
      set(13, 0.76, 0.36);
      set(15, 0.90, 0.36);
      break;
    case 'Point Right':
      set(14, 0.24, 0.36);
      set(16, 0.10, 0.36);
      break;
    case 'Wave / Attention':
      set(13, 0.73, 0.29);
      set(15, 0.80, 0.16);
      break;
    case 'Hand Raised':
      set(13, 0.66, 0.26);
      set(15, 0.64, 0.13);
      break;
    case 'Shrug / Question':
      set(13, 0.71, 0.48);
      set(14, 0.29, 0.48);
      set(15, 0.75, 0.39);
      set(16, 0.25, 0.39);
      break;
    case 'Head Tilt / Listening':
      set(0, 0.53, 0.22);
      set(7, 0.60, 0.25);
      set(8, 0.45, 0.18);
      break;
    case 'Bow / Respectful Nod':
      set(0, 0.50, 0.33);
      set(2, 0.53, 0.31);
      set(5, 0.47, 0.31);
      set(7, 0.57, 0.32);
      set(8, 0.43, 0.32);
      break;
    case 'Hand on Shoulder':
      set(13, 0.71, 0.49);
      set(15, 0.61, 0.37);
      break;
    case 'Hands on Knees':
      set(13, 0.65, 0.62);
      set(14, 0.35, 0.62);
      set(15, 0.58, 0.79);
      set(16, 0.42, 0.79);
      break;
    case 'Wide Stance / Ready':
      set(25, 0.66, 0.80);
      set(26, 0.34, 0.80);
      set(27, 0.71, 0.92);
      set(28, 0.29, 0.92);
      set(29, 0.70, 0.95);
      set(30, 0.30, 0.95);
      set(31, 0.75, 0.96);
      set(32, 0.25, 0.96);
      break;
    case 'Sitting Posture':
      set(25, 0.64, 0.68);
      set(26, 0.36, 0.68);
      set(27, 0.64, 0.90);
      set(28, 0.36, 0.90);
      set(29, 0.63, 0.93);
      set(30, 0.37, 0.93);
      set(31, 0.67, 0.94);
      set(32, 0.33, 0.94);
      break;
    case 'Foot Raised / Step':
      set(25, 0.60, 0.71);
      set(27, 0.60, 0.81);
      set(29, 0.59, 0.84);
      set(31, 0.63, 0.85);
      break;
    case 'Calm Posture':
    default:
      break;
  }

  return pts;
}

export function classifyFaceBlendshapes(blendshapes = []) {
  if (!blendshapes || blendshapes.length === 0) {
    return {
      expression: null,
      confidence: 0,
      grammarSignal: 'Statement',
      eyebrows: 'Neutral',
      eyes: 'Open',
      mouth: 'Closed',
      metrics: null,
    };
  }

  const map = {};
  for (const item of blendshapes) {
    map[item.categoryName] = item.score;
  }

  const smile = ((map.mouthSmileLeft || 0) + (map.mouthSmileRight || 0)) / 2;
  const frown = ((map.mouthFrownLeft || 0) + (map.mouthFrownRight || 0)) / 2;
  const browDown = ((map.browDownLeft || 0) + (map.browDownRight || 0)) / 2;
  const browUp = Math.max(map.browInnerUp || 0, map.browOuterUpLeft || 0, map.browOuterUpRight || 0);
  const jawOpen = map.jawOpen || 0;
  const eyeWide = ((map.eyeWideLeft || 0) + (map.eyeWideRight || 0)) / 2;
  const eyeBlink = ((map.eyeBlinkLeft || 0) + (map.eyeBlinkRight || 0)) / 2;
  const eyeSquint = ((map.eyeSquintLeft || 0) + (map.eyeSquintRight || 0)) / 2;
  const noseSneer = ((map.noseSneerLeft || 0) + (map.noseSneerRight || 0)) / 2;

  const eyebrows = browUp > 0.30 ? 'Raised' : browDown > 0.28 ? 'Furrowed' : 'Neutral';
  const eyes =
    eyeBlink > 0.45 ? 'Blink' : eyeWide > 0.25 ? 'Wide' : eyeSquint > 0.32 ? 'Squint' : 'Open';
  const mouth =
    smile > 0.34 ? 'Smiling' : frown > 0.22 ? 'Frowning' : jawOpen > 0.24 ? 'Open' : 'Closed';

  // Non-manual grammatical markers used in Sign Language (no identity tracking)
  let grammarSignal = 'Statement';
  if (browUp > 0.32 && browDown < 0.2) {
    grammarSignal = 'Question (?)';
  } else if (browDown > 0.30 && frown < 0.22) {
    grammarSignal = 'Wh-Question (?)';
  } else if (frown > 0.26 || (browDown > 0.28 && noseSneer > 0.24)) {
    grammarSignal = 'Negation (Not)';
  } else if (eyeWide > 0.32 && jawOpen > 0.28) {
    grammarSignal = 'Urgent (!)';
  } else if (smile > 0.36) {
    grammarSignal = 'Affirmative';
  }

  const metrics = { smile, frown, browDown, browUp, jawOpen, eyeWide, eyeBlink };

  if (smile > 0.36) {
    return {
      expression: 'Happy',
      confidence: Math.min(0.98, 0.65 + smile * 0.45),
      grammarSignal,
      eyebrows,
      eyes,
      mouth,
      metrics,
    };
  }
  if (jawOpen > 0.32 && (browUp > 0.25 || eyeWide > 0.25)) {
    return {
      expression: 'Surprised',
      confidence: Math.min(0.96, 0.65 + jawOpen * 0.4),
      grammarSignal,
      eyebrows,
      eyes,
      mouth,
      metrics,
    };
  }
  if (browDown > 0.28 || noseSneer > 0.28) {
    return {
      expression: 'Pain / Angry',
      confidence: Math.min(0.95, 0.65 + Math.max(browDown, noseSneer) * 0.4),
      grammarSignal,
      eyebrows,
      eyes,
      mouth,
      metrics,
    };
  }
  if (frown > 0.22 || (browUp > 0.35 && smile < 0.15)) {
    return {
      expression: 'Sad',
      confidence: Math.min(0.92, 0.62 + Math.max(frown, browUp) * 0.38),
      grammarSignal,
      eyebrows,
      eyes,
      mouth,
      metrics,
    };
  }
  if (jawOpen > 0.28) {
    return {
      expression: 'Speaking',
      confidence: 0.84,
      grammarSignal,
      eyebrows,
      eyes,
      mouth,
      metrics,
    };
  }
  return {
    expression: 'Neutral',
    confidence: 0.85,
    grammarSignal,
    eyebrows,
    eyes,
    mouth,
    metrics,
  };
}

export function drawPoseSkeleton(ctx, landmarks, width, height, { accent = '#a855f7' } = {}) {
  if (!landmarks || landmarks.length < 25) return;
  ctx.save();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = accent;
  ctx.lineCap = 'round';

  const nose = landmarks[0];
  const lShoulder = landmarks[11];
  const rShoulder = landmarks[12];
  if (nose && lShoulder && rShoulder && isVis(nose, 0.25)) {
    const sw = Math.max(Math.abs(lShoulder.x - rShoulder.x), 0.1);
    const headRadius = Math.max(12, sw * width * 0.34);
    ctx.beginPath();
    ctx.arc(nose.x * width, nose.y * height, headRadius, 0, Math.PI * 2);
    ctx.strokeStyle = '#c084fc';
    ctx.stroke();

    // Neck line to mid-shoulder
    ctx.beginPath();
    ctx.moveTo(nose.x * width, nose.y * height + headRadius);
    ctx.lineTo(((lShoulder.x + rShoulder.x) / 2) * width, ((lShoulder.y + rShoulder.y) / 2) * height);
    ctx.strokeStyle = accent;
    ctx.stroke();
  }

  ctx.strokeStyle = accent;
  for (const [aIdx, bIdx] of POSE_CONNECTIONS) {
    const a = landmarks[aIdx];
    const b = landmarks[bIdx];
    if (!a || !b) continue;
    if ((a.visibility ?? 1) < 0.3 || (b.visibility ?? 1) < 0.3) continue;
    ctx.beginPath();
    ctx.moveTo(a.x * width, a.y * height);
    ctx.lineTo(b.x * width, b.y * height);
    ctx.stroke();
  }

  for (const idx of [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]) {
    const pt = landmarks[idx];
    if (!pt || (pt.visibility ?? 1) < 0.3) continue;
    const isWristOrFoot = idx === 15 || idx === 16 || idx >= 27;
    ctx.beginPath();
    ctx.arc(pt.x * width, pt.y * height, isWristOrFoot ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = idx === 15 || idx === 16 ? '#38bdf8' : idx >= 27 ? '#2dd4bf' : '#e879f9';
    ctx.fill();
  }
  ctx.restore();
}

export function drawFaceHighlights(ctx, landmarks, width, height) {
  if (!landmarks || landmarks.length < 400) return;
  ctx.save();
  const drawPath = (indices, color, lineWidth = 1.6) => {
    ctx.beginPath();
    indices.forEach((idx, i) => {
      const pt = landmarks[idx];
      if (!pt) return;
      if (i === 0) ctx.moveTo(pt.x * width, pt.y * height);
      else ctx.lineTo(pt.x * width, pt.y * height);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  };

  // Eyebrows, eyes, and lips contours for sign grammar tracking
  drawPath([70, 63, 105, 66, 107], '#facc15', 1.8);
  drawPath([300, 293, 334, 296, 336], '#facc15', 1.8);
  drawPath([33, 160, 158, 133, 153, 144, 33], '#38bdf8', 1.4);
  drawPath([362, 385, 387, 263, 373, 380, 362], '#38bdf8', 1.4);
  drawPath([61, 39, 13, 269, 291, 405, 14, 181, 61], '#fb7185', 1.6);

  ctx.fillStyle = '#facc15';
  const keyIndices = [33, 133, 362, 263, 70, 105, 300, 334, 61, 291, 13, 14, 1];
  for (const idx of keyIndices) {
    const pt = landmarks[idx];
    if (!pt) continue;
    ctx.beginPath();
    ctx.arc(pt.x * width, pt.y * height, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

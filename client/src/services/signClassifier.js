export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

export const PHRASE_REFERENCE = [
  { sign: 'Hello', hint: 'All 5 fingers open & spread', spoken: 'Hello', pattern: [1, 1, 1, 1, 1] },
  { sign: 'Thank You', hint: 'Flat hand angled sideways', spoken: 'Thank you', pattern: [0, 1, 1, 1, 1] },
  { sign: 'Drink Water', hint: 'Curved C-cup hand (holding glass)', spoken: 'I want to drink water', pattern: [1, 1, 1, 1, 1] },
  { sign: 'Eat Food', hint: 'All fingertips pinched together', spoken: 'I want to eat food', pattern: [1, 1, 1, 1, 0] },
  { sign: 'Take Tea', hint: 'Thumb+Index cup pinch, Pinky out', spoken: 'Take tea', pattern: [1, 1, 0, 0, 1] },
  { sign: 'Yes', hint: 'Closed fist (thumb tucked)', spoken: 'Yes', pattern: [0, 0, 0, 0, 0] },
  { sign: 'No', hint: 'Index & Middle pinch Thumb', spoken: 'No', pattern: [0, 1, 1, 0, 0] },
  { sign: 'OK', hint: 'Thumb+Index ring, 3 fingers up', spoken: 'Okay, good', pattern: [0, 0, 1, 1, 1] },
  { sign: 'Stop', hint: '4 fingers upright together', spoken: 'Stop, please wait', pattern: [0, 1, 1, 1, 1] },
  { sign: 'Help', hint: 'Thumbs up from closed fist', spoken: 'Please help me', pattern: [1, 0, 0, 0, 0] },
  { sign: 'Washroom', hint: 'Index + Middle + Ring up (W)', spoken: 'Where is the washroom?', pattern: [0, 1, 1, 1, 0] },
  { sign: 'Sleep', hint: '2 fingers pointing sideways', spoken: 'I want to sleep', pattern: [0, 1, 1, 0, 0] },
  { sign: 'Medicine', hint: 'Pinky finger straight up', spoken: 'I need medicine', pattern: [0, 0, 0, 0, 1] },
  { sign: 'Money', hint: 'Thumb + Index coin pinch', spoken: 'How much money?', pattern: [1, 1, 0, 0, 0] },
  { sign: 'Home', hint: 'Thumb + Index L-roof shape', spoken: 'Let us go home', pattern: [1, 1, 0, 0, 0] },
  { sign: 'I Love You', hint: 'Thumb + Index + Pinky up', spoken: 'I love you', pattern: [1, 1, 0, 0, 1] },
  { sign: 'Peace', hint: 'Index & Middle V-shape', spoken: 'Peace', pattern: [0, 1, 1, 0, 0] },
  { sign: 'One', hint: 'Index finger pointing up', spoken: 'One', pattern: [0, 1, 0, 0, 0] },
  { sign: 'Three', hint: 'Thumb + Index + Middle up', spoken: 'Three', pattern: [1, 1, 1, 0, 0] },
  { sign: 'Call Me', hint: 'Thumb + Pinky extended', spoken: 'Call me', pattern: [1, 0, 0, 0, 1] },
];

export const ALPHABET_REFERENCE = [
  { sign: 'A', hint: 'Fist, thumb beside index', pattern: [1, 0, 0, 0, 0] },
  { sign: 'B', hint: '4 fingers straight, thumb in', pattern: [0, 1, 1, 1, 1] },
  { sign: 'C', hint: 'Curved C arc', pattern: [1, 1, 1, 1, 1] },
  { sign: 'D', hint: 'Index up, others meet thumb', pattern: [0, 1, 0, 0, 0] },
  { sign: 'E', hint: 'Fingers clawed over thumb', pattern: [0, 0, 0, 0, 0] },
  { sign: 'F', hint: 'Thumb+Index circle, 3 up', pattern: [0, 0, 1, 1, 1] },
  { sign: 'G', hint: 'Index pointing sideways', pattern: [0, 1, 0, 0, 0] },
  { sign: 'H', hint: 'Index+Middle sideways', pattern: [0, 1, 1, 0, 0] },
  { sign: 'I', hint: 'Pinky straight up', pattern: [0, 0, 0, 0, 1] },
  { sign: 'J', hint: 'Pinky angled sideways (J)', pattern: [0, 0, 0, 0, 1] },
  { sign: 'K', hint: 'Thumb+Index+Middle up', pattern: [1, 1, 1, 0, 0] },
  { sign: 'L', hint: 'Thumb & Index 90° L', pattern: [1, 1, 0, 0, 0] },
  { sign: 'M', hint: 'Thumb tucked under 3 fingers', pattern: [0, 0, 0, 0, 0] },
  { sign: 'N', hint: 'Thumb tucked under 2 fingers', pattern: [0, 0, 0, 0, 0] },
  { sign: 'O', hint: 'Fingertips form O with thumb', pattern: [0, 0, 0, 0, 0] },
  { sign: 'P', hint: 'Thumb+Index+Middle pointing down', pattern: [1, 1, 1, 0, 0] },
  { sign: 'Q', hint: 'Thumb+Index pointing down', pattern: [1, 1, 0, 0, 0] },
  { sign: 'R', hint: 'Index & Middle crossed', pattern: [0, 1, 1, 0, 0] },
  { sign: 'S', hint: 'Closed fist, thumb across', pattern: [0, 0, 0, 0, 0] },
  { sign: 'T', hint: 'Thumb tucked under index', pattern: [0, 0, 0, 0, 0] },
  { sign: 'U', hint: 'Index+Middle together up', pattern: [0, 1, 1, 0, 0] },
  { sign: 'V', hint: 'Index+Middle spread in V', pattern: [0, 1, 1, 0, 0] },
  { sign: 'W', hint: 'Index+Middle+Ring up', pattern: [0, 1, 1, 1, 0] },
  { sign: 'X', hint: 'Index finger hooked', pattern: [0, 1, 0, 0, 0] },
  { sign: 'Y', hint: 'Thumb+Pinky out', pattern: [1, 0, 0, 0, 1] },
  { sign: 'Z', hint: 'Index angled down/diagonal', pattern: [0, 1, 0, 0, 0] },
];

export const NUMBER_REFERENCE = [
  { sign: '0', hint: 'Fingertips meet thumb in O-ring', spoken: 'Zero', pattern: [0, 0, 0, 0, 0] },
  { sign: '1', hint: 'Index finger pointing up', spoken: 'One', pattern: [0, 1, 0, 0, 0] },
  { sign: '2', hint: 'Index & Middle V-shape', spoken: 'Two', pattern: [0, 1, 1, 0, 0] },
  { sign: '3', hint: 'Thumb + Index + Middle up', spoken: 'Three', pattern: [1, 1, 1, 0, 0] },
  { sign: '4', hint: '4 fingers up, thumb tucked', spoken: 'Four', pattern: [0, 1, 1, 1, 1] },
  { sign: '5', hint: 'All 5 fingers open', spoken: 'Five', pattern: [1, 1, 1, 1, 1] },
  { sign: '6', hint: 'Thumb touches Pinky, 3 up', spoken: 'Six', pattern: [0, 1, 1, 1, 0] },
  { sign: '7', hint: 'Thumb touches Ring, 3 up', spoken: [0, 1, 1, 0, 1] },
  { sign: '8', hint: 'Thumb touches Middle, 3 up', spoken: [0, 1, 0, 1, 1] },
  { sign: '9', hint: 'Thumb touches Index, 3 up', spoken: [0, 0, 1, 1, 1] },
];

export const TWO_HAND_SIGN_REFERENCE = [
  { sign: 'Together / Meet', hint: 'Both fists brought close together', spoken: 'Together' },
  { sign: 'Open Book / Read', hint: 'Both flat palms open side by side', spoken: 'Read a book' },
  { sign: 'House / Roof', hint: 'Both flat hands angled together like a roof', spoken: 'House' },
  { sign: 'More', hint: 'Both pinched hands touching fingertips', spoken: 'More' },
  { sign: 'Same / Equal', hint: 'Both index fingers parallel side by side', spoken: 'Same' },
  { sign: 'Family / Circle', hint: 'Both C-curved hands facing into a circle', spoken: 'Family' },
  { sign: 'Big / Huge', hint: 'Both open hands held wide apart', spoken: 'Big' },
  { sign: 'Stop Both', hint: 'Both flat upright palms facing forward', spoken: 'Stop both' },
];

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function angleDeg(a, b, c) {
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const m1 = Math.hypot(v1x, v1y);
  const m2 = Math.hypot(v2x, v2y);
  if (m1 < 1e-6 || m2 < 1e-6) return 180;
  const cosVal = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
  return (Math.acos(cosVal) * 180) / Math.PI;
}

export function extractHandFeatures(landmarks, handedness = 'Right') {
  const wrist = landmarks[0];
  const palmSize = Math.max(dist(wrist, landmarks[9]), 1e-4);

  const isFingerExtended = (mcp, pip, dip, tip) => {
    const a1 = angleDeg(landmarks[mcp], landmarks[pip], landmarks[dip]);
    const a2 = angleDeg(landmarks[pip], landmarks[dip], landmarks[tip]);
    const tipDist = dist(wrist, landmarks[tip]);
    const pipDist = dist(wrist, landmarks[pip]);
    return a1 > 140 && a2 > 142 && tipDist > pipDist * 1.06;
  };

  const index = isFingerExtended(5, 6, 7, 8);
  const middle = isFingerExtended(9, 10, 11, 12);
  const ring = isFingerExtended(13, 14, 15, 16);
  const pinky = isFingerExtended(17, 18, 19, 20);

  const thumbAngle = angleDeg(landmarks[2], landmarks[3], landmarks[4]);
  const thumbToIndexMcp = dist(landmarks[4], landmarks[5]) / palmSize;
  const thumbToPinkyMcp = dist(landmarks[4], landmarks[17]) / palmSize;
  const thumb = thumbAngle > 138 && thumbToIndexMcp > 0.54 && thumbToPinkyMcp > 0.7;

  const thumbIndexGap = dist(landmarks[4], landmarks[8]) / palmSize;
  const thumbMiddleGap = dist(landmarks[4], landmarks[12]) / palmSize;
  const thumbRingGap = dist(landmarks[4], landmarks[16]) / palmSize;
  const thumbPinkyGap = dist(landmarks[4], landmarks[20]) / palmSize;

  const thumbIndexPinch = thumbIndexGap < 0.34;
  const thumbMiddlePinch = thumbMiddleGap < 0.4;
  const thumbRingPinch = thumbRingGap < 0.44;
  const thumbPinkyPinch = thumbPinkyGap < 0.48;
  const allTipsPinched =
    thumbIndexGap < 0.44 &&
    thumbMiddleGap < 0.46 &&
    thumbRingGap < 0.52 &&
    dist(wrist, landmarks[16]) / palmSize > 0.9;

  const indexTipToWrist = dist(wrist, landmarks[8]) / palmSize;
  const middleTipToWrist = dist(wrist, landmarks[12]) / palmSize;
  const indexMiddleDist = dist(landmarks[8], landmarks[12]) / palmSize;
  const indexMiddleCrossed = indexMiddleDist < 0.14;
  const indexMiddleSpread = indexMiddleDist > 0.34;
  const fourFingerSpread =
    (dist(landmarks[8], landmarks[12]) +
      dist(landmarks[12], landmarks[16]) +
      dist(landmarks[16], landmarks[20])) /
    (3 * palmSize);

  const palmVecX = landmarks[9].x - wrist.x;
  const palmVecY = landmarks[9].y - wrist.y;
  const pointingSide = Math.abs(palmVecX) > Math.abs(palmVecY) * 1.05;
  const pointingDown = palmVecY > palmSize * 0.25;
  const orientation = pointingDown
    ? 'down'
    : pointingSide
    ? palmVecX > 0
      ? 'right'
      : 'left'
    : 'up';

  // Palm facing estimate using 2D cross product of (indexMCP - wrist) x (pinkyMCP - wrist)
  const vIx = landmarks[5].x - wrist.x;
  const vIy = landmarks[5].y - wrist.y;
  const vPx = landmarks[17].x - wrist.x;
  const vPy = landmarks[17].y - wrist.y;
  const crossZ = vIx * vPy - vIy * vPx;
  const isLeft = String(handedness).toLowerCase() === 'left';
  const palmFacing = (isLeft ? -crossZ : crossZ) >= 0 ? 'forward' : 'inward';

  const indexPipAngle = angleDeg(landmarks[5], landmarks[6], landmarks[7]);
  const middlePipAngle = angleDeg(landmarks[9], landmarks[10], landmarks[11]);
  const isCurvedArc =
    !index &&
    !middle &&
    indexPipAngle > 95 &&
    indexPipAngle < 150 &&
    middlePipAngle > 95 &&
    middlePipAngle < 150 &&
    thumbIndexGap >= 0.34 &&
    thumbIndexGap <= 0.95;

  const indexHooked =
    !index &&
    !middle &&
    !ring &&
    !pinky &&
    indexTipToWrist > 0.98 &&
    middleTipToWrist < 0.88;

  const isClawE =
    !thumb &&
    !index &&
    !middle &&
    !ring &&
    !pinky &&
    indexTipToWrist >= 0.88 &&
    middleTipToWrist >= 0.88 &&
    indexTipToWrist <= 1.18;

  const dIndexPip = dist(landmarks[4], landmarks[6]) / palmSize;
  const dMiddlePip = dist(landmarks[4], landmarks[10]) / palmSize;
  const dRingPip = dist(landmarks[4], landmarks[14]) / palmSize;
  const minPipDist = Math.min(dIndexPip, dMiddlePip, dRingPip);

  const thumbNearIndexPip = minPipDist < 0.25 && dIndexPip <= dMiddlePip && dIndexPip <= dRingPip;
  const thumbNearMiddlePip = minPipDist < 0.25 && dMiddlePip < dIndexPip && dMiddlePip <= dRingPip;
  const thumbNearRingPip = minPipDist < 0.25 && dRingPip < dMiddlePip && dRingPip < dIndexPip;

  return {
    thumb,
    index,
    middle,
    ring,
    pinky,
    thumbIndexPinch,
    thumbMiddlePinch,
    thumbRingPinch,
    thumbPinkyPinch,
    allTipsPinched,
    thumbIndexGap,
    indexTipToWrist,
    middleTipToWrist,
    indexMiddleCrossed,
    indexMiddleSpread,
    fourFingerSpread,
    pointingSide,
    pointingDown,
    orientation,
    palmFacing,
    handedness,
    isCurvedArc,
    indexHooked,
    isClawE,
    thumbNearIndexPip,
    thumbNearMiddlePip,
    thumbNearRingPip,
    palmSize,
  };
}

export function classifyHandLandmarks(landmarks, mode = 'phrases', handedness = 'Right') {
  if (!landmarks || landmarks.length < 21) {
    return { sign: null, confidence: 0, features: null };
  }

  const f = extractHandFeatures(landmarks, handedness);
  if (f.palmSize < 0.02) {
    return { sign: null, confidence: 0.15, features: f };
  }
  const { thumb: t, index: i, middle: m, ring: r, pinky: p } = f;

  if (mode === 'numbers') {
    if (
      (f.thumbIndexPinch && f.thumbMiddlePinch && !r && !p && f.indexTipToWrist > 0.9) ||
      (f.isCurvedArc && f.thumbIndexGap < 0.36)
    ) {
      return { sign: '0', confidence: 0.9, features: f };
    }
    if (f.thumbIndexPinch && m && r && p) {
      return { sign: '9', confidence: 0.91, features: f };
    }
    if (f.thumbMiddlePinch && i && !m && r && p) {
      return { sign: '8', confidence: 0.9, features: f };
    }
    if (f.thumbRingPinch && i && m && !r && p) {
      return { sign: '7', confidence: 0.9, features: f };
    }
    if (f.thumbPinkyPinch && i && m && r && !p) {
      return { sign: '6', confidence: 0.9, features: f };
    }
    if (t && i && m && r && p) {
      return { sign: '5', confidence: 0.94, features: f };
    }
    if (!t && i && m && r && p) {
      return { sign: '4', confidence: 0.93, features: f };
    }
    if (t && i && m && !r && !p) {
      return { sign: '3', confidence: 0.92, features: f };
    }
    if (!t && i && m && !r && !p) {
      return { sign: '2', confidence: 0.93, features: f };
    }
    if (!t && i && !m && !r && !p) {
      return { sign: '1', confidence: 0.93, features: f };
    }
    return { sign: null, confidence: 0.4, features: f };
  }

  if (mode === 'alphabet') {
    if (f.isCurvedArc && !r && !p) return { sign: 'C', confidence: 0.88, features: f };
    if (f.indexHooked) return { sign: 'X', confidence: 0.88, features: f };
    if (
      f.thumbIndexPinch &&
      f.thumbMiddlePinch &&
      !r &&
      !p &&
      f.indexTipToWrist > 0.92 &&
      f.middleTipToWrist > 0.92
    ) {
      return { sign: 'O', confidence: 0.89, features: f };
    }
    if (!i && !m && !r && !p) {
      if (t) return { sign: 'A', confidence: 0.9, features: f };
      if (f.isClawE) return { sign: 'E', confidence: 0.87, features: f };
      if (f.thumbNearRingPip) return { sign: 'M', confidence: 0.86, features: f };
      if (f.thumbNearMiddlePip) return { sign: 'N', confidence: 0.86, features: f };
      if (f.thumbNearIndexPip) return { sign: 'T', confidence: 0.86, features: f };
      return { sign: 'S', confidence: 0.89, features: f };
    }
    if (!t && i && m && r && p && f.fourFingerSpread < 0.36) {
      return { sign: 'B', confidence: 0.92, features: f };
    }
    if (f.thumbIndexPinch && m && r && p) {
      return { sign: 'F', confidence: 0.91, features: f };
    }
    if (t && i && !m && !r && !p) {
      return { sign: f.pointingDown ? 'Q' : 'L', confidence: 0.92, features: f };
    }
    if (t && i && m && !r && !p) {
      return { sign: f.pointingDown ? 'P' : 'K', confidence: 0.88, features: f };
    }
    if (t && !i && !m && !r && p) {
      return { sign: 'Y', confidence: 0.92, features: f };
    }
    if (!t && i && m && r && !p) {
      return { sign: 'W', confidence: 0.91, features: f };
    }
    if (!t && i && m && !r && !p) {
      if (f.pointingSide) return { sign: 'H', confidence: 0.9, features: f };
      if (f.indexMiddleCrossed) return { sign: 'R', confidence: 0.88, features: f };
      return { sign: f.indexMiddleSpread ? 'V' : 'U', confidence: 0.9, features: f };
    }
    if (!t && i && !m && !r && !p) {
      if (f.pointingDown) return { sign: 'Z', confidence: 0.86, features: f };
      if (f.pointingSide) return { sign: 'G', confidence: 0.9, features: f };
      return { sign: 'D', confidence: 0.89, features: f };
    }
    if (!t && !i && !m && !r && p) {
      return { sign: f.pointingSide ? 'J' : 'I', confidence: 0.9, features: f };
    }
    if (f.thumbIndexPinch && !m && !r && !p) {
      return { sign: 'O', confidence: 0.87, features: f };
    }
    if (t && i && m && r && p) {
      return { sign: f.fourFingerSpread < 0.27 ? 'C' : '5', confidence: 0.82, features: f };
    }
    return { sign: null, confidence: 0.4, features: f };
  }

  // Phrases & Daily Needs mode
  if (f.isCurvedArc && !r && !p) {
    return { sign: 'Drink Water', confidence: 0.91, features: f };
  }
  if (f.allTipsPinched && !p) {
    return { sign: 'Eat Food', confidence: 0.91, features: f };
  }
  if (f.thumbIndexPinch && !m && !r && p) {
    return { sign: 'Take Tea', confidence: 0.91, features: f };
  }
  if (t && i && !m && !r && p) {
    return { sign: 'I Love You', confidence: 0.96, features: f };
  }
  if (f.thumbIndexPinch && m && r && p) {
    return { sign: 'OK', confidence: 0.93, features: f };
  }
  if (i && m && r && p && f.pointingSide) {
    return { sign: 'Thank You', confidence: 0.91, features: f };
  }
  if (t && i && m && r && p && f.fourFingerSpread >= 0.26) {
    return { sign: 'Hello', confidence: 0.95, features: f };
  }
  if (!t && i && m && r && p) {
    return { sign: 'Stop', confidence: 0.91, features: f };
  }
  if (!t && i && m && r && !p) {
    return { sign: 'Washroom', confidence: 0.9, features: f };
  }
  if (!t && i && m && !r && !p && f.pointingSide) {
    return { sign: 'Sleep', confidence: 0.9, features: f };
  }
  if (!t && i && m && !r && !p) {
    return { sign: 'Peace', confidence: 0.93, features: f };
  }
  if (t && i && !m && !r && !p) {
    return { sign: 'Home', confidence: 0.91, features: f };
  }
  if (t && !i && !m && !r && p) {
    return { sign: 'Call Me', confidence: 0.92, features: f };
  }
  if (!t && !i && !m && !r && p) {
    return { sign: 'Medicine', confidence: 0.9, features: f };
  }
  if (t && !i && !m && !r && !p) {
    return { sign: 'Help', confidence: 0.91, features: f };
  }
  if (
    f.thumbIndexPinch &&
    f.thumbMiddlePinch &&
    !r &&
    !p &&
    f.indexTipToWrist > 0.92 &&
    f.middleTipToWrist > 0.92
  ) {
    return { sign: 'No', confidence: 0.9, features: f };
  }
  if (f.thumbIndexPinch && !m && !r && !p && f.indexTipToWrist > 0.92) {
    return { sign: 'Money', confidence: 0.89, features: f };
  }
  if (!t && !i && !m && !r && !p) {
    return { sign: 'Yes', confidence: 0.9, features: f };
  }
  if (t && i && m && !r && !p) {
    return { sign: 'Three', confidence: 0.9, features: f };
  }
  if (!t && i && !m && !r && !p) {
    return { sign: 'One', confidence: 0.91, features: f };
  }

  return { sign: null, confidence: 0.35, features: f };
}

export function classifyTwoHandSigns(hands = [], handednesses = []) {
  if (!hands || hands.length < 2) {
    return { sign: null, confidence: 0 };
  }

  const h1 = hands[0];
  const h2 = hands[1];
  if (!h1 || !h2 || h1.length < 21 || h2.length < 21) {
    return { sign: null, confidence: 0 };
  }

  const f1 = extractHandFeatures(h1, handednesses[0] || 'Left');
  const f2 = extractHandFeatures(h2, handednesses[1] || 'Right');

  const wristDist = dist(h1[0], h2[0]);
  const indexTipDist = dist(h1[8], h2[8]);
  const middleTipDist = dist(h1[12], h2[12]);
  const avgPalm = Math.max((f1.palmSize + f2.palmSize) / 2, 0.05);
  const normWristDist = wristDist / avgPalm;
  const normTipDist = middleTipDist / avgPalm;

  const bothFists =
    !f1.index && !f1.middle && !f1.ring && !f1.pinky &&
    !f2.index && !f2.middle && !f2.ring && !f2.pinky;
  const bothFourUp =
    f1.index && f1.middle && f1.ring && f1.pinky &&
    f2.index && f2.middle && f2.ring && f2.pinky;
  const bothIndexOnly =
    f1.index && !f1.middle && !f1.ring && !f1.pinky &&
    f2.index && !f2.middle && !f2.ring && !f2.pinky;

  // 1. Together / Meet: both fists brought close together
  if (bothFists && normWristDist < 1.35) {
    return { sign: 'Together / Meet', confidence: 0.91 };
  }

  // 2. More: both pinched hands touching fingertips
  if (f1.allTipsPinched && f2.allTipsPinched && normTipDist < 0.75) {
    return { sign: 'More', confidence: 0.9 };
  }

  // 3. House / Roof: fingertips touching at top while wrists are wider apart
  if (bothFourUp && normTipDist < 0.65 && normWristDist > 1.1) {
    return { sign: 'House / Roof', confidence: 0.9 };
  }

  // 4. Open Book / Read: both flat hands side by side facing upward/sideways
  if (bothFourUp && normWristDist < 1.4 && f1.pointingSide && f2.pointingSide) {
    return { sign: 'Open Book / Read', confidence: 0.89 };
  }

  // 5. Same / Equal: both index fingers parallel near each other
  if (bothIndexOnly && indexTipDist / avgPalm < 0.9 && normWristDist < 1.3) {
    return { sign: 'Same / Equal', confidence: 0.9 };
  }

  // 6. Help / Support: one flat palm supporting the other fist/thumbs-up
  const oneFistOneFlat =
    ((!f1.index && !f1.middle && !f1.ring && !f1.pinky) &&
      (f2.index && f2.middle && f2.ring && f2.pinky)) ||
    ((!f2.index && !f2.middle && !f2.ring && !f2.pinky) &&
      (f1.index && f1.middle && f1.ring && f1.pinky));
  if (oneFistOneFlat && normWristDist < 1.55) {
    return { sign: 'Help / Support', confidence: 0.89 };
  }

  // 7. Family / Circle: both curved C/O arcs close together
  if (f1.isCurvedArc && f2.isCurvedArc && normWristDist < 1.8) {
    return { sign: 'Family / Circle', confidence: 0.88 };
  }

  // 8. Big / Huge: both open palms held wide apart
  if (bothFourUp && normWristDist > 2.6) {
    return { sign: 'Big / Huge', confidence: 0.89 };
  }

  // 9. Stop Both: both flat upright palms facing forward
  if (bothFourUp && !f1.pointingSide && !f2.pointingSide && normWristDist >= 1.2) {
    return { sign: 'Stop Both', confidence: 0.89 };
  }

  return { sign: null, confidence: 0 };
}

export function drawHandSkeleton(ctx, landmarks, width, height, { accent = '#14b8a6' } = {}) {
  if (!landmarks || landmarks.length < 21) return;

  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.lineCap = 'round';

  for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
    const a = landmarks[startIdx];
    const b = landmarks[endIdx];
    ctx.beginPath();
    ctx.moveTo(a.x * width, a.y * height);
    ctx.lineTo(b.x * width, b.y * height);
    ctx.stroke();
  }

  const fingerTips = new Set([4, 8, 12, 16, 20]);
  landmarks.forEach((pt, idx) => {
    const x = pt.x * width;
    const y = pt.y * height;
    ctx.beginPath();
    ctx.arc(x, y, fingerTips.has(idx) ? 6 : 4, 0, Math.PI * 2);
    ctx.fillStyle = fingerTips.has(idx) ? '#38bdf8' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();
  });

  ctx.restore();
}

function rotateLandmarks(points, deg, cx = 0.48, cy = 0.62) {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return points.map((pt) => {
    const dx = pt.x - cx;
    const dy = pt.y - cy;
    return {
      x: cx + dx * cos - dy * sin,
      y: cy + dx * sin + dy * cos,
      z: pt.z || 0,
    };
  });
}

export function generateSimulatedLandmarks(poseName) {
  const wrist = { x: 0.5, y: 0.82, z: 0 };

  const baseMcps = {
    thumb: { x: 0.41, y: 0.69, z: 0 },
    index: { x: 0.44, y: 0.56, z: 0 },
    middle: { x: 0.5, y: 0.55, z: 0 },
    ring: { x: 0.56, y: 0.56, z: 0 },
    pinky: { x: 0.62, y: 0.59, z: 0 },
  };

  const buildFinger = (mcp, angleRad, extended, length = 0.24) => {
    if (extended) {
      const dx = Math.sin(angleRad);
      const dy = -Math.cos(angleRad);
      return [
        mcp,
        { x: mcp.x + dx * length * 0.38, y: mcp.y + dy * length * 0.38, z: 0 },
        { x: mcp.x + dx * length * 0.7, y: mcp.y + dy * length * 0.7, z: 0 },
        { x: mcp.x + dx * length, y: mcp.y + dy * length, z: 0 },
      ];
    }
    return [
      mcp,
      { x: mcp.x, y: mcp.y - 0.05, z: -0.01 },
      { x: mcp.x, y: mcp.y + 0.015, z: -0.02 },
      { x: mcp.x, y: mcp.y + 0.055, z: -0.02 },
    ];
  };

  const map = {
    Hello: { t: 1, i: 1, m: 1, r: 1, p: 1, spread: 0.2 },
    'Thank You': { t: 0, i: 1, m: 1, r: 1, p: 1, spread: 0.04, rotate: -80 },
    'Drink Water': { t: 0, i: 0, m: 0, r: 0, p: 0, curvedC: true },
    'Eat Food': { t: 0, i: 0, m: 0, r: 0, p: 0, eatPinch: true },
    'Take Tea': { t: 0, i: 0, m: 0, r: 0, p: 1, pinchIndex: true, spread: 0.12 },
    Yes: { t: 0, i: 0, m: 0, r: 0, p: 0, spread: 0.05 },
    No: { t: 0, i: 1, m: 1, r: 0, p: 0, pinchMiddle: true },
    OK: { t: 0, i: 0, m: 1, r: 1, p: 1, pinchIndex: true },
    Stop: { t: 0, i: 1, m: 1, r: 1, p: 1, spread: 0.04 },
    Help: { t: 1, i: 0, m: 0, r: 0, p: 0, spread: 0.1 },
    Washroom: { t: 0, i: 1, m: 1, r: 1, p: 0, spread: 0.14 },
    Sleep: { t: 0, i: 1, m: 1, r: 0, p: 0, spread: 0.06, rotate: -80 },
    Medicine: { t: 0, i: 0, m: 0, r: 0, p: 1, spread: 0.08 },
    Money: { t: 0, i: 0, m: 0, r: 0, p: 0, pinchIndex: true },
    Home: { t: 1, i: 1, m: 0, r: 0, p: 0, spread: 0.16 },
    'I Love You': { t: 1, i: 1, m: 0, r: 0, p: 1, spread: 0.14 },
    Peace: { t: 0, i: 1, m: 1, r: 0, p: 0, spread: 0.22 },
    One: { t: 0, i: 1, m: 0, r: 0, p: 0, spread: 0.08 },
    Three: { t: 1, i: 1, m: 1, r: 0, p: 0, spread: 0.14 },
    'Call Me': { t: 1, i: 0, m: 0, r: 0, p: 1, spread: 0.15 },

    A: { t: 1, i: 0, m: 0, r: 0, p: 0, spread: 0.1 },
    B: { t: 0, i: 1, m: 1, r: 1, p: 1, spread: 0.04 },
    C: { t: 0, i: 0, m: 0, r: 0, p: 0, curvedC: true },
    D: { t: 0, i: 1, m: 0, r: 0, p: 0, spread: 0.08 },
    E: { t: 0, i: 0, m: 0, r: 0, p: 0, clawE: true },
    F: { t: 0, i: 0, m: 1, r: 1, p: 1, pinchIndex: true },
    G: { t: 0, i: 1, m: 0, r: 0, p: 0, spread: 0.08, rotate: -80 },
    H: { t: 0, i: 1, m: 1, r: 0, p: 0, spread: 0.04, rotate: -80 },
    I: { t: 0, i: 0, m: 0, r: 0, p: 1, spread: 0.08 },
    J: { t: 0, i: 0, m: 0, r: 0, p: 1, spread: 0.08, rotate: -80 },
    K: { t: 1, i: 1, m: 1, r: 0, p: 0, spread: 0.16 },
    L: { t: 1, i: 1, m: 0, r: 0, p: 0, spread: 0.16 },
    M: { t: 0, i: 0, m: 0, r: 0, p: 0, thumbUnder: 'ring' },
    N: { t: 0, i: 0, m: 0, r: 0, p: 0, thumbUnder: 'middle' },
    O: { t: 0, i: 1, m: 1, r: 0, p: 0, pinchMiddle: true },
    P: { t: 1, i: 1, m: 1, r: 0, p: 0, spread: 0.16, rotate: 165 },
    Q: { t: 1, i: 1, m: 0, r: 0, p: 0, spread: 0.16, rotate: 165 },
    R: { t: 0, i: 1, m: 1, r: 0, p: 0, crossedR: true },
    S: { t: 0, i: 0, m: 0, r: 0, p: 0, spread: 0.05 },
    T: { t: 0, i: 0, m: 0, r: 0, p: 0, thumbUnder: 'index' },
    U: { t: 0, i: 1, m: 1, r: 0, p: 0, spread: 0.05 },
    V: { t: 0, i: 1, m: 1, r: 0, p: 0, spread: 0.24 },
    W: { t: 0, i: 1, m: 1, r: 1, p: 0, spread: 0.14 },
    X: { t: 0, i: 0, m: 0, r: 0, p: 0, hookX: true },
    Y: { t: 1, i: 0, m: 0, r: 0, p: 1, spread: 0.15 },
    Z: { t: 0, i: 1, m: 0, r: 0, p: 0, spread: 0.08, rotate: 165 },

    0: { t: 0, i: 1, m: 1, r: 0, p: 0, pinchMiddle: true },
    1: { t: 0, i: 1, m: 0, r: 0, p: 0, spread: 0.08 },
    2: { t: 0, i: 1, m: 1, r: 0, p: 0, spread: 0.22 },
    3: { t: 1, i: 1, m: 1, r: 0, p: 0, spread: 0.14 },
    4: { t: 0, i: 1, m: 1, r: 1, p: 1, spread: 0.12 },
    5: { t: 1, i: 1, m: 1, r: 1, p: 1, spread: 0.2 },
    6: { t: 0, i: 1, m: 1, r: 1, p: 0, pinchPinky: true, spread: 0.14 },
    7: { t: 0, i: 1, m: 1, r: 0, p: 1, pinchRing: true, spread: 0.14 },
    8: { t: 0, i: 1, m: 0, r: 1, p: 1, pinchMiddleOnly: true, spread: 0.14 },
    9: { t: 0, i: 0, m: 1, r: 1, p: 1, pinchIndex: true },
  };

  const cfg = map[poseName] || map.Hello;
  const sp = cfg.spread ?? 0.12;

  let thumbChain;
  if (cfg.t) {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.33, y: 0.63, z: 0 },
      { x: 0.25, y: 0.56, z: 0 },
    ];
  } else if (cfg.curvedC) {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.35, y: 0.62, z: 0 },
      { x: 0.32, y: 0.54, z: 0 },
    ];
  } else if (cfg.eatPinch) {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.46, y: 0.59, z: 0 },
      { x: 0.49, y: 0.51, z: 0 },
    ];
  } else if (cfg.pinchIndex || cfg.pinchMiddle) {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.42, y: 0.61, z: 0 },
      { x: 0.44, y: 0.53, z: 0 },
    ];
  } else if (cfg.thumbUnder === 'index') {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.43, y: 0.6, z: 0 },
      { x: 0.44, y: 0.52, z: 0 },
    ];
  } else if (cfg.thumbUnder === 'middle') {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.47, y: 0.6, z: 0 },
      { x: 0.5, y: 0.51, z: 0 },
    ];
  } else if (cfg.thumbUnder === 'ring') {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.5, y: 0.6, z: 0 },
      { x: 0.56, y: 0.52, z: 0 },
    ];
  } else {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.52, y: 0.68, z: 0 },
      { x: 0.59, y: 0.68, z: 0 },
    ];
  }

  let indexChain = buildFinger(baseMcps.index, -sp * 1.2, Boolean(cfg.i), 0.24);
  let middleChain = buildFinger(
    baseMcps.middle,
    cfg.i && cfg.m ? (cfg.spread > 0.15 ? 0.12 : 0.04) : 0,
    Boolean(cfg.m),
    0.26
  );
  let ringChain = buildFinger(baseMcps.ring, sp * 0.9, Boolean(cfg.r), 0.24);
  let pinkyChain = buildFinger(baseMcps.pinky, sp * 1.8, Boolean(cfg.p), 0.2);

  if (cfg.pinchMiddleOnly) {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.47, y: 0.61, z: 0 },
      { x: 0.495, y: 0.54, z: 0 },
    ];
    middleChain = [
      baseMcps.middle,
      { x: 0.5, y: 0.46, z: 0 },
      { x: 0.5, y: 0.5, z: 0 },
      { x: 0.5, y: 0.545, z: 0 },
    ];
  }

  if (cfg.pinchRing) {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.5, y: 0.61, z: 0 },
      { x: 0.545, y: 0.545, z: 0 },
    ];
    ringChain = [
      baseMcps.ring,
      { x: 0.56, y: 0.47, z: 0 },
      { x: 0.555, y: 0.51, z: 0 },
      { x: 0.55, y: 0.55, z: 0 },
    ];
  }

  if (cfg.pinchPinky) {
    thumbChain = [
      { x: 0.44, y: 0.76, z: 0 },
      baseMcps.thumb,
      { x: 0.54, y: 0.62, z: 0 },
      { x: 0.605, y: 0.555, z: 0 },
    ];
    pinkyChain = [
      baseMcps.pinky,
      { x: 0.62, y: 0.5, z: 0 },
      { x: 0.615, y: 0.53, z: 0 },
      { x: 0.61, y: 0.56, z: 0 },
    ];
  }

  if (cfg.crossedR) {
    indexChain = buildFinger(baseMcps.index, 0.1, true, 0.24);
    middleChain = buildFinger(baseMcps.middle, -0.09, true, 0.25);
  }

  if (cfg.hookX) {
    indexChain = [
      baseMcps.index,
      { x: 0.44, y: 0.44, z: 0 },
      { x: 0.47, y: 0.46, z: 0 },
      { x: 0.49, y: 0.51, z: 0 },
    ];
  }

  if (cfg.clawE) {
    indexChain = [
      baseMcps.index,
      { x: 0.44, y: 0.46, z: 0 },
      { x: 0.44, y: 0.52, z: 0 },
      { x: 0.44, y: 0.57, z: 0 },
    ];
    middleChain = [
      baseMcps.middle,
      { x: 0.5, y: 0.45, z: 0 },
      { x: 0.5, y: 0.51, z: 0 },
      { x: 0.5, y: 0.56, z: 0 },
    ];
  }

  if (cfg.curvedC) {
    indexChain = [
      baseMcps.index,
      { x: 0.43, y: 0.46, z: 0 },
      { x: 0.38, y: 0.42, z: 0 },
      { x: 0.34, y: 0.43, z: 0 },
    ];
    middleChain = [
      baseMcps.middle,
      { x: 0.48, y: 0.45, z: 0 },
      { x: 0.43, y: 0.41, z: 0 },
      { x: 0.39, y: 0.43, z: 0 },
    ];
  }

  if (cfg.eatPinch) {
    indexChain = [
      baseMcps.index,
      { x: 0.45, y: 0.46, z: 0 },
      { x: 0.47, y: 0.47, z: 0 },
      { x: 0.485, y: 0.5, z: 0 },
    ];
    middleChain = [
      baseMcps.middle,
      { x: 0.5, y: 0.45, z: 0 },
      { x: 0.5, y: 0.47, z: 0 },
      { x: 0.495, y: 0.505, z: 0 },
    ];
    ringChain = [
      baseMcps.ring,
      { x: 0.55, y: 0.46, z: 0 },
      { x: 0.53, y: 0.48, z: 0 },
      { x: 0.505, y: 0.51, z: 0 },
    ];
  }

  if (cfg.pinchIndex) {
    indexChain = [
      baseMcps.index,
      { x: 0.43, y: 0.48, z: 0 },
      { x: 0.43, y: 0.51, z: 0 },
      { x: 0.445, y: 0.535, z: 0 },
    ];
  }

  if (cfg.pinchMiddle) {
    indexChain = [
      baseMcps.index,
      { x: 0.43, y: 0.46, z: 0 },
      { x: 0.43, y: 0.49, z: 0 },
      { x: 0.44, y: 0.53, z: 0 },
    ];
    middleChain = [
      baseMcps.middle,
      { x: 0.47, y: 0.46, z: 0 },
      { x: 0.46, y: 0.49, z: 0 },
      { x: 0.45, y: 0.535, z: 0 },
    ];
  }

  const allPoints = [wrist, ...thumbChain, ...indexChain, ...middleChain, ...ringChain, ...pinkyChain];
  return cfg.rotate ? rotateLandmarks(allPoints, cfg.rotate) : allPoints;
}

/**
 * Lightweight Geometric Stroke Recognizer for Air-Writing & Hand-Write Pad (A-Z, 0-9).
 * Uses resampling, rotation-preserving scaling/translation normalization, and
 * template distance scoring so users can write letters by hand in air or on pad.
 */

function resample(points, n = 32) {
  if (points.length === 0) return [];
  if (points.length === 1) return Array.from({ length: n }, () => ({ ...points[0] }));

  let totalLen = 0;
  for (let i = 1; i < points.length; i++) {
    totalLen += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  if (totalLen < 1e-5) {
    return Array.from({ length: n }, () => ({ ...points[0] }));
  }

  const interval = totalLen / (n - 1);
  const resampled = [{ x: points[0].x, y: points[0].y }];
  let accum = 0;
  const src = points.map((p) => ({ x: p.x, y: p.y }));

  for (let i = 1; i < src.length; i++) {
    const d = Math.hypot(src[i].x - src[i - 1].x, src[i].y - src[i - 1].y);
    if (accum + d >= interval) {
      const t = (interval - accum) / d;
      const qx = src[i - 1].x + t * (src[i].x - src[i - 1].x);
      const qy = src[i - 1].y + t * (src[i].y - src[i - 1].y);
      const q = { x: qx, y: qy };
      resampled.push(q);
      src.splice(i, 0, q);
      accum = 0;
    } else {
      accum += d;
    }
  }
  while (resampled.length < n) {
    resampled.push({ ...src[src.length - 1] });
  }
  return resampled.slice(0, n);
}

function normalizePoints(points) {
  const rs = resample(points, 32);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of rs) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const w = Math.max(maxX - minX, 0.08);
  const h = Math.max(maxY - minY, 0.08);
  const scale = Math.max(w, h);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  return rs.map((p) => ({
    x: (p.x - cx) / scale,
    y: (p.y - cy) / scale,
  }));
}

function pathDist(a, b) {
  let sum = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    sum += Math.hypot(a[i].x - b[i].x, a[i].y - b[i].y);
  }
  return sum / a.length;
}

const RAW_TEMPLATES = {
  A: [[0.5, 0.05], [0.15, 0.95], [0.5, 0.05], [0.85, 0.95], [0.28, 0.6], [0.72, 0.6]],
  B: [[0.2, 0.05], [0.2, 0.95], [0.2, 0.05], [0.75, 0.25], [0.2, 0.5], [0.8, 0.72], [0.2, 0.95]],
  C: [[0.82, 0.18], [0.45, 0.05], [0.15, 0.35], [0.15, 0.68], [0.45, 0.95], [0.82, 0.82]],
  D: [[0.2, 0.05], [0.2, 0.95], [0.2, 0.05], [0.75, 0.25], [0.82, 0.55], [0.65, 0.88], [0.2, 0.95]],
  E: [[0.8, 0.08], [0.2, 0.08], [0.2, 0.5], [0.68, 0.5], [0.2, 0.5], [0.2, 0.92], [0.8, 0.92]],
  F: [[0.8, 0.08], [0.2, 0.08], [0.2, 0.95], [0.2, 0.5], [0.68, 0.5]],
  G: [[0.82, 0.2], [0.45, 0.05], [0.15, 0.45], [0.35, 0.92], [0.82, 0.85], [0.82, 0.55], [0.52, 0.55]],
  H: [[0.2, 0.05], [0.2, 0.95], [0.2, 0.5], [0.8, 0.5], [0.8, 0.05], [0.8, 0.95]],
  I: [[0.5, 0.05], [0.5, 0.95]],
  J: [[0.7, 0.05], [0.7, 0.78], [0.48, 0.95], [0.22, 0.78]],
  K: [[0.2, 0.05], [0.2, 0.95], [0.2, 0.52], [0.8, 0.08], [0.2, 0.52], [0.82, 0.95]],
  L: [[0.2, 0.05], [0.2, 0.92], [0.85, 0.92]],
  M: [[0.15, 0.95], [0.15, 0.05], [0.5, 0.55], [0.85, 0.05], [0.85, 0.95]],
  N: [[0.18, 0.95], [0.18, 0.05], [0.82, 0.95], [0.82, 0.05]],
  O: [[0.5, 0.06], [0.15, 0.35], [0.15, 0.68], [0.5, 0.94], [0.85, 0.68], [0.85, 0.35], [0.5, 0.06]],
  P: [[0.2, 0.95], [0.2, 0.05], [0.75, 0.15], [0.75, 0.45], [0.2, 0.52]],
  Q: [[0.5, 0.06], [0.15, 0.4], [0.45, 0.9], [0.82, 0.5], [0.5, 0.06], [0.6, 0.65], [0.9, 0.95]],
  R: [[0.2, 0.95], [0.2, 0.05], [0.75, 0.18], [0.2, 0.5], [0.82, 0.95]],
  S: [[0.8, 0.15], [0.45, 0.05], [0.18, 0.25], [0.5, 0.5], [0.82, 0.75], [0.45, 0.95], [0.15, 0.82]],
  T: [[0.15, 0.08], [0.85, 0.08], [0.5, 0.08], [0.5, 0.95]],
  U: [[0.18, 0.08], [0.18, 0.78], [0.5, 0.95], [0.82, 0.78], [0.82, 0.08]],
  V: [[0.15, 0.08], [0.5, 0.94], [0.85, 0.08]],
  W: [[0.1, 0.08], [0.3, 0.92], [0.5, 0.45], [0.7, 0.92], [0.9, 0.08]],
  X: [[0.15, 0.08], [0.85, 0.92], [0.5, 0.5], [0.85, 0.08], [0.15, 0.92]],
  Y: [[0.15, 0.08], [0.5, 0.5], [0.85, 0.08], [0.5, 0.5], [0.5, 0.95]],
  Z: [[0.15, 0.08], [0.85, 0.08], [0.15, 0.92], [0.85, 0.92]],
  '1': [[0.35, 0.22], [0.5, 0.06], [0.5, 0.95]],
  '2': [[0.2, 0.25], [0.5, 0.06], [0.8, 0.28], [0.2, 0.92], [0.85, 0.92]],
  '3': [[0.2, 0.12], [0.75, 0.12], [0.45, 0.48], [0.8, 0.75], [0.2, 0.9]],
  '4': [[0.7, 0.06], [0.18, 0.65], [0.88, 0.65], [0.7, 0.06], [0.7, 0.95]],
  '5': [[0.8, 0.08], [0.22, 0.08], [0.22, 0.46], [0.78, 0.55], [0.78, 0.85], [0.2, 0.92]],
  '7': [[0.15, 0.08], [0.85, 0.08], [0.35, 0.95]],
  '8': [[0.5, 0.06], [0.2, 0.28], [0.8, 0.72], [0.5, 0.94], [0.2, 0.72], [0.8, 0.28], [0.5, 0.06]],
};

const NORMALIZED_TEMPLATES = Object.entries(RAW_TEMPLATES).map(([char, pts]) => ({
  char,
  norm: normalizePoints(pts.map(([x, y]) => ({ x, y }))),
}));

export function recognizeHandwrittenStroke(strokes) {
  const flatPoints = Array.isArray(strokes?.[0]) ? strokes.flat() : strokes || [];
  if (flatPoints.length < 2) {
    return { char: null, confidence: 0, candidates: [] };
  }

  // Check bounding box aspect ratio for vertical 'I' vs wide '-'
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of flatPoints) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const width = maxX - minX;
  const height = maxY - minY;
  if (height > 0.08 && width < height * 0.22) {
    return {
      char: 'I',
      confidence: 0.9,
      candidates: [{ char: 'I', confidence: 0.9 }, { char: '1', confidence: 0.82 }, { char: 'L', confidence: 0.65 }],
    };
  }

  const normInput = normalizePoints(flatPoints);
  const scored = NORMALIZED_TEMPLATES.map(({ char, norm }) => {
    const d = pathDist(normInput, norm);
    const score = Math.max(0, Math.min(0.99, 1 - d / 1.15));
    return { char, confidence: Number(score.toFixed(2)) };
  }).sort((a, b) => b.confidence - a.confidence);

  return {
    char: scored[0]?.confidence >= 0.42 ? scored[0].char : null,
    confidence: scored[0]?.confidence || 0,
    candidates: scored.slice(0, 4),
  };
}

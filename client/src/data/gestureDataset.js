/**
 * Labeled Holistic Temporal Sequence Dataset for SignSense AI
 * Each sample is a [T=16, F=20] sequence combining left/right hands, arms, head, torso, and face cues.
 * Includes left-handed and right-handed variations, speed warps, phase shifts, and sensor noise.
 */

export const SEQUENCE_LENGTH = 16;
export const FEATURE_DIM = 20;

export const SEQUENCE_CLASSES = [
  'Wave Hello',
  'Come Here',
  'Stop / Push Away',
  'Clap / Bravo',
  'Yes (Head Nod)',
  'No (Head Shake)',
  'Thank You',
  'Namaste / Prayer Hands',
  'Drink Water',
  'Eat Food',
  'Both Hands Raised',
  'Hands on Head',
  'Hands on Stomach',
  'Arms Wide Open',
  'Shrug / Question',
  'Calm / Neutral',
];

function createSeededRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(v, lo = -2, hi = 2) {
  return Math.max(lo, Math.min(hi, v));
}

function generateSequenceForClass(clsName, rng, mirrorHandedness = false) {
  const amp = 0.85 + rng() * 0.35;
  const phase = rng() * Math.PI * 2;
  const freq = 1.6 + rng() * 0.9;
  const noise = () => (rng() - 0.5) * 0.08;
  const frames = [];

  for (let t = 0; t < SEQUENCE_LENGTH; t++) {
    const u = t / (SEQUENCE_LENGTH - 1); // 0..1
    const wave = Math.sin(u * Math.PI * 2 * freq + phase);
    const cosWave = Math.cos(u * Math.PI * 2 * freq + phase);

    // Base neutral holistic posture (20 features)
    // [0:lX, 1:lY, 2:rX, 3:rY, 4:span, 5:dist, 6:lVx, 7:lVy, 8:rVx, 9:rVy,
    //  10:lElbow, 11:rElbow, 12:hPitch, 13:hYaw, 14:hRoll, 15:hVx, 16:hVy, 17:lean, 18:brow, 19:mouth]
    let f = [
      0.55, 0.8,   // left wrist relaxed
      -0.55, 0.8,  // right wrist relaxed
      1.1, 1.1,    // wrist span, wrist dist
      0, 0, 0, 0,  // velocities
      0.88, 0.88,  // elbow angles (normalized 0..1 -> 158 deg)
      0.55, 0, 0,  // head pitch, yaw, roll
      0, 0,        // head velocities
      0,           // torso lean
      0.08, 0.05,  // browUp, mouth
    ];

    switch (clsName) {
      case 'Wave Hello': {
        f[2] = -0.78 + wave * 0.24 * amp;
        f[3] = -0.68 + cosWave * 0.05;
        f[8] = cosWave * 0.45 * amp;
        f[11] = 0.55;
        f[19] = 0.45; // friendly smile
        break;
      }
      case 'Come Here': {
        // Arm extends forward/out then pulls inward toward chest repeatedly
        const pull = Math.sin(u * Math.PI * 3 + phase);
        f[2] = -0.35 + pull * 0.12;
        f[3] = 0.05 - pull * 0.28 * amp;
        f[9] = -Math.cos(u * Math.PI * 3 + phase) * 0.42 * amp;
        f[11] = 0.45 + pull * 0.18;
        break;
      }
      case 'Stop / Push Away': {
        // Both hands move outward/upward to chest/forward stop
        f[0] = 0.35 + u * 0.35 * amp;
        f[2] = -0.35 - u * 0.35 * amp;
        f[1] = 0.15 - u * 0.25;
        f[3] = 0.15 - u * 0.25;
        f[6] = 0.3 * amp;
        f[8] = -0.3 * amp;
        f[10] = 0.5 + u * 0.3;
        f[11] = 0.5 + u * 0.3;
        f[18] = -0.25; // furrowed
        break;
      }
      case 'Clap / Bravo': {
        const clap = Math.abs(Math.sin(u * Math.PI * 2.5 + phase));
        const d = 0.06 + clap * 0.45 * amp;
        f[0] = d * 0.5;
        f[2] = -d * 0.5;
        f[1] = 0.28;
        f[3] = 0.28;
        f[4] = d;
        f[5] = d;
        f[6] = -Math.cos(u * Math.PI * 2.5 + phase) * 0.38;
        f[8] = Math.cos(u * Math.PI * 2.5 + phase) * 0.38;
        f[10] = 0.48;
        f[11] = 0.48;
        f[19] = 0.6;
        break;
      }
      case 'Yes (Head Nod)': {
        const nod = Math.sin(u * Math.PI * 2.8 + phase);
        f[12] = 0.5 + nod * 0.26 * amp;
        f[16] = Math.cos(u * Math.PI * 2.8 + phase) * 0.48 * amp;
        f[19] = 0.25;
        break;
      }
      case 'No (Head Shake)': {
        const shake = Math.sin(u * Math.PI * 3.0 + phase);
        f[13] = shake * 0.34 * amp;
        f[15] = Math.cos(u * Math.PI * 3.0 + phase) * 0.52 * amp;
        f[18] = -0.2;
        break;
      }
      case 'Thank You': {
        // Hand moves from chin/mouth outward and slightly down
        f[2] = -0.08 - u * 0.28 * amp;
        f[3] = -0.22 + u * 0.38 * amp;
        f[8] = -0.24 * amp;
        f[9] = 0.32 * amp;
        f[11] = 0.42 + u * 0.32;
        f[19] = 0.5;
        break;
      }
      case 'Namaste / Prayer Hands': {
        f[0] = 0.06;
        f[2] = -0.06;
        f[1] = 0.14;
        f[3] = 0.14;
        f[4] = 0.12;
        f[5] = 0.13;
        f[10] = 0.38;
        f[11] = 0.38;
        f[12] = 0.42; // slight bow
        break;
      }
      case 'Drink Water': {
        // Dominant hand lifts curved toward mouth and tilts
        f[2] = -0.08;
        f[3] = 0.1 - u * 0.36 * amp;
        f[9] = -0.3 * amp;
        f[11] = 0.32;
        f[12] = 0.58; // head slightly up
        f[19] = 0.25;
        break;
      }
      case 'Eat Food': {
        // Dominant hand taps near mouth repeatedly
        const tap = Math.sin(u * Math.PI * 2.4 + phase);
        f[2] = -0.06;
        f[3] = -0.24 + tap * 0.12 * amp;
        f[9] = Math.cos(u * Math.PI * 2.4 + phase) * 0.24;
        f[11] = 0.3;
        f[19] = 0.35;
        break;
      }
      case 'Both Hands Raised': {
        f[0] = 0.62;
        f[2] = -0.62;
        f[1] = -0.88 * amp;
        f[3] = -0.88 * amp;
        f[4] = 1.24;
        f[5] = 1.25;
        f[10] = 0.78;
        f[11] = 0.78;
        f[18] = 0.5; // wide/urgent
        break;
      }
      case 'Hands on Head': {
        f[0] = 0.28;
        f[2] = -0.28;
        f[1] = -0.78;
        f[3] = -0.78;
        f[4] = 0.56;
        f[5] = 0.58;
        f[10] = 0.32;
        f[11] = 0.32;
        f[18] = -0.35;
        break;
      }
      case 'Hands on Stomach': {
        f[0] = 0.16;
        f[2] = -0.16;
        f[1] = 0.68;
        f[3] = 0.68;
        f[4] = 0.32;
        f[5] = 0.34;
        f[10] = 0.55;
        f[11] = 0.55;
        f[17] = 0.14; // slight forward curl
        f[18] = -0.3;
        break;
      }
      case 'Arms Wide Open': {
        f[0] = 1.18 * amp;
        f[2] = -1.18 * amp;
        f[1] = -0.25;
        f[3] = -0.25;
        f[4] = 2.36 * amp;
        f[5] = 2.36 * amp;
        f[10] = 0.9;
        f[11] = 0.9;
        f[19] = 0.55;
        break;
      }
      case 'Shrug / Question': {
        f[0] = 0.88;
        f[2] = -0.88;
        f[1] = 0.14;
        f[3] = 0.14;
        f[4] = 1.76;
        f[5] = 1.76;
        f[10] = 0.46;
        f[11] = 0.46;
        f[14] = 0.16; // slight head tilt
        f[18] = 0.58; // raised eyebrows = Question!
        break;
      }
      case 'Calm / Neutral':
      default:
        break;
    }

    // Left-handed / right-handed mirror augmentation
    if (mirrorHandedness) {
      const lx = f[0];
      const ly = f[1];
      const lvx = f[6];
      const lvy = f[7];
      const le = f[10];
      f[0] = -f[2];
      f[1] = f[3];
      f[2] = -lx;
      f[3] = ly;
      f[6] = -f[8];
      f[7] = f[9];
      f[8] = -lvx;
      f[9] = lvy;
      f[10] = f[11];
      f[11] = le;
      f[13] = -f[13];
      f[14] = -f[14];
      f[15] = -f[15];
    }

    frames.push(f.map((val) => clamp(val + noise())));
  }

  return frames;
}

export function buildLabeledSequenceDataset({ samplesPerClass = 90, seed = 2026 } = {}) {
  const rng = createSeededRng(seed);
  const train = [];
  const test = [];

  SEQUENCE_CLASSES.forEach((label, labelIndex) => {
    for (let i = 0; i < samplesPerClass; i++) {
      // Half right-dominant, half left-dominant so left- and right-handed users both achieve high accuracy
      const mirror = i % 2 === 1;
      const sequence = generateSequenceForClass(label, rng, mirror);
      const sample = { sequence, label, labelIndex };
      if (i % 5 === 0) {
        test.push(sample);
      } else {
        train.push(sample);
      }
    }
  });

  // Deterministic shuffle for training
  for (let i = train.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [train[i], train[j]] = [train[j], train[i]];
  }

  return { train, test, classes: SEQUENCE_CLASSES };
}

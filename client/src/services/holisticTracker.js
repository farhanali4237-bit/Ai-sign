/**
 * SignSense AI Holistic Tracker & Temporal Sequence Analyzer
 * Combines:
 *  - Left & Right Hand landmarks + handedness + orientation
 *  - Two-hand signs
 *  - Face landmarks & blendshapes -> non-manual grammatical signals (no identity recognition)
 *  - Head pitch/yaw/roll + temporal Nod (Yes) / Shake (No) detection
 *  - Arm, elbow, shoulder & torso posture/direction
 *  - Trained 1D-CNN Temporal Sequence Neural Model
 */

import { classifyBodyPose, classifyFaceBlendshapes, extractBodyFeatures } from './bodyFaceClassifier.js';
import { classifyHandLandmarks, classifyTwoHandSigns, extractHandFeatures } from './signClassifier.js';
import { predictSequence } from './sequenceModel.js';
import { FEATURE_DIM, SEQUENCE_LENGTH } from '../data/gestureDataset.js';

function angleDeg(a, b, c) {
  if (!a || !b || !c) return 160;
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const m1 = Math.hypot(v1x, v1y);
  const m2 = Math.hypot(v2x, v2y);
  if (m1 < 1e-5 || m2 < 1e-5) return 160;
  const cosVal = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
  return (Math.acos(cosVal) * 180) / Math.PI;
}

function clamp(v, lo = -2, hi = 2) {
  return Math.max(lo, Math.min(hi, v));
}

function countOscillationReversals(values, minDelta = 0.045) {
  if (values.length < 6) return { reversals: 0, range: 0 };
  let minV = Infinity;
  let maxV = -Infinity;
  for (const v of values) {
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }
  const range = maxV - minV;
  if (range < minDelta * 1.4) return { reversals: 0, range };

  let dir = 0;
  let reversals = 0;
  let anchor = values[0];
  for (let i = 1; i < values.length; i++) {
    const diff = values[i] - anchor;
    if (Math.abs(diff) >= minDelta) {
      const nextDir = diff > 0 ? 1 : -1;
      if (dir !== 0 && nextDir !== dir) {
        reversals += 1;
      }
      dir = nextDir;
      anchor = values[i];
    }
  }
  return { reversals, range };
}

export class HolisticTemporalTracker {
  constructor(maxFrames = 24) {
    this.maxFrames = maxFrames;
    this.frames = [];
    this.lastFeatures = null;
  }

  reset() {
    this.frames = [];
    this.lastFeatures = null;
  }

  update({
    hands = [],
    handednesses = [],
    poseLandmarks = null,
    faceBlendshapes = [],
    mode = 'holistic',
    sequenceModel = null,
    minConfidence = 0.72,
  }) {
    const bodyFeatures = poseLandmarks ? extractBodyFeatures(poseLandmarks) : null;
    const faceInfo = faceBlendshapes?.length
      ? classifyFaceBlendshapes(faceBlendshapes)
      : {
          expression: null,
          confidence: 0,
          grammarSignal: 'Statement',
          eyebrows: 'Neutral',
          eyes: 'Open',
          mouth: 'Closed',
          metrics: null,
        };

    // Map detected hands by anatomical label (Left / Right)
    let leftHandLm = null;
    let rightHandLm = null;
    hands.forEach((lm, idx) => {
      const label = String(handednesses[idx] || (idx === 0 ? 'Right' : 'Left'));
      if (label.toLowerCase() === 'left' && !leftHandLm) leftHandLm = lm;
      else if (!rightHandLm) rightHandLm = lm;
      else if (!leftHandLm) leftHandLm = lm;
    });

    const leftHandFeat = leftHandLm ? extractHandFeatures(leftHandLm, 'Left') : null;
    const rightHandFeat = rightHandLm ? extractHandFeatures(rightHandLm, 'Right') : null;

    // Head kinematics (pitch, yaw, roll) & Arm/Torso kinematics
    let headPitch = 0.55;
    let headYaw = 0;
    let headRoll = 0;
    let torsoLean = 0;
    let bodyDirection = 'Center';
    let neckPosture = 'Upright';
    let shoulderState = 'Level';
    let torsoPosture = 'Upright';
    let handToBody = 'Neutral Space';
    let leftKneeDeg = null;
    let rightKneeDeg = null;
    let legPosture = 'Upper Body Only';
    let footOrientation = 'Not in Frame';
    let footGesture = 'Not in Frame';
    let lAnkleY = null;
    let rAnkleY = null;
    let lElbowNorm = 0.88;
    let rElbowNorm = 0.88;
    let lWristRel = [0.55, 0.8];
    let rWristRel = [-0.55, 0.8];
    let wristSpan = 1.1;
    let wristDist = 1.1;

    if (bodyFeatures) {
      const {
        nose,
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
        shoulderWidth: sw,
        shoulderY,
        hipY,
        torsoHeight: th,
        centerX,
      } = bodyFeatures;
      const earMidX = (lEar.x + rEar.x) / 2;
      headPitch = (shoulderY - nose.y) / sw;
      headYaw = (nose.x - earMidX) / sw;
      headRoll = (lEar.y - rEar.y) / sw;

      const hipMidX = (lHip.x + rHip.x) / 2;
      torsoLean = (centerX - hipMidX) / sw;

      if (headYaw > 0.16 || torsoLean > 0.22) bodyDirection = 'Facing Left';
      else if (headYaw < -0.16 || torsoLean < -0.22) bodyDirection = 'Facing Right';
      else bodyDirection = 'Facing Center';

      // Neck & Shoulder Posture
      if (headPitch < 0.34) neckPosture = 'Forward / Bowed';
      else if (headRoll > 0.16) neckPosture = 'Tilted Left';
      else if (headRoll < -0.16) neckPosture = 'Tilted Right';
      else neckPosture = 'Upright';

      const shoulderTilt = (lShoulder.y - rShoulder.y) / sw;
      if (headPitch < 0.42 && Math.abs(shoulderTilt) < 0.14) {
        shoulderState = 'Elevated / Shrug';
      } else if (shoulderTilt < -0.14) {
        shoulderState = 'Left Shoulder Raised';
      } else if (shoulderTilt > 0.14) {
        shoulderState = 'Right Shoulder Raised';
      } else {
        shoulderState = 'Level';
      }

      // Chest & Torso Posture
      if (torsoLean > 0.18) torsoPosture = 'Leaning Left';
      else if (torsoLean < -0.18) torsoPosture = 'Leaning Right';
      else if (th < sw * 1.1) torsoPosture = 'Leaning Forward';
      else torsoPosture = 'Upright';

      lElbowNorm = angleDeg(lShoulder, lElbow, lWrist) / 180;
      rElbowNorm = angleDeg(rShoulder, rElbow, rWrist) / 180;

      lWristRel = [(lWrist.x - centerX) / sw, (lWrist.y - shoulderY) / sw];
      rWristRel = [(rWrist.x - centerX) / sw, (rWrist.y - shoulderY) / sw];
      wristSpan = Math.abs(lWrist.x - rWrist.x) / sw;
      wristDist = Math.hypot(lWrist.x - rWrist.x, lWrist.y - rWrist.y) / sw;

      // Hand-to-Body relationship
      const minWristY = Math.min(lWrist.y, rWrist.y);
      const nearCenter =
        Math.abs(lWrist.x - centerX) < sw * 0.6 || Math.abs(rWrist.x - centerX) < sw * 0.6;
      if (minWristY < nose.y + sw * 0.05 && nearCenter) handToBody = 'Near Head';
      else if (minWristY < shoulderY - sw * 0.05 && nearCenter) handToBody = 'Near Mouth / Neck';
      else if (minWristY < shoulderY + th * 0.48 && nearCenter) handToBody = 'Near Chest';
      else if (minWristY < hipY + sw * 0.15 && nearCenter) handToBody = 'Near Stomach';
      else if (Math.abs(lWrist.y - hipY) < sw * 0.35 && Math.abs(rWrist.y - hipY) < sw * 0.35) {
        handToBody = 'Near Hips';
      } else {
        handToBody = 'Extended / Neutral Space';
      }

      // Leg & Knee Detection
      const kneesVis = (lKnee?.visibility ?? 0) > 0.28 && (rKnee?.visibility ?? 0) > 0.28;
      const anklesVis = (lAnkle?.visibility ?? 0) > 0.28 && (rAnkle?.visibility ?? 0) > 0.28;
      if (kneesVis && anklesVis) {
        leftKneeDeg = Math.round(angleDeg(lHip, lKnee, lAnkle));
        rightKneeDeg = Math.round(angleDeg(rHip, rKnee, rAnkle));
        const avgKneeY = (lKnee.y + rKnee.y) / 2;
        const avgAnkleY = (lAnkle.y + rAnkle.y) / 2;
        if (Math.min(leftKneeDeg, rightKneeDeg) < 105) {
          legPosture = 'Squatting / Kneeling';
        } else if (avgKneeY - hipY < th * 0.38 && avgAnkleY - hipY < th * 1.2) {
          legPosture = 'Sitting';
        } else {
          legPosture = 'Standing';
        }

        // Feet & Ankle Detection
        lAnkleY = lAnkle.y / sw;
        rAnkleY = rAnkle.y / sw;
        const ankleDiffY = (lAnkle.y - rAnkle.y) / sw;
        const ankleSpan = Math.abs(lAnkle.x - rAnkle.x) / sw;
        const feetDetailsVis = (lFoot?.visibility ?? 0) > 0.25 && (rFoot?.visibility ?? 0) > 0.25;
        if (feetDetailsVis && lHeel && rHeel) {
          const toeDir = ((lFoot.x - lHeel.x) + (rFoot.x - rHeel.x)) / (2 * sw);
          const heelLift = ((lFoot.y - lHeel.y) + (rFoot.y - rHeel.y)) / (2 * sw);
          if (heelLift > 0.18) footOrientation = 'Tiptoe / Heel Raised';
          else if (toeDir > 0.14) footOrientation = 'Toes Turned Left';
          else if (toeDir < -0.14) footOrientation = 'Toes Turned Right';
          else footOrientation = 'Toes Forward';
        } else {
          footOrientation = 'Ankles Visible';
        }

        if (ankleDiffY < -0.32) footGesture = 'Left Foot Raised';
        else if (ankleDiffY > 0.32) footGesture = 'Right Foot Raised';
        else if (ankleSpan > 1.48) footGesture = 'Wide Stance';
        else footGesture = 'Balanced Stance';
      }
    } else if (hands.length > 0) {
      // Fallback wrist positions from hands if Pose isn't active
      if (leftHandLm) {
        lWristRel = [(leftHandLm[0].x - 0.5) * 3.5, (leftHandLm[0].y - 0.45) * 3.5];
      }
      if (rightHandLm) {
        rWristRel = [(rightHandLm[0].x - 0.5) * 3.5, (rightHandLm[0].y - 0.45) * 3.5];
      }
      if (leftHandLm && rightHandLm) {
        wristSpan = Math.abs(lWristRel[0] - rWristRel[0]);
        wristDist = Math.hypot(lWristRel[0] - rWristRel[0], lWristRel[1] - rWristRel[1]);
      }
    }

    const prev = this.lastFeatures;
    const lVx = prev ? lWristRel[0] - prev[0] : 0;
    const lVy = prev ? lWristRel[1] - prev[1] : 0;
    const rVx = prev ? rWristRel[0] - prev[2] : 0;
    const rVy = prev ? rWristRel[1] - prev[3] : 0;
    const hVx = prev ? headYaw - prev[13] : 0;
    const hVy = prev ? headPitch - prev[12] : 0;

    const browSig = faceInfo.metrics
      ? faceInfo.metrics.browUp - faceInfo.metrics.browDown
      : 0.08;
    const mouthSig = faceInfo.metrics
      ? faceInfo.metrics.smile + faceInfo.metrics.jawOpen * 0.6 - faceInfo.metrics.frown
      : 0.05;

    const frameVec = [
      clamp(lWristRel[0]),
      clamp(lWristRel[1]),
      clamp(rWristRel[0]),
      clamp(rWristRel[1]),
      clamp(wristSpan, 0, 3),
      clamp(wristDist, 0, 3),
      clamp(lVx),
      clamp(lVy),
      clamp(rVx),
      clamp(rVy),
      clamp(lElbowNorm, 0, 1),
      clamp(rElbowNorm, 0, 1),
      clamp(headPitch),
      clamp(headYaw),
      clamp(headRoll),
      clamp(hVx),
      clamp(hVy),
      clamp(torsoLean),
      clamp(browSig, -1, 1),
      clamp(mouthSig, -1, 1),
    ].slice(0, FEATURE_DIM);

    this.lastFeatures = frameVec;
    this.frames.push({
      vec: frameVec,
      headPitch,
      headYaw,
      headRoll,
      lWristRel,
      rWristRel,
      wristDist,
      lAnkleY,
      rAnkleY,
    });
    if (this.frames.length > this.maxFrames) {
      this.frames.shift();
    }

    // Temporal Leg Walking / Foot Tapping detection
    const recent = this.frames.slice(-16);
    const lAnkleVals = recent.map((r) => r.lAnkleY).filter((v) => v !== null);
    const rAnkleVals = recent.map((r) => r.rAnkleY).filter((v) => v !== null);
    if (lAnkleVals.length >= 8 && rAnkleVals.length >= 8) {
      const lAnkleOsc = countOscillationReversals(lAnkleVals, 0.08);
      const rAnkleOsc = countOscillationReversals(rAnkleVals, 0.08);
      if (lAnkleOsc.reversals >= 2 && rAnkleOsc.reversals >= 2) {
        legPosture = 'Walking / Stepping';
        footGesture = 'Stepping / Walking';
      } else if (lAnkleOsc.reversals >= 2 || rAnkleOsc.reversals >= 2) {
        footGesture = 'Foot Tapping';
      }
    }

    // Temporal Head Nod / Head Shake analysis
    const pitchOsc = countOscillationReversals(recent.map((r) => r.headPitch), 0.065);
    const yawOsc = countOscillationReversals(recent.map((r) => r.headYaw), 0.075);

    let headGesture = 'Head Steady';
    let dynamicHeadSign = null;
    if (bodyFeatures) {
      if (yawOsc.reversals >= 2 && yawOsc.range > 0.14 && pitchOsc.reversals <= 1) {
        headGesture = 'Shaking Head (No)';
        dynamicHeadSign = { sign: 'No (Head Shake)', confidence: 0.91 };
      } else if (pitchOsc.reversals >= 2 && pitchOsc.range > 0.11 && yawOsc.reversals <= 1) {
        headGesture = 'Nodding (Yes)';
        dynamicHeadSign = { sign: 'Yes (Head Nod)', confidence: 0.91 };
      } else if (headRoll > 0.17) {
        headGesture = 'Head Tilt Left';
      } else if (headRoll < -0.17) {
        headGesture = 'Head Tilt Right';
      } else if (headPitch < 0.34) {
        headGesture = 'Head Down / Bow';
      } else if (headPitch > 0.85) {
        headGesture = 'Head Up';
      }
    }

    // Dynamic Clap / Wave heuristic backup + Temporal Neural Model
    const wristDistOsc = countOscillationReversals(recent.map((r) => r.wristDist), 0.16);
    const lWaveOsc = countOscillationReversals(recent.map((r) => r.lWristRel[0]), 0.12);
    const rWaveOsc = countOscillationReversals(recent.map((r) => r.rWristRel[0]), 0.12);

    let neuralPred = { label: null, confidence: 0, topK: [] };
    if (sequenceModel && this.frames.length >= SEQUENCE_LENGTH) {
      neuralPred = predictSequence(
        this.frames.slice(-SEQUENCE_LENGTH).map((x) => x.vec),
        sequenceModel
      );
    }

    // Single-hand & two-hand classification
    const twoHandPred = hands.length >= 2 ? classifyTwoHandSigns(hands, handednesses) : { sign: null, confidence: 0 };
    const handClassMode = mode === 'alphabet' || mode === 'numbers' ? mode : 'phrases';
    const handPreds = hands.map((lm, i) =>
      classifyHandLandmarks(lm, handClassMode, handednesses[i] || 'Right')
    );
    const primaryHandPred =
      handPreds.find((p) => p.sign && p.confidence >= minConfidence) || handPreds[0] || {
        sign: null,
        confidence: 0,
        features: null,
      };

    // Body pose classification
    const bodyPred = poseLandmarks ? classifyBodyPose(poseLandmarks) : { gesture: null, confidence: 0 };

    // Grammatical signal fusion (face + head shake/nod)
    let grammarSignal = faceInfo.grammarSignal;
    if (dynamicHeadSign?.sign === 'No (Head Shake)') {
      grammarSignal = 'Negation (Not)';
    } else if (dynamicHeadSign?.sign === 'Yes (Head Nod)' && grammarSignal === 'Statement') {
      grammarSignal = 'Affirmative';
    }

    // Resolve final holistic prediction with low-confidence suppression
    let finalSign = null;
    let finalConfidence = 0;
    let recognitionSource = 'hand';

    if (mode === 'alphabet' || mode === 'numbers') {
      if (primaryHandPred.sign && primaryHandPred.confidence >= minConfidence) {
        finalSign = primaryHandPred.sign;
        finalConfidence = primaryHandPred.confidence;
        recognitionSource = 'hand';
      }
    } else if (mode === 'body') {
      if (dynamicHeadSign) {
        finalSign = dynamicHeadSign.sign;
        finalConfidence = dynamicHeadSign.confidence;
        recognitionSource = 'head-temporal';
      } else if (
        neuralPred.label &&
        neuralPred.label !== 'Calm / Neutral' &&
        neuralPred.confidence >= Math.max(minConfidence, 0.78)
      ) {
        finalSign = neuralPred.label;
        finalConfidence = neuralPred.confidence;
        recognitionSource = 'neural-sequence';
      } else if (bodyPred.gesture && bodyPred.confidence >= minConfidence) {
        finalSign = bodyPred.gesture;
        finalConfidence = bodyPred.confidence;
        recognitionSource = 'body-pose';
      }
    } else if (mode === 'holistic') {
      // Priority: Dynamic Clap/Wave/Head -> Two-Hand -> Neural Sequence -> Non-calm Body Pose -> Hand Sign
      if (
        hands.length >= 2 &&
        wristDistOsc.reversals >= 2 &&
        Math.min(...recent.map((r) => r.wristDist)) < 0.45
      ) {
        finalSign = 'Clap / Bravo';
        finalConfidence = 0.91;
        recognitionSource = 'two-hand-motion';
      } else if (dynamicHeadSign) {
        finalSign = dynamicHeadSign.sign;
        finalConfidence = dynamicHeadSign.confidence;
        recognitionSource = 'head-temporal';
      } else if (
        neuralPred.label &&
        neuralPred.label !== 'Calm / Neutral' &&
        neuralPred.confidence >= 0.82 &&
        (neuralPred.label === 'Wave Hello' ||
          neuralPred.label === 'Come Here' ||
          neuralPred.label === 'Stop / Push Away' ||
          neuralPred.label === 'Clap / Bravo')
      ) {
        finalSign = neuralPred.label;
        finalConfidence = neuralPred.confidence;
        recognitionSource = 'neural-sequence';
      } else if (twoHandPred.sign && twoHandPred.confidence >= minConfidence) {
        finalSign = twoHandPred.sign;
        finalConfidence = twoHandPred.confidence;
        recognitionSource = 'two-hands';
      } else if (
        ((lWaveOsc.reversals >= 2 && lWristRel[1] < -0.25) ||
          (rWaveOsc.reversals >= 2 && rWristRel[1] < -0.25)) &&
        bodyFeatures
      ) {
        finalSign = 'Wave Hello';
        finalConfidence = 0.9;
        recognitionSource = 'arm-motion';
      } else if (
        bodyPred.gesture &&
        bodyPred.gesture !== 'Calm Posture' &&
        bodyPred.confidence >= 0.88 &&
        hands.length === 0
      ) {
        finalSign = bodyPred.gesture;
        finalConfidence = bodyPred.confidence;
        recognitionSource = 'body-pose';
      } else if (primaryHandPred.sign && primaryHandPred.confidence >= minConfidence) {
        finalSign = primaryHandPred.sign;
        finalConfidence = primaryHandPred.confidence;
        recognitionSource = 'hand';
      } else if (
        bodyPred.gesture &&
        bodyPred.gesture !== 'Calm Posture' &&
        bodyPred.confidence >= minConfidence
      ) {
        finalSign = bodyPred.gesture;
        finalConfidence = bodyPred.confidence;
        recognitionSource = 'body-pose';
      }
    } else {
      // 'phrases' mode: Two-hand phrase if 2 hands match, else single-hand phrase
      if (twoHandPred.sign && twoHandPred.confidence >= minConfidence) {
        finalSign = twoHandPred.sign;
        finalConfidence = twoHandPred.confidence;
        recognitionSource = 'two-hands';
      } else if (primaryHandPred.sign && primaryHandPred.confidence >= minConfidence) {
        finalSign = primaryHandPred.sign;
        finalConfidence = primaryHandPred.confidence;
        recognitionSource = 'hand';
      }
    }

    const anySubjectVisible = hands.length > 0 || Boolean(bodyFeatures);
    const isUncertain = anySubjectVisible && !finalSign;
    const displaySign = finalSign || (isUncertain ? 'Unknown Sign' : null);

    return {
      sign: finalSign,
      displaySign,
      isUncertain,
      confidence: finalConfidence,
      recognitionSource,
      handDetected: Boolean(finalSign) || hands.length > 0,
      handsCount: hands.length,
      handednesses: handednesses.slice(0, hands.length),
      leftHandFeatures: leftHandFeat,
      rightHandFeatures: rightHandFeat,
      primaryHandFeatures: primaryHandPred.features || leftHandFeat || rightHandFeat,
      twoHandSign: twoHandPred.sign,
      body: bodyPred,
      face: {
        ...faceInfo,
        grammarSignal,
      },
      head: {
        gesture: headGesture,
        pitch: Number(headPitch.toFixed(2)),
        yaw: Number(headYaw.toFixed(2)),
        roll: Number(headRoll.toFixed(2)),
      },
      posture: {
        bodyDirection,
        neckPosture,
        shoulderState,
        torsoPosture,
        handToBody,
        leftElbowDeg: Math.round(lElbowNorm * 180),
        rightElbowDeg: Math.round(rElbowNorm * 180),
        torsoLean: Number(torsoLean.toFixed(2)),
        leftKneeDeg,
        rightKneeDeg,
        legPosture,
        footOrientation,
        footGesture,
      },
      sequencePrediction: neuralPred,
      framesBuffered: this.frames.length,
    };
  }
}

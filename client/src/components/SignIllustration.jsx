import { useMemo } from 'react';
import { HAND_CONNECTIONS, generateSimulatedLandmarks } from '../services/signClassifier.js';
import {
  BODY_GESTURE_MEANINGS,
  POSE_CONNECTIONS,
  generateSimulatedBodyPose,
} from '../services/bodyFaceClassifier.js';

export default function SignIllustration({ sign, size = 96 }) {
  const isBodySign = Boolean(BODY_GESTURE_MEANINGS[sign]);

  const points = useMemo(
    () => (isBodySign ? generateSimulatedBodyPose(sign) : generateSimulatedLandmarks(sign)),
    [sign, isBodySign]
  );

  if (isBodySign) {
    const nose = points[0];
    const lShoulder = points[11];
    const rShoulder = points[12];
    const midShoulderX = ((lShoulder.x + rShoulder.x) / 2) * 100;
    const midShoulderY = ((lShoulder.y + rShoulder.y) / 2) * 100;

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label={`Full body pose diagram for ${sign}`}
      >
        <circle cx="50" cy="50" r="46" fill="var(--accent-soft)" />
        {/* Head */}
        <circle
          cx={nose.x * 100}
          cy={nose.y * 100}
          r="7.2"
          fill="none"
          stroke="#a855f7"
          strokeWidth="2.8"
        />
        {/* Neck */}
        <line
          x1={nose.x * 100}
          y1={nose.y * 100 + 7.2}
          x2={midShoulderX}
          y2={midShoulderY}
          stroke="#a855f7"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Body Connections */}
        {POSE_CONNECTIONS.map(([aIdx, bIdx], idx) => {
          const a = points[aIdx];
          const b = points[bIdx];
          if (!a || !b) return null;
          return (
            <line
              key={idx}
              x1={a.x * 100}
              y1={a.y * 100}
              x2={b.x * 100}
              y2={b.y * 100}
              stroke="#a855f7"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          );
        })}
        {/* Key Joints, Wrists & Feet */}
        {[0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32].map((idx) => {
          const pt = points[idx];
          if (!pt) return null;
          const isWrist = idx === 15 || idx === 16;
          const isFoot = idx >= 27;
          return (
            <circle
              key={idx}
              cx={pt.x * 100}
              cy={pt.y * 100}
              r={isWrist ? 3.8 : isFoot ? 2.6 : 2.2}
              fill={isWrist ? '#38bdf8' : isFoot ? '#2dd4bf' : '#e879f9'}
              stroke="var(--text-primary)"
              strokeWidth="0.8"
            />
          );
        })}
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Hand posture diagram for ${sign}`}
    >
      <circle cx="50" cy="50" r="46" fill="var(--accent-soft)" />
      {HAND_CONNECTIONS.map(([aIdx, bIdx], idx) => {
        const a = points[aIdx];
        const b = points[bIdx];
        return (
          <line
            key={idx}
            x1={a.x * 100}
            y1={a.y * 100 - 4}
            x2={b.x * 100}
            y2={b.y * 100 - 4}
            stroke="var(--accent)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        );
      })}
      {points.map((pt, idx) => {
        const isTip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
        return (
          <circle
            key={idx}
            cx={pt.x * 100}
            cy={pt.y * 100 - 4}
            r={isTip ? 3.4 : 2.1}
            fill={isTip ? 'var(--accent-secondary)' : '#ffffff'}
            stroke="var(--text-primary)"
            strokeWidth="0.9"
          />
        );
      })}
    </svg>
  );
}

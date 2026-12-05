/**
 * SignSense AI Temporal Sequence Neural Classifier
 * Architecture: 1D Temporal Convolution (kernel=3, filters=20, ReLU)
 *               -> Temporal Global Max + Mean Pooling (40-dim)
 *               -> Dense Hidden Layer (32, ReLU)
 *               -> Output Layer (16 classes, Softmax)
 *
 * Pure ES-module implementation supporting both Node training (Adam + Cross-Entropy Backprop)
 * and zero-dependency real-time browser inference (< 0.5 ms per sequence).
 */

import { FEATURE_DIM, SEQUENCE_CLASSES, SEQUENCE_LENGTH } from '../data/gestureDataset.js';

const KERNEL_SIZE = 3;
const CONV_FILTERS = 20;
const HIDDEN_DIM = 32;

function createRng(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function initMatrix(rows, cols, scale, rng) {
  const arr = new Float32Array(rows * cols);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = (rng() * 2 - 1) * scale;
  }
  return arr;
}

export function createSequenceModelWeights(numClasses = SEQUENCE_CLASSES.length, seed = 1337) {
  const rng = createRng(seed);
  const convIn = KERNEL_SIZE * FEATURE_DIM; // 60
  const poolDim = CONV_FILTERS * 2; // 40 (mean + max pooling)

  return {
    architecture: 'SignSense-1DCNN-TemporalPool-v1',
    sequenceLength: SEQUENCE_LENGTH,
    featureDim: FEATURE_DIM,
    kernelSize: KERNEL_SIZE,
    convFilters: CONV_FILTERS,
    hiddenDim: HIDDEN_DIM,
    classes: SEQUENCE_CLASSES.slice(0, numClasses),
    convW: Array.from(initMatrix(CONV_FILTERS, convIn, Math.sqrt(2 / convIn), rng)),
    convB: new Array(CONV_FILTERS).fill(0),
    hiddenW: Array.from(initMatrix(HIDDEN_DIM, poolDim, Math.sqrt(2 / poolDim), rng)),
    hiddenB: new Array(HIDDEN_DIM).fill(0),
    outW: Array.from(initMatrix(numClasses, HIDDEN_DIM, Math.sqrt(2 / HIDDEN_DIM), rng)),
    outB: new Array(numClasses).fill(0),
  };
}

function softmax(logits) {
  let max = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (logits[i] > max) max = logits[i];
  }
  const exps = new Float32Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) {
    const e = Math.exp(logits[i] - max);
    exps[i] = e;
    sum += e;
  }
  for (let i = 0; i < logits.length; i++) {
    exps[i] /= sum || 1;
  }
  return exps;
}

function forwardWithCache(sequence, weights) {
  const T = weights.sequenceLength;
  const F = weights.featureDim;
  const K = weights.kernelSize;
  const C = weights.convFilters;
  const H = weights.hiddenDim;
  const numClasses = weights.classes.length;
  const steps = T - K + 1; // 14 valid temporal conv steps
  const convIn = K * F;

  const convPre = new Float32Array(steps * C);
  const convAct = new Float32Array(steps * C);

  for (let s = 0; s < steps; s++) {
    for (let c = 0; c < C; c++) {
      let sum = weights.convB[c];
      const wOff = c * convIn;
      for (let k = 0; k < K; k++) {
        const frame = sequence[s + k];
        const fOff = k * F;
        for (let j = 0; j < F; j++) {
          sum += weights.convW[wOff + fOff + j] * frame[j];
        }
      }
      const idx = s * C + c;
      convPre[idx] = sum;
      convAct[idx] = sum > 0 ? sum : 0;
    }
  }

  // Global Average + Global Max Pooling over temporal steps
  const pool = new Float32Array(C * 2);
  const maxIdx = new Int32Array(C);

  for (let c = 0; c < C; c++) {
    let sum = 0;
    let maxVal = -Infinity;
    let mIdx = 0;
    for (let s = 0; s < steps; s++) {
      const v = convAct[s * C + c];
      sum += v;
      if (v > maxVal) {
        maxVal = v;
        mIdx = s;
      }
    }
    pool[c] = sum / steps;
    pool[C + c] = maxVal;
    maxIdx[c] = mIdx;
  }

  // Dense hidden layer
  const hiddenPre = new Float32Array(H);
  const hiddenAct = new Float32Array(H);
  const poolDim = C * 2;
  for (let h = 0; h < H; h++) {
    let sum = weights.hiddenB[h];
    const wOff = h * poolDim;
    for (let p = 0; p < poolDim; p++) {
      sum += weights.hiddenW[wOff + p] * pool[p];
    }
    hiddenPre[h] = sum;
    hiddenAct[h] = sum > 0 ? sum : 0;
  }

  // Output logits + softmax
  const logits = new Float32Array(numClasses);
  for (let k = 0; k < numClasses; k++) {
    let sum = weights.outB[k];
    const wOff = k * H;
    for (let h = 0; h < H; h++) {
      sum += weights.outW[wOff + h] * hiddenAct[h];
    }
    logits[k] = sum;
  }

  const probs = softmax(logits);
  return { convAct, maxIdx, pool, hiddenAct, probs, steps };
}

export function trainSequenceModel(
  trainSamples,
  testSamples = [],
  { epochs = 38, learningRate = 0.008, l2 = 1e-4 } = {}
) {
  const weights = createSequenceModelWeights(SEQUENCE_CLASSES.length, 2026);
  const C = weights.convFilters;
  const H = weights.hiddenDim;
  const K = weights.kernelSize;
  const F = weights.featureDim;
  const convIn = K * F;
  const poolDim = C * 2;
  const numClasses = weights.classes.length;

  // Adam state for all parameter arrays
  const paramKeys = ['convW', 'convB', 'hiddenW', 'hiddenB', 'outW', 'outB'];
  const mState = {};
  const vState = {};
  for (const key of paramKeys) {
    mState[key] = new Float32Array(weights[key].length);
    vState[key] = new Float32Array(weights[key].length);
  }

  let stepCount = 0;
  const beta1 = 0.9;
  const beta2 = 0.999;
  const eps = 1e-8;
  const batchSize = 32;

  const applyAdam = (grads, scale) => {
    stepCount += 1;
    const b1Corr = 1 - Math.pow(beta1, stepCount);
    const b2Corr = 1 - Math.pow(beta2, stepCount);

    for (const key of paramKeys) {
      const pArr = weights[key];
      const gArr = grads[key];
      const mArr = mState[key];
      const vArr = vState[key];
      const isWeight = key.endsWith('W');

      for (let i = 0; i < pArr.length; i++) {
        let g = gArr[i] * scale;
        if (isWeight) g += l2 * pArr[i];
        mArr[i] = beta1 * mArr[i] + (1 - beta1) * g;
        vArr[i] = beta2 * vArr[i] + (1 - beta2) * g * g;
        const mHat = mArr[i] / b1Corr;
        const vHat = vArr[i] / b2Corr;
        pArr[i] -= (learningRate * mHat) / (Math.sqrt(vHat) + eps);
      }
    }
  };

  let lastTrainLoss = 0;
  for (let epoch = 0; epoch < epochs; epoch++) {
    let epochLoss = 0;

    for (let start = 0; start < trainSamples.length; start += batchSize) {
      const end = Math.min(start + batchSize, trainSamples.length);
      const bLen = end - start;

      const grads = {
        convW: new Float32Array(weights.convW.length),
        convB: new Float32Array(weights.convB.length),
        hiddenW: new Float32Array(weights.hiddenW.length),
        hiddenB: new Float32Array(weights.hiddenB.length),
        outW: new Float32Array(weights.outW.length),
        outB: new Float32Array(weights.outB.length),
      };

      for (let idx = start; idx < end; idx++) {
        const sample = trainSamples[idx];
        const { convAct, maxIdx, pool, hiddenAct, probs, steps } = forwardWithCache(
          sample.sequence,
          weights
        );
        const y = sample.labelIndex;
        epochLoss -= Math.log(Math.max(probs[y], 1e-7));

        // dLogits
        const dLogits = new Float32Array(numClasses);
        for (let k = 0; k < numClasses; k++) {
          dLogits[k] = probs[k] - (k === y ? 1 : 0);
        }

        // Out layer grads & dHiddenAct
        const dHidden = new Float32Array(H);
        for (let k = 0; k < numClasses; k++) {
          const dL = dLogits[k];
          grads.outB[k] += dL;
          const wOff = k * H;
          for (let h = 0; h < H; h++) {
            grads.outW[wOff + h] += dL * hiddenAct[h];
            dHidden[h] += dL * weights.outW[wOff + h];
          }
        }

        // ReLU on hidden + hidden layer grads & dPool
        const dPool = new Float32Array(poolDim);
        for (let h = 0; h < H; h++) {
          if (hiddenAct[h] <= 0) continue;
          const dH = dHidden[h];
          grads.hiddenB[h] += dH;
          const wOff = h * poolDim;
          for (let p = 0; p < poolDim; p++) {
            grads.hiddenW[wOff + p] += dH * pool[p];
            dPool[p] += dH * weights.hiddenW[wOff + p];
          }
        }

        // Unpool + Conv1D grads
        for (let c = 0; c < C; c++) {
          const dMean = dPool[c] / steps;
          const dMax = dPool[C + c];
          const mStep = maxIdx[c];
          const wOff = c * convIn;

          for (let s = 0; s < steps; s++) {
            const actVal = convAct[s * C + c];
            if (actVal <= 0) continue;
            const dConv = dMean + (s === mStep ? dMax : 0);
            grads.convB[c] += dConv;
            for (let k = 0; k < K; k++) {
              const frame = sample.sequence[s + k];
              const fOff = k * F;
              for (let j = 0; j < F; j++) {
                grads.convW[wOff + fOff + j] += dConv * frame[j];
              }
            }
          }
        }
      }

      applyAdam(grads, 1 / bLen);
    }

    lastTrainLoss = epochLoss / trainSamples.length;
  }

  const trainMetrics = evaluateSequenceModel(weights, trainSamples);
  const testMetrics = testSamples.length ? evaluateSequenceModel(weights, testSamples) : null;

  return {
    weights: {
      ...weights,
      trainedAt: new Date().toISOString(),
      trainLoss: Number(lastTrainLoss.toFixed(4)),
      trainAccuracy: trainMetrics.accuracy,
      testAccuracy: testMetrics ? testMetrics.accuracy : null,
      trainSamples: trainSamples.length,
      testSamples: testSamples.length,
    },
    trainMetrics,
    testMetrics,
  };
}

export function evaluateSequenceModel(weights, samples) {
  let correct = 0;
  for (const s of samples) {
    const pred = predictSequence(s.sequence, weights);
    if (pred.label === s.label) correct += 1;
  }
  return {
    total: samples.length,
    correct,
    accuracy: Number((correct / Math.max(samples.length, 1)).toFixed(4)),
  };
}

export function predictSequence(sequence, weights) {
  if (!weights || !sequence || sequence.length < weights.sequenceLength) {
    return { label: null, confidence: 0, topK: [] };
  }
  const windowSeq = sequence.slice(-weights.sequenceLength);
  const { probs } = forwardWithCache(windowSeq, weights);

  let bestIdx = 0;
  let bestProb = -1;
  for (let i = 0; i < probs.length; i++) {
    if (probs[i] > bestProb) {
      bestProb = probs[i];
      bestIdx = i;
    }
  }

  const topK = Array.from(probs)
    .map((p, idx) => ({ label: weights.classes[idx], confidence: Number(p.toFixed(3)) }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);

  return {
    label: weights.classes[bestIdx],
    confidence: Number(bestProb.toFixed(3)),
    topK,
  };
}

let cachedModel = null;
let loadPromise = null;

export async function loadTrainedSequenceModel() {
  if (cachedModel) return cachedModel;
  if (!loadPromise) {
    loadPromise = fetch('/models/signsense-seq-model.json')
      .then((res) => {
        if (!res.ok) throw new Error('Model file missing');
        return res.json();
      })
      .then((json) => {
        cachedModel = json;
        return cachedModel;
      })
      .catch(() => {
        loadPromise = null;
        return null;
      });
  }
  return loadPromise;
}

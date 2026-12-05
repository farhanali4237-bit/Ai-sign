import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildLabeledSequenceDataset } from '../client/src/data/gestureDataset.js';
import { trainSequenceModel } from '../client/src/services/sequenceModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUT_FILE = path.resolve(__dirname, '../client/public/models/signsense-seq-model.json');

console.log('[SignSense Trainer] Generating labeled holistic temporal sequences...');
const { train, test, classes } = buildLabeledSequenceDataset({ samplesPerClass: 100, seed: 2026 });
console.log(
  `[SignSense Trainer] Dataset ready: ${classes.length} classes | Train: ${train.length} | Test: ${test.length}`
);

const t0 = Date.now();
const { weights, trainMetrics, testMetrics } = trainSequenceModel(train, test, {
  epochs: 40,
  learningRate: 0.008,
});
const elapsedMs = Date.now() - t0;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(weights), 'utf-8');

console.log(`[SignSense Trainer] Training completed in ${elapsedMs} ms`);
console.log(
  `[SignSense Trainer] Train Accuracy: ${(trainMetrics.accuracy * 100).toFixed(2)}% (${trainMetrics.correct}/${trainMetrics.total})`
);
console.log(
  `[SignSense Trainer] Test Accuracy:  ${(testMetrics.accuracy * 100).toFixed(2)}% (${testMetrics.correct}/${testMetrics.total})`
);
console.log(`[SignSense Trainer] Saved trained weights to ${OUT_FILE}`);

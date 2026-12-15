import { readFile } from 'node:fs/promises';
import { classify, train } from '../src/model.js';
import { summarize } from './metrics.js';

const rows = JSON.parse(await readFile(new URL('./examples.json', import.meta.url), 'utf8'));
const model = train();
const predictions = [];
for (const [expected, text] of rows) {
  const predicted = classify(text, model).intent;
  predictions.push({ expected, predicted });
  console.log(`${expected.padEnd(8)} -> ${predicted.padEnd(8)} | ${text}`);
}
const result = summarize(predictions);
console.log(`\nAccuracy: ${(result.accuracy * 100).toFixed(1)}%; macro F1: ${result.macroF1.toFixed(3)}; unknown: ${result.unknown}/${result.count}`);
for (const row of result.classes) {
  console.log(`${row.label}: support=${row.support} precision=${row.precision.toFixed(3)} recall=${row.recall.toFixed(3)} F1=${row.f1.toFixed(3)}`);
}
console.log('Exploratory toy examples with training vocabulary overlap; not a representative benchmark.');




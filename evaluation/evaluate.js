import { readFile } from 'node:fs/promises';
import { classify, train } from '../src/model.js';

const rows = JSON.parse(await readFile(new URL('./examples.json', import.meta.url), 'utf8'));
const model = train();
let correct = 0, unknown = 0;
for (const [expected, text] of rows) {
  const predicted = classify(text, model).intent;
  if (predicted === expected) correct++;
  if (predicted === 'unknown') unknown++;
  console.log(`${expected.padEnd(8)} -> ${predicted.padEnd(8)} | ${text}`);
}
console.log(`\nCorrect: ${correct}/${rows.length}; unknown: ${unknown}/${rows.length}`);


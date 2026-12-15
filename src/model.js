// A deliberately small example: multinomial Naive Bayes trained on toy phrases.
const examples = [
  ['greeting', 'hello hi hey'], ['greeting', 'good morning'], ['greeting', 'hello there'],
  ['goodbye', 'bye goodbye'], ['goodbye', 'see you later'], ['goodbye', 'good night'],
  ['thanks', 'thank you'], ['thanks', 'thanks so much'], ['thanks', 'many thanks']
];
const tokenize = text => (text.toLowerCase().match(/[a-z]+/g) ?? []);
export function train(rows = examples) {
  const labels = new Map(), vocabulary = new Set();
  for (const [label, text] of rows) {
    const data = labels.get(label) ?? { documents: 0, total: 0, words: new Map() };
    data.documents++;
    for (const token of tokenize(text)) { vocabulary.add(token); data.total++; data.words.set(token, (data.words.get(token) ?? 0) + 1); }
    labels.set(label, data);
  }
  return { labels, vocabulary, totalDocuments: rows.length };
}
export function classify(text, model = train()) {
  const tokens = tokenize(text).filter(word => model.vocabulary.has(word));
  if (!tokens.length) return { intent: 'unknown', reason: 'No known words' };
  let best = null;
  for (const [label, data] of model.labels) {
    let score = Math.log(data.documents / model.totalDocuments);
    for (const token of tokens) score += Math.log(((data.words.get(token) ?? 0) + 1) / (data.total + model.vocabulary.size));
    if (!best || score > best.score) best = { intent: label, score };
  }
  return { intent: best.intent };
}

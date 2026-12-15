export function summarize(rows) {
  if (!rows.length) throw new Error('Evaluation requires at least one example');
  const labels = [...new Set(rows.map(row => row.expected))].sort();
  let correct = 0;
  const classes = labels.map(label => {
    const tp = rows.filter(row => row.expected === label && row.predicted === label).length;
    const fp = rows.filter(row => row.expected !== label && row.predicted === label).length;
    const fn = rows.filter(row => row.expected === label && row.predicted !== label).length;
    correct += tp;
    const precision = tp + fp ? tp / (tp + fp) : 0;
    const recall = tp + fn ? tp / (tp + fn) : 0;
    const f1 = precision + recall ? 2 * precision * recall / (precision + recall) : 0;
    return { label, support: tp + fn, precision, recall, f1 };
  });
  return { count: rows.length, accuracy: correct / rows.length,
    unknown: rows.filter(row => row.predicted === 'unknown').length,
    macroF1: classes.reduce((sum, row) => sum + row.f1, 0) / classes.length, classes };
}


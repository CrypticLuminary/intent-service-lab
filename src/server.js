import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { classify, train } from './model.js';

export function createServer() {
  const model = train();
  // Per-process counters: no raw input, labels or other personal data are stored.
  const metrics = { requests: 0, predictions: 0, unknown: 0, invalid: 0, predictionDurationMsTotal: 0 };
  const reply = (res, status, body) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(body)); };
  return http.createServer((req, res) => {
    metrics.requests++;
    if (req.method === 'GET' && req.url === '/health') return reply(res, 200, { status: 'ok' });
    if (req.method === 'GET' && req.url === '/metrics') return reply(res, 200, metrics);
    if (req.method !== 'POST' || req.url !== '/predict') return reply(res, 404, { error: 'Not found' });
    let body = '', tooLarge = false;
    req.setEncoding('utf8');
    req.on('data', chunk => { if (tooLarge) return; body += chunk; if (Buffer.byteLength(body) > 8192) { tooLarge = true; body = ''; } });
    req.on('end', () => {
      if (tooLarge) { metrics.invalid++; return reply(res, 413, { error: 'Request too large' }); }
      let data; try { data = JSON.parse(body); } catch { metrics.invalid++; return reply(res, 400, { error: 'Expected JSON' }); }
      if (!data || typeof data.text !== 'string' || !data.text.trim() || data.text.length > 500) { metrics.invalid++; return reply(res, 400, { error: 'text must be a non-empty string of at most 500 characters' }); }
      const started = process.hrtime.bigint();
      const prediction = classify(data.text, model);
      metrics.predictionDurationMsTotal += Number(process.hrtime.bigint() - started) / 1e6;
      metrics.predictions++;
      if (prediction.intent === 'unknown') metrics.unknown++;
      return reply(res, 200, prediction);
    });
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3000);
  const server = createServer().listen(port, '0.0.0.0', () => console.log(`Listening on ${port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
}



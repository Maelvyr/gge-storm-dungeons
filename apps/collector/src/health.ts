import http from 'node:http';
import { env } from './env';

// Minimal health endpoints for a collector running without a local game API.
export function startHealthServer(): void {
  const port = Number(process.env.PORT || 0);
  if (!port) return;
  const server = http.createServer(async (req, res) => {
    if (req.url === '/status') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    if (req.url === '/ready') {
      try {
        const url = env.ggeReadyUrl || `${env.ggeApiUrl}/`;
        const response = await fetch(url, { signal: AbortSignal.timeout(8_000) });
        res.writeHead(response.ok ? 200 : 503, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ready: response.ok }));
      } catch {
        res.writeHead(503, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ready: false }));
      }
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });
  server.listen(port, '0.0.0.0');
}

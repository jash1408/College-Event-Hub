import http from 'node:http';
import fs from 'node:fs';
import { URL } from 'node:url';
import { EventEmitter } from 'node:events';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const events = new EventEmitter();
const PORT = 5000;
const DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'events.json');

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

events.on('eventCreated', event => {
  console.log('EventEmitter: new event created ->', event.title);
});

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/' && req.method === 'GET') {
    return send(res, 200, { message: 'Campus Event Hub Node.js server is running.' });
  }

  if (url.pathname === '/api/events' && req.method === 'GET') {
    try {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return send(res, 200, JSON.parse(data));
    } catch (error) {
      return send(res, 500, { error: 'Could not read events.json' });
    }
  }

  if (url.pathname === '/api/info' && req.method === 'GET') {
    return send(res, 200, {
      modules: ['http', 'fs', 'url', 'events'],
      concepts: ['npm', 'EventEmitter', 'Buffers', 'Streams', 'NoSQL-style JSON']
    });
  }

  if (url.pathname === '/api/upload' && req.method === 'POST') {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      const buffer = Buffer.concat(chunks);
      send(res, 200, { message: 'Upload demo received.', bytes: buffer.length });
    });
    return;
  }

  if (url.pathname === '/api/email-demo' && req.method === 'POST') {
    return send(res, 200, { message: 'Email demonstration prepared. No external email service is required.' });
  }

  send(res, 404, { error: 'Route not found' });
});

server.listen(PORT, () => console.log(`Node server running at http://localhost:${PORT}`));

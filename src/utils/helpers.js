import { URL } from 'url';

export function parseUrl(urlString) {
  const url = new URL(urlString, 'http://localhost:4000');
  return {
    pathname: url.pathname,
    searchParams: url.searchParams
  };
}

export function parseJSON(body) {
  return new Promise((resolve, reject) => {
    let data = '';
    body.on('data', chunk => {
      data += chunk;
    });
    body.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject(new Error('Invalid JSON'));
      }
    });
    body.on('error', reject);
  });
}

export function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

export function sendError(res, statusCode, message) {
  sendJSON(res, statusCode, { error: message });
}

import http from 'http';
import { config } from './config/env.js';
import { parseUrl, sendJSON, sendError } from './utils/helpers.js';
import { matchRoute } from './routes/resourceRoutes.js';

const server = http.createServer(async (req, res) => {
  // Set default headers
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  try {
    const { pathname, searchParams } = parseUrl(req.url);
    const method = req.method;

    // Home route
    if (pathname === '/' && method === 'GET') {
      return sendJSON(res, 200, { message: 'Resource usage and billing backend is running.' });
    }

    // Try to match route
    const routeMatch = matchRoute(pathname, method);
    if (routeMatch) {
      const { route, params } = routeMatch;
      const handler = route.handler;
      
      // Handle query parameters for listSessions
      if (pathname.includes('/sessions') && !pathname.includes('/:')) {
        const activeOnly = searchParams.get('activeOnly') === 'true';
        return handler(req, res, activeOnly);
      }
      
      // Handle routes with parameters
      if (Object.keys(params).length > 0) {
        return handler(req, res, params[Object.keys(params)[0]]);
      }
      
      // Handle routes without parameters
      return handler(req, res);
    }

    // 404
    sendError(res, 404, 'Endpoint not found');
  } catch (error) {
    console.error('Server error:', error.message);
    sendError(res, 500, 'Internal server error');
  }
});

server.listen(config.port, () => {
  console.log(`Usage billing backend listening on http://localhost:${config.port}`);
  console.log(`Environment: ${config.nodeEnv}`);
});
